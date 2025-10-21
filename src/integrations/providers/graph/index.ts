import { IBankingProvider } from '../ibanking-provider';
import { CreateAccountRequest, CreateAccountResponse, BalanceResponse } from '../types';

export class GraphProvider implements IBankingProvider {
  public async createAccount(payload: CreateAccountRequest): Promise<CreateAccountResponse> {
    // Implementation for creating an account using Graph API
    const apiKey = await this.getApiKeyForCurrentWorkspace();

    // Call to Graph API to create account
    return {
      accountId: 'graph_account_123',
      iban: 'GB33BUKB20201555555555',
      status: 'active'
    };
  }

  private async getApiKeyForCurrentWorkspace(): Promise<string> {
    // In real app: fetch from CredentialVault using current workspace context
    return process.env.CLEARBANK_API_KEY!;
  }

  public async getBalance(accountId: string): Promise<BalanceResponse> {
    // Implementation for fetching balance using Graph API
    return {
      accountId,
      availableBalance: 1000,
      currency: 'GBP'
    };
  }
}
