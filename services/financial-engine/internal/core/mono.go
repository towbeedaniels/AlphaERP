package core

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/shopspring/decimal"
)

type MonoClient struct {
	apiKey  string
	secret  string
	client  *http.Client
}

type MonoAccountIdentity struct {
	AccountNumber string `json:"account_number"`
	AccountName   string `json:"account_name"`
	BankName      string `json:"bank_name"`
	BankCode      string `json:"bank_code"`
}

type MonoTransaction struct {
	ID            string          `json:"_id"`
	Amount        decimal.Decimal `json:"amount"`
	Narration     string          `json:"narration"`
	Date          string          `json:"date"`
	Type          string          `json:"type"` // debit or credit
	Reference     string          `json:"reference"`
	BalanceAfter  decimal.Decimal `json:"balance"`
}

type MonoDisbursementRequest struct {
	Amount        decimal.Decimal `json:"amount"`
	AccountNumber string          `json:"account_number"`
	BankCode      string          `json:"bank_code"`
	Narration     string          `json:"narration"`
	Reference     string          `json:"reference"`
}

type MonoDisbursementResponse struct {
	Status  string `json:"status"`
	Message string `json:"message"`
	Data    struct {
		Reference     string `json:"reference"`
		Status        string `json:"status"`
		Amount        float64 `json:"amount"`
		Fee           float64 `json:"fee"`
		BankReference string `json:"bank_reference"`
	} `json:"data"`
}

type MonoAccountStatement struct {
	Transactions []MonoTransaction `json:"transactions"`
	Paging       struct {
		Total int `json:"total"`
		Next  string `json:"next"`
	} `json:"paging"`
}

func NewMonoClient(apiKey, secret string) *MonoClient {
	return &MonoClient{
		apiKey: apiKey,
		secret: secret,
		client: &http.Client{Timeout: 30 * time.Second},
	}
}

func (m *MonoClient) GetAccountIdentity(ctx context.Context, accountID string) (*MonoAccountIdentity, error) {
	url := fmt.Sprintf("https://api.mono.co/v1/accounts/%s/identity", accountID)
	req, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
	req.Header.Set("Authorization", "Bearer "+m.apiKey)

	resp, err := m.client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("mono identity request failed: %w", err)
	}
	defer resp.Body.Close()

	var result struct {
		Data MonoAccountIdentity `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("mono identity parse failed: %w", err)
	}

	return &result.Data, nil
}

func (m *MonoClient) GetStatement(ctx context.Context, accountID string, from, to time.Time) ([]MonoTransaction, error) {
	url := fmt.Sprintf("https://api.mono.co/v1/accounts/%s/statement?from=%s&to=%s&paginate=false",
		accountID, from.Format("2006-01-02"), to.Format("2006-01-02"))

	req, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
	req.Header.Set("Authorization", "Bearer "+m.apiKey)

	resp, err := m.client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("mono statement request failed: %w", err)
	}
	defer resp.Body.Close()

	var result struct {
		Data MonoAccountStatement `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("mono statement parse failed: %w", err)
	}

	return result.Data.Transactions, nil
}

func (m *MonoClient) DisburseNIBBS(ctx context.Context, req MonoDisbursementRequest) (*MonoDisbursementResponse, error) {
	body := map[string]interface{}{
		"amount":        req.Amount.IntPart(),
		"account_number": req.AccountNumber,
		"bank_code":     req.BankCode,
		"narration":     req.Narration,
		"reference":     req.Reference,
	}
	jsonBody, _ := json.Marshal(body)

	httpReq, _ := http.NewRequestWithContext(ctx, "POST", "https://api.mono.co/v1/disbursements", bytes.NewReader(jsonBody))
	httpReq.Header.Set("Authorization", "Bearer "+m.apiKey)
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := m.client.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("mono disbursement request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, _ := io.ReadAll(resp.Body)
	var disburseResp MonoDisbursementResponse
	if err := json.Unmarshal(respBody, &disburseResp); err != nil {
		return nil, fmt.Errorf("mono disbursement parse failed: %w", err)
	}

	if disburseResp.Status != "successful" {
		return nil, fmt.Errorf("mono disbursement failed: %s", disburseResp.Message)
	}

	return &disburseResp, nil
}
