import * as BrailInterfaces from '../../interfaces/brail';
import BrailBase from './common';
import FormData from 'form-data';

export default class BrailRequests extends BrailBase {
  protected fincraBase: BrailBase | undefined;

  public createCustomer: BrailInterfaces.CreateCustomerData = async (data) => {
    const response = await this.makeRequest({
      url: '/customers',
      method: 'POST',
      data
    });
    return response.data;
  };

  public getCustomer: BrailInterfaces.GetCustomerData = async (customerId: string) => {
    const response = await this.makeRequest({
      url: `/customers/${customerId}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateCustomer: BrailInterfaces.UpdateCustomerData = async (customerId: string, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerId}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public listCustomers: BrailInterfaces.ListCustomersData = async (data) => {
    const response = await this.makeRequest({
      url: `/customers`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  // Beneficiaries

  public getSupportedCountries: BrailInterfaces.GetSupportedCountriesData = async () => {
    const response = await this.makeRequest({
      url: '/wallets/payout/supported-countries/',
      method: 'GET'
    });
    return response.data;
  };

  public getCountryRequirements: BrailInterfaces.GetCountryRequirementsData = async (countryCode: string) => {
    const response = await this.makeRequest({
      url: `/wallets/payout/countries/supported-countries/${countryCode}/`,
      method: 'GET'
    });
    return response.data;
  };

  public addBeneficiary: BrailInterfaces.AddBeneficiaryData = async (data) => {
    const response = await this.makeRequest({
      url: '/beneficiaries/',
      method: 'POST',
      data
    });
    return response.data;
  };

  public getBeneficiary: BrailInterfaces.GetBeneficiaryData = async (beneficiaryId: string) => {
    const response = await this.makeRequest({
      url: `/beneficiaries/${beneficiaryId}/`,
      method: 'GET'
    });
    return response.data;
  };

  public listBeneficiary: BrailInterfaces.ListBeneficiaryData = async () => {
    const response = await this.makeRequest({
      url: `/beneficiaries`,
      method: 'GET'
    });
    return response.data;
  };

  public listSupportedBanks: BrailInterfaces.ListSupportedBanksData = async (country, currency) => {
    const response = await this.makeRequest({
      url: `/beneficiaries/banklist/${country}/${currency}`,
      method: 'GET',
      params: { country, currency }
    });
    return response.data;
  };

  public initiatePayout: BrailInterfaces.InitiatePayoutData = async (data) => {
    const response = await this.makeRequest({
      url: '/wallets/payout/initialize',
      method: 'POST',
      data
    });
    return response.data;
  };

  public finalizePayout: BrailInterfaces.FinalizePayoutData = async (transactionId: string) => {
    const response = await this.makeRequest({
      url: '/wallets/payout/finalize',
      method: 'POST',
      data: { transactionId }
    });
    return response.data;
  };

  public attachPayoutDocument: BrailInterfaces.AttachPayoutDocumentData = async (
    payoutId: string,
    fileBuffer: Buffer,
    fileName: string,
    name: string,
    type: string
  ) => {
    const formData = new FormData();
    formData.append('file', fileBuffer, { filename: fileName });
    formData.append('name', name);
    formData.append('type', type);

    const response = await this.makeRequest({
      url: `/wallets/payout/file/upload/${payoutId}`,
      method: 'POST',
      data: formData,
      headers: formData.getHeaders()
    });

    return response.data;
  };

  // EXCHANGE RATES
  public getAllExchangeRates: BrailInterfaces.GetAllExchangeRatesData = async () => {
    const response = await this.makeRequest({
      url: '/wallets/payout/rates',
      method: 'GET'
    });
    return response.data;
  };

  public getExchangeRateByCurrency: BrailInterfaces.GetExchangeRateByCurrencyData = async (currency: string) => {
    const response = await this.makeRequest({
      url: `/wallets/payout/rate/${currency}`,
      method: 'GET'
    });
    return response.data;
  };

  // Transactions

  public listTransactions: BrailInterfaces.ListTransactionsData = async (data) => {
    const response = await this.makeRequest({
      url: '/transactions',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getTransaction: BrailInterfaces.GetTransactionsData = async (transactionId: string) => {
    const response = await this.makeRequest({
      url: `/transactions/${transactionId}`,
      method: 'GET'
    });
    return response.data;
  };

  // WALLETS

  public getWallets: BrailInterfaces.GetWalletsData = async () => {
    const response = await this.makeRequest({
      url: `/wallets`,
      method: 'GET'
    });
    return response.data;
  };

  public initializeSwap: BrailInterfaces.InitializeSwapData = async (data) => {
    const response = await this.makeRequest({
      url: `/wallets/initialize-swap`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public finalizeSwap: BrailInterfaces.FinalizeSwapData = async (swapId: string) => {
    const response = await this.makeRequest({
      url: `/wallets/finalize-swap`,
      method: 'POST',
      data: { swapId }
    });
    return response.data;
  };

  // VIRTUAL CARDS

  public registerVirtualCardUser: BrailInterfaces.RegisterVirtualCardUserData = async (data) => {
    const response = await this.makeRequest({
      url: `/virtualcards/registercarduser`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public createCard: BrailInterfaces.CreateCardData = async (data) => {
    const response = await this.makeRequest({
      url: `/virtualcards/create`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public topUpCard: BrailInterfaces.TopUpCardData = async (data) => {
    const response = await this.makeRequest({
      url: `/virtualcards/topup`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public listCards: BrailInterfaces.ListCardsData = async (data) => {
    const response = await this.makeRequest({
      url: `/virtualcards/cards`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listCardUsers: BrailInterfaces.ListCardUsersData = async () => {
    const response = await this.makeRequest({
      url: `/virtualcards/users`,
      method: 'GET'
    });
    return response.data;
  };

  public fetchCardUser: BrailInterfaces.FetchCardUserData = async (cardUserId: string) => {
    const response = await this.makeRequest({
      url: `/virtualcards/users/${cardUserId}`,
      method: 'GET'
    });
    return response.data;
  };

  public fetchCard: BrailInterfaces.FetchCardData = async (cardId: string) => {
    const response = await this.makeRequest({
      url: `/virtualcards/cards/${cardId}`,
      method: 'GET'
    });
    return response.data;
  };

  public listCardTransactions: BrailInterfaces.ListCardTransactionsData = async (
    cardId: string,
    data?: { order?: string; page?: number; take?: number }
  ) => {
    const response = await this.makeRequest({
      url: `/virtualcards/cards/${cardId}/transactions`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listTransactionsOnCard: BrailInterfaces.ListTransactionsOnCardData = async (data) => {
    const response = await this.makeRequest({
      url: `/virtualcards/cards/transactions`,
      method: 'GET',
      params: data
    });
    return response.data;
  };
  public withdrawFromCard: BrailInterfaces.WithdrawFromCardData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtualcards/withdraw',
      method: 'POST',
      data
    });
    return response.data;
  };

  public freezeCard: BrailInterfaces.FreezeCardData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtualcards/freeze',
      method: 'POST',
      data
    });
    return response.data;
  };

  public unfreezeCard: BrailInterfaces.UnfreezeCardData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtualcards/unfreeze',
      method: 'POST',
      data
    });
    return response.data;
  };
  public mockCardTransaction: BrailInterfaces.MockCardTransactionData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtualcards/mock-transaction',
      method: 'POST',
      data
    });
    return response.data;
  };

  public terminateCard: BrailInterfaces.TerminateCardData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtualcards/terminate',
      method: 'POST',
      data
    });
    return response.data;
  };

  //VIRTUAL ACCOUNTS

  public createVirtualAccount: BrailInterfaces.CreateVirtualAccountData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtual-accounts',
      method: 'POST',
      data
    });
    return response.data;
  };

  public getVirtualAccount: BrailInterfaces.GetVirtualAccountData = async (id: string) => {
    const response = await this.makeRequest({
      url: `/virtual-accounts/${id}`,
      method: 'GET'
    });
    return response.data;
  };

  public getAllVirtualAccounts: BrailInterfaces.GetAllVirtualAccountsData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtual-accounts',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getAllVirtualAccountTransactions: BrailInterfaces.GetAllVirtualAccountTransactionsData = async (id: string, data) => {
    const response = await this.makeRequest({
      url: `/virtual-accounts/${id}/transactions`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //COLLECTION

  public initializeCollection: BrailInterfaces.InitializeCollectionData = async (data) => {
    const response = await this.makeRequest({
      url: '/wallets/collections/initialize',
      method: 'POST',
      data
    });
    return response.data;
  };
}
