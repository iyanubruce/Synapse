import { CreateAccountRequest, CreateAccountResponse, BalanceResponse } from './types';

export interface IBankingProvider {
  createAccount(payload: CreateAccountRequest): Promise<CreateAccountResponse>;
  getBalance(accountId: string): Promise<BalanceResponse>;
}
