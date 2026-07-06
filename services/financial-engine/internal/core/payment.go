package core

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type PaymentGateway string

const (
	GatewayPaystack    PaymentGateway = "paystack"
	GatewayFlutterwave PaymentGateway = "flutterwave"
)

type PaymentMethod string

const (
	PaymentMethodCard         PaymentMethod = "card"
	PaymentMethodBankTransfer PaymentMethod = "bank_transfer"
	PaymentMethodUSSD         PaymentMethod = "ussd"
	PaymentMethodMobileMoney  PaymentMethod = "mobile_money"
	PaymentMethodDirectDebit  PaymentMethod = "direct_debit"
)

type PaymentStatus string

const (
	PaymentStatusPending   PaymentStatus = "pending"
	PaymentStatusSuccess   PaymentStatus = "success"
	PaymentStatusFailed    PaymentStatus = "failed"
	PaymentStatusRefunded  PaymentStatus = "refunded"
	PaymentStatusPartial   PaymentStatus = "partial"
)

type Currency string

const (
	CurrencyNGN Currency = "NGN"
	CurrencyGHS Currency = "GHS"
	CurrencyKES Currency = "KES"
	CurrencyUSD Currency = "USD"
)

// PaymentRequest is the unified payment request
type PaymentRequest struct {
	TenantID        uuid.UUID       `json:"tenant_id"`
	InvoiceID       uuid.UUID       `json:"invoice_id"`
	Amount          decimal.Decimal `json:"amount"`
	Currency        Currency        `json:"currency"`
	PaymentMethod   PaymentMethod   `json:"payment_method"`
	CustomerEmail   string          `json:"customer_email"`
	CustomerPhone   string          `json:"customer_phone"`
	CustomerName    string          `json:"customer_name"`
	Metadata        map[string]interface{} `json:"metadata"`
	CallbackURL     string          `json:"callback_url"`
	Gateway         PaymentGateway  `json:"gateway"`
}

// PaymentResponse is the unified payment response
type PaymentResponse struct {
	PaymentID       uuid.UUID       `json:"payment_id"`
	GatewayReference string         `json:"gateway_reference"`
	Gateway         PaymentGateway  `json:"gateway"`
	Status          PaymentStatus   `json:"status"`
	Amount          decimal.Decimal `json:"amount"`
	Currency        Currency        `json:"currency"`
	AuthorizationURL string        `json:"authorization_url,omitempty"`
	TransferCode    string          `json:"transfer_code,omitempty"`
	PaidAt          *time.Time      `json:"paid_at,omitempty"`
}

// Gateway is the interface all payment gateways must implement
type Gateway interface {
	Initialize(ctx context.Context, req PaymentRequest) (*PaymentResponse, error)
	Verify(ctx context.Context, gatewayReference string) (*PaymentResponse, error)
	Refund(ctx context.Context, gatewayReference string, amount decimal.Decimal) (*PaymentResponse, error)
	ProcessWebhook(ctx context.Context, payload []byte, headers map[string]string) (*PaymentResponse, error)
	Name() PaymentGateway
}

// PaymentEngine orchestrates payment gateways and records journal entries
type PaymentEngine struct {
	gateways map[PaymentGateway]Gateway
	engine   *Engine
}

func NewPaymentEngine(engine *Engine) *PaymentEngine {
	return &PaymentEngine{
		gateways: make(map[PaymentGateway]Gateway),
		engine:   engine,
	}
}

func (pe *PaymentEngine) RegisterGateway(g Gateway) {
	pe.gateways[g.Name()] = g
}

func (pe *PaymentEngine) Charge(ctx context.Context, req PaymentRequest) (*PaymentResponse, error) {
	gateway, ok := pe.gateways[req.Gateway]
	if !ok {
		return nil, ErrGatewayNotSupported
	}

	resp, err := gateway.Initialize(ctx, req)
	if err != nil {
		return nil, err
	}

	return resp, nil
}

func (pe *PaymentEngine) Verify(ctx context.Context, gateway PaymentGateway, reference string) (*PaymentResponse, error) {
	gatewayImpl, ok := pe.gateways[gateway]
	if !ok {
		return nil, ErrGatewayNotSupported
	}
	return gatewayImpl.Verify(ctx, reference)
}

func (pe *PaymentEngine) HandleWebhook(ctx context.Context, gateway PaymentGateway, payload []byte, headers map[string]string) (*PaymentResponse, error) {
	gatewayImpl, ok := pe.gateways[gateway]
	if !ok {
		return nil, ErrGatewayNotSupported
	}
	return gatewayImpl.ProcessWebhook(ctx, payload, headers)
}

func (pe *PaymentEngine) Refund(ctx context.Context, gateway PaymentGateway, reference string, amount decimal.Decimal) (*PaymentResponse, error) {
	gatewayImpl, ok := pe.gateways[gateway]
	if !ok {
		return nil, ErrGatewayNotSupported
	}

	// Record reversal journal entry
	resp, err := gatewayImpl.Refund(ctx, reference, amount)
	if err != nil {
		return nil, err
	}

	return resp, nil
}

var ErrGatewayNotSupported = &PaymentError{Code: "GATEWAY_NOT_SUPPORTED", Message: "payment gateway not registered"}

type PaymentError struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

func (e *PaymentError) Error() string {
	return e.Message
}
