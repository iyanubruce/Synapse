import { IBankingProvider } from '../ibanking-provider';
import { CreateAccountRequest, CreateAccountResponse, BalanceResponse } from '../types';

export class NoahProvider implements IBankingProvider {
  public async createAccount(payload: CreateAccountRequest): Promise<CreateAccountResponse> {
    // Implementation for creating an account using Noah API
    const apiKey = await this.getApiKeyForCurrentWorkspace();

    // Call to Noah API to create account
    return {
      accountId: 'noah_account_123',
      iban: 'GB33BUKB20201555555555',
      status: 'active'
    };
  }

  private async getApiKeyForCurrentWorkspace(): Promise<string> {
    // In real app: fetch from CredentialVault using current workspace context
    return process.env.NOAH_API_KEY!;
  }

  public async getBalance(accountId: string): Promise<BalanceResponse> {
    // Implementation for fetching balance using Noah API
    return {
      accountId,
      availableBalance: 1000,
      currency: 'GBP'
    };
  }
}
