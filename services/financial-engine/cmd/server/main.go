package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/alpha-mead/alphaerp/financial-engine/internal/api"
	"github.com/alpha-mead/alphaerp/financial-engine/internal/db"
	"github.com/rs/zerolog"
)

func main() {
	logger := zerolog.New(os.Stderr).With().Timestamp().Logger()

	cfg := db.Config{
		Host:     getEnv("DB_HOST", "localhost"),
		Port:     getEnv("DB_PORT", "5432"),
		Database: getEnv("DB_NAME", "alphaerp"),
		User:     getEnv("DB_USER", "alphaerp"),
		Password: getEnv("DB_PASSWORD", "alphaerp_dev"),
	}

	pool, err := db.ConnectPool(cfg)
	if err != nil {
		logger.Fatal().Err(err).Msg("Failed to connect to database")
	}
	defer pool.Close()

	if err := db.RunMigrations(pool); err != nil {
		logger.Fatal().Err(err).Msg("Failed to run migrations")
	}

	if err := db.SeedNigerianTaxRates(pool); err != nil {
		logger.Fatal().Err(err).Msg("Failed to seed tax rates")
	}

	if err := db.SeedDefaultChartOfAccounts(pool); err != nil {
		logger.Fatal().Err(err).Msg("Failed to seed chart of accounts")
	}

	engine := api.SetupRouter(pool, &logger)

	port := getEnv("PORT", "8080")
	srv := &http.Server{
		Addr:         ":" + port,
		Handler:      engine,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		logger.Info().Str("port", port).Msg("Financial Engine starting")
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal().Err(err).Msg("Server failed")
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	logger.Info().Msg("Shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	logger.Info().Msg("Server exited")
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
