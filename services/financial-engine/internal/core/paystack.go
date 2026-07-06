package core

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha512"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
)

type PaystackGateway struct {
	secretKey string
	publicKey string
	client    *http.Client
}

type paystackInitRequest struct {
	Email       string                 `json:"email"`
	Amount      string                 `json:"amount"`
	Currency    string                 `json:"currency"`
	Reference   string                 `json:"reference"`
	CallbackURL string                 `json:"callback_url,omitempty"`
	Metadata    map[string]interface{} `json:"metadata,omitempty"`
	Channels    []string               `json:"channels,omitempty"`
}

type paystackInitResponse struct {
	Status  bool   `json:"status"`
	Message string `json:"message"`
	Data    struct {
		AuthorizationURL string `json:"authorization_url"`
		AccessCode       string `json:"access_code"`
		Reference        string `json:"reference"`
	} `json:"data"`
}

type paystackVerifyResponse struct {
	Status  bool   `json:"status"`
	Message string `json:"message"`
	Data    struct {
		ID        int    `json:"id"`
		Status    string `json:"status"`
		Reference string `json:"reference"`
		Amount    int64  `json:"amount"`
		Currency  string `json:"currency"`
		PaidAt    string `json:"paid_at"`
		Channel   string `json:"channel"`
		Metadata  map[string]interface{} `json:"metadata"`
		Customer  struct {
			Email string `json:"email"`
		} `json:"customer"`
	} `json:"data"`
}

func NewPaystackGateway(secretKey, publicKey string) *PaystackGateway {
	return &PaystackGateway{
		secretKey: secretKey,
		publicKey: publicKey,
		client:    &http.Client{Timeout: 30 * time.Second},
	}
}

func (p *PaystackGateway) Name() PaymentGateway {
	return GatewayPaystack
}

func (p *PaystackGateway) Initialize(ctx context.Context, req PaymentRequest) (*PaymentResponse, error) {
	// Paystack amount is in kobo (multiply by 100)
	amountInKobo := req.Amount.Mul(decimal.NewFromInt(100)).IntPart()

	body := paystackInitRequest{
		Email:       req.CustomerEmail,
		Amount:      fmt.Sprintf("%d", amountInKobo),
		Currency:    string(req.Currency),
		Reference:   fmt.Sprintf("REF-%s-%s", time.Now().Format("20060102"), uuid.New().String()[:12]),
		CallbackURL: req.CallbackURL,
		Metadata:    req.Metadata,
	}

	jsonBody, _ := json.Marshal(body)
	httpReq, _ := http.NewRequestWithContext(ctx, "POST", "https://api.paystack.co/transaction/initialize", bytes.NewReader(jsonBody))
	httpReq.Header.Set("Authorization", "Bearer "+p.secretKey)
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := p.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("paystack init request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(resp.Body)
	var initResp paystackInitResponse
	if err := json.Unmarshal(respBody, &initResp); err != nil {
		return nil, fmt.Errorf("paystack init parse failed: %w", err)
	}

	if !initResp.Status {
		return nil, fmt.Errorf("paystack init failed: %s", initResp.Message)
	}

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: initResp.Data.Reference,
		Gateway:          GatewayPaystack,
		Status:           PaymentStatusPending,
		Amount:           req.Amount,
		Currency:         req.Currency,
		AuthorizationURL: initResp.Data.AuthorizationURL,
	}, nil
}

func (p *PaystackGateway) Verify(ctx context.Context, reference string) (*PaymentResponse, error) {
	url := fmt.Sprintf("https://api.paystack.co/transaction/verify/%s", reference)
	httpReq, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
	httpReq.Header.Set("Authorization", "Bearer "+p.secretKey)

	resp, err := p.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("paystack verify request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(resp.Body)
	var verifyResp paystackVerifyResponse
	if err := json.Unmarshal(respBody, &verifyResp); err != nil {
		return nil, fmt.Errorf("paystack verify parse failed: %w", err)
	}

	if !verifyResp.Status {
		return nil, fmt.Errorf("paystack verify failed: %s", verifyResp.Message)
	}

	var paidAt *time.Time
	if verifyResp.Data.PaidAt != "" {
		t, _ := time.Parse(time.RFC3339, verifyResp.Data.PaidAt)
		paidAt = &t
	}

	// Convert kobo back to naira
	amount := decimal.NewFromInt(verifyResp.Data.Amount).Div(decimal.NewFromInt(100))

	status := PaymentStatusFailed
	switch verifyResp.Data.Status {
	case "success":
		status = PaymentStatusSuccess
	case "pending":
		status = PaymentStatusPending
	case "failed":
		status = PaymentStatusFailed
	case "reversed":
		status = PaymentStatusRefunded
	}

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: verifyResp.Data.Reference,
		Gateway:          GatewayPaystack,
		Status:           status,
		Amount:           amount,
		Currency:         Currency(verifyResp.Data.Currency),
		PaidAt:           paidAt,
	}, nil
}

func (p *PaystackGateway) Refund(ctx context.Context, reference string, amount decimal.Decimal) (*PaymentResponse, error) {
	amountInKobo := amount.Mul(decimal.NewFromInt(100)).IntPart()

	body := map[string]interface{}{
		"transaction": reference,
		"amount":      amountInKobo,
	}
	jsonBody, _ := json.Marshal(body)

	httpReq, _ := http.NewRequestWithContext(ctx, "POST", "https://api.paystack.co/refund", bytes.NewReader(jsonBody))
	httpReq.Header.Set("Authorization", "Bearer "+p.secretKey)
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := p.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("paystack refund request failed: %w", err)
	}
	defer resp.Body.Close()

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: reference,
		Gateway:          GatewayPaystack,
		Status:           PaymentStatusRefunded,
		Amount:           amount,
	}, nil
}

func (p *PaystackGateway) ProcessWebhook(ctx context.Context, payload []byte, headers map[string]string) (*PaymentResponse, error) {
	// Verify webhook signature
	signature := headers["x-paystack-signature"]
	if signature == "" {
		return nil, fmt.Errorf("missing paystack signature header")
	}

	mac := hmac.New(sha512.New, []byte(p.secretKey))
	mac.Write(payload)
	expectedSig := hex.EncodeToString(mac.Sum(nil))
	if !hmac.Equal([]byte(signature), []byte(expectedSig)) {
		return nil, fmt.Errorf("invalid paystack webhook signature")
	}

	var event struct {
		Event string `json:"event"`
		Data  struct {
			Reference string `json:"reference"`
			Status    string `json:"status"`
			Amount    int64  `json:"amount"`
			Currency  string `json:"currency"`
			PaidAt    string `json:"paid_at"`
		} `json:"data"`
	}
	if err := json.Unmarshal(payload, &event); err != nil {
		return nil, fmt.Errorf("paystack webhook parse failed: %w", err)
	}

	var status PaymentStatus
	switch event.Data.Status {
	case "success":
		status = PaymentStatusSuccess
	default:
		status = PaymentStatusFailed
	}

	amount := decimal.NewFromInt(event.Data.Amount).Div(decimal.NewFromInt(100))

	return &PaymentResponse{
		PaymentID:        uuid.New(),
		GatewayReference: event.Data.Reference,
		Gateway:          GatewayPaystack,
		Status:           status,
		Amount:           amount,
		Currency:         Currency(event.Data.Currency),
	}, nil
}
