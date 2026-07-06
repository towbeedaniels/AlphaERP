package api

import (
	"os"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/core"
	"github.com/alpha-mead/alphaerp/financial-engine/internal/db"
	"github.com/alpha-mead/alphaerp/financial-engine/internal/middleware"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/rs/zerolog"
)

func SetupRouter(pool *pgxpool.Pool, logger *zerolog.Logger) *gin.Engine {
	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "alphaerp-dev-secret"
	}

	r := gin.New()
	r.Use(gin.Recovery())
	r.Use(gin.Logger())

	// Repositories
	accountRepo := db.NewAccountRepository(pool)
	journalRepo := db.NewJournalRepository(pool)
	taxRepo := db.NewTaxRepository(pool)
	transmissionRepo := db.NewTransmissionRepository(pool)

	// Tax authority (mock for now; pluggable for real FIRS partner)
	taxAuthority := core.NewMockTaxAuthority(logger)

	// Core engine
	engine := core.NewEngine(accountRepo, journalRepo, taxRepo)
	taxCalc := core.NewTaxCalculator(engine)
	wo2c := core.NewWorkOrderToCash(engine, taxCalc, "NG", taxAuthority, transmissionRepo, logger)
	paymentEngine := core.NewPaymentEngine(engine)
	reconEngine := core.NewReconciliationEngine(engine)
	reportingEngine := core.NewReportingEngine(engine)
	monoClient := core.NewMonoClient("", "")

	// Register payment gateways
	paymentEngine.RegisterGateway(core.NewPaystackGateway("", ""))
	paymentEngine.RegisterGateway(core.NewFlutterwaveGateway("", ""))

	// Handlers
	h := NewHandlers(engine, taxCalc, wo2c, paymentEngine, reconEngine, reportingEngine, monoClient, transmissionRepo, taxAuthority, logger)

	// Health (no auth)
	r.GET("/health", h.Health)

	// API v1 (auth required)
	v1 := r.Group("/api/v1")
	v1.Use(middleware.AuthMiddleware(jwtSecret))
	{
		accounts := v1.Group("/accounts")
		{
			accounts.POST("", h.CreateAccount)
			accounts.GET("", h.ListAccounts)
			accounts.GET("/:id", h.GetAccount)
		}

		journals := v1.Group("/journals")
		{
			journals.POST("", h.CreateJournalEntry)
			journals.GET("", h.ListJournalEntries)
			journals.GET("/:id", h.GetJournalEntry)
			journals.POST("/:id/reverse", h.ReverseJournalEntry)
		}

		invoices := v1.Group("/invoices")
		{
			invoices.POST("/process", h.ProcessInvoice)
			invoices.GET("", h.ListInvoices)
			invoices.GET("/:id", h.GetInvoice)
		}

		taxes := v1.Group("/taxes")
		{
			taxes.GET("/rates", h.GetTaxRates)
			taxes.GET("/wht-matrix", h.GetWHTMatrix)
			taxes.GET("/paye-brackets", h.GetPAYEBrackets)
			taxes.POST("/compute/paye", h.ComputePAYE)
			taxes.POST("/compute/deductions", h.ComputeStatutoryDeductions)
			transmissions := taxes.Group("/transmissions")
			{
				transmissions.GET("", h.ListTransmissions)
				transmissions.GET("/:id", h.GetTransmission)
				transmissions.POST("/:id/retry", h.RetryTransmission)
				transmissions.GET("/by-invoice/:invoiceId", h.GetTransmissionByInvoice)
			}
		}

		payments := v1.Group("/payments")
		{
			payments.POST("/charge", h.ChargePayment)
			payments.GET("/verify/:gateway/:reference", h.VerifyPayment)
			payments.POST("/webhook/:gateway", h.PaymentWebhook)
			payments.POST("/refund", h.RefundPayment)
		}

		reconciliation := v1.Group("/reconciliation")
		{
			reconciliation.POST("/run", h.RunReconciliation)
			reconciliation.GET("/unmatched", h.GetUnmatchedTransactions)
		}

		mono := v1.Group("/mono")
		{
			mono.GET("/accounts/:id/identity", h.MonoAccountIdentity)
			mono.GET("/accounts/:id/statement", h.MonoAccountStatement)
			mono.POST("/disburse", h.MonoDisburse)
		}

		reporting := v1.Group("/reporting")
		{
			reporting.GET("/trial-balance", h.TrialBalance)
			reporting.GET("/profit-loss", h.ProfitLoss)
			reporting.GET("/balance-sheet", h.BalanceSheet)
		}
	}

	return r
}
