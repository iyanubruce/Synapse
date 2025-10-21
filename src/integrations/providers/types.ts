export interface CreateAccountRequest {
  customerName: string;
  currency: string; // e.g., 'GBP', 'EUR'
  email: string;
  // Add other normalized fields as needed
}

export interface CreateAccountResponse {
  accountId: string;
  iban?: string;
  status: 'active' | 'pending';
}

export interface BalanceResponse {
  accountId: string;
  availableBalance: number;
  currency: string;
}
