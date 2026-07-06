package core

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type FlutterwaveGateway struct {
	secretKey string
	publicKey string
	client    *http.Client
}

type flutterwaveInitRequest struct {
	TxRef     string                 `json:"tx_ref"`
	Amount    string                 `json:"amount"`
	Currency  string                 `json:"currency"`
	Email     string                 `json:"email"`
	Phone     string                 `json:"phone_number,omitempty"`
	Name      string                 `json:"name,omitempty"`
	RedirectURL string               `json:"redirect_url"`
	Metadata  map[string]interface{} `json:"meta,omitempty"`
}

type flutterwaveInitResponse struct {
	Status  string `json:"status"`
	Message string `json:"message"`
	Data    struct {
		Link        string `json:"link"`
		TxRef       string `json:"tx_ref"`
		TransactionID int  `json:"id"`
	} `json:"data"`
}

type flutterwaveVerifyResponse struct {
	Status  string `json:"status"`
	Message string `json:"message"`
	Data    struct {
		ID             int    `json:"id"`
		TxRef          string `json:"tx_ref"`
		Status         string `json:"status"`
		Amount         float64 `json:"amount"`
		Currency       string `json:"currency"`
		ChargedAmount  float64 `json:"charged_amount"`
		CreatedAt      string `json:"created_at"`
		Customer       struct {
			Email string `json:"email"`
		} `json:"customer"`
	} `json:"data"`
}

func NewFlutterwaveGateway(secretKey, publicKey string) *FlutterwaveGateway {
	return &FlutterwaveGateway{
		secretKey: secretKey,
		publicKey: publicKey,
		client:    &http.Client{Timeout: 30 * time.Second},
	}
}

func (f *FlutterwaveGateway) Name() PaymentGateway {
	return GatewayFlutterwave
}

func (f *FlutterwaveGateway) Initialize(ctx context.Context, req PaymentRequest) (*PaymentResponse, error) {
	txRef := fmt.Sprintf("FW-REF-%s-%s", time.Now().Format("20060102"), uuid.New().String()[:12])

	body := flutterwaveInitRequest{
		TxRef:       txRef,
		Amount:      req.Amount.String(),
		Currency:    string(req.Currency),
		Email:       req.CustomerEmail,
		Phone:       req.CustomerPhone,
		Name:        req.CustomerName,
		RedirectURL: req.CallbackURL,
		Metadata:    req.Metadata,
	}

	jsonBody, _ := json.Marshal(body)
	httpReq, _ := http.NewRequestWithContext(ctx, "POST", "https://api.flutterwave.com/v3/payments", bytes.NewReader(jsonBody))
	httpReq.Header.Set("Authorization", "Bearer "+f.secretKey)
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := f.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("flutterwave init request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(resp.Body)
	var initResp flutterwaveInitResponse
	if err := json.Unmarshal(respBody, &initResp); err != nil {
		return nil, fmt.Errorf("flutterwave init parse failed: %w", err)
	}

	if initResp.Status != "success" {
		return nil, fmt.Errorf("flutterwave init failed: %s", initResp.Message)
	}

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: txRef,
		Gateway:          GatewayFlutterwave,
		Status:           PaymentStatusPending,
		Amount:           req.Amount,
		Currency:         req.Currency,
		AuthorizationURL: initResp.Data.Link,
	}, nil
}

func (f *FlutterwaveGateway) Verify(ctx context.Context, reference string) (*PaymentResponse, error) {
	url := fmt.Sprintf("https://api.flutterwave.com/v3/transactions/by_reference?tx_ref=%s", reference)
	httpReq, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
	httpReq.Header.Set("Authorization", "Bearer "+f.secretKey)

	resp, err := f.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("flutterwave verify request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(resp.Body)
	var verifyResp flutterwaveVerifyResponse
	if err := json.Unmarshal(respBody, &verifyResp); err != nil {
		return nil, fmt.Errorf("flutterwave verify parse failed: %w", err)
	}

	if verifyResp.Status != "success" {
		return nil, fmt.Errorf("flutterwave verify failed: %s", verifyResp.Message)
	}

	amount := decimal.NewFromFloat(verifyResp.Data.Amount)

	status := PaymentStatusFailed
	switch verifyResp.Data.Status {
	case "successful":
		status = PaymentStatusSuccess
	case "pending":
		status = PaymentStatusPending
	case "failed":
		status = PaymentStatusFailed
	case "refunded":
		status = PaymentStatusRefunded
	}

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: verifyResp.Data.TxRef,
		Gateway:          GatewayFlutterwave,
		Status:           status,
		Amount:           amount,
		Currency:         Currency(verifyResp.Data.Currency),
	}, nil
}

func (f *FlutterwaveGateway) Refund(ctx context.Context, reference string, amount decimal.Decimal) (*PaymentResponse, error) {
	body := map[string]interface{}{
		"id": reference,
	}
	jsonBody, _ := json.Marshal(body)

	httpReq, _ := http.NewRequestWithContext(ctx, "POST", "https://api.flutterwave.com/v3/transactions/refund", bytes.NewReader(jsonBody))
	httpReq.Header.Set("Authorization", "Bearer "+f.secretKey)
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := f.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("flutterwave refund request failed: %w", err)
	}
	defer resp.Body.Close()

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: reference,
		Gateway:          GatewayFlutterwave,
		Status:           PaymentStatusRefunded,
		Amount:           amount,
	}, nil
}

func (f *FlutterwaveGateway) ProcessWebhook(ctx context.Context, payload []byte, headers map[string]string) (*PaymentResponse, error) {
	signature := headers["verif-hash"]
	if signature == "" {
		// flutterwave uses secret hash configured in dashboard
		return nil, fmt.Errorf("missing flutterwave signature header")
	}

	var event struct {
		Event string `json:"event"`
		Data  struct {
			ID        int     `json:"id"`
			TxRef     string  `json:"tx_ref"`
			Status    string  `json:"status"`
			Amount    float64 `json:"amount"`
			Currency  string  `json:"currency"`
			CreatedAt string  `json:"created_at"`
		} `json:"data"`
	}
	if err := json.Unmarshal(payload, &event); err != nil {
		return nil, fmt.Errorf("flutterwave webhook parse failed: %w", err)
	}

	var status PaymentStatus
	switch event.Data.Status {
	case "successful":
		status = PaymentStatusSuccess
	default:
		status = PaymentStatusFailed
	}

	amount := decimal.NewFromFloat(event.Data.Amount)

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: event.Data.TxRef,
		Gateway:          GatewayFlutterwave,
		Status:           status,
		Amount:           amount,
		Currency:         Currency(event.Data.Currency),
	}, nil
}
