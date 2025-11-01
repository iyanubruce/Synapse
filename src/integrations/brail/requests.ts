// import * as BrailInterfaces from '../../interfaces/brail';
// import BrailBase from './common';
// import { BrailCredentialService } from './credential-service';
// import FormData from 'form-data';

// export default class BrailRequests {
//   private base!: BrailBase;
//   private workspaceId: string;

//   constructor(workspaceId: string) {
//     this.workspaceId = workspaceId;
//   }
//   private async getBase(): Promise<BrailBase> {
//     if (!this.base) {
//       const credentialService = new BrailCredentialService();
//       const creds = await credentialService.getCredentials(this.workspaceId);
//       this.base = new BrailBase(creds);
//     }
//     return this.base;
//   }

//   private makeRequest = async (requestData: any) => {
//     const base = await this.getBase();
//     return base.makeRequest(requestData);
//   };

//   public createCustomer: BrailInterfaces.CreateCustomerData = async (data) => {
//     const response = await this.makeRequest({
//       url: '/customers',
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public getCustomer: BrailInterfaces.GetCustomerData = async (customerId: string) => {
//     const response = await this.makeRequest({
//       url: `/customers/${customerId}`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public updateCustomer: BrailInterfaces.UpdateCustomerData = async (customerId: string, data) => {
//     const response = await this.makeRequest({
//       url: `/customers/${customerId}`,
//       method: 'PUT',
//       data
//     });
//     return response.data;
//   };

//   public listCustomers: BrailInterfaces.ListCustomersData = async (data) => {
//     const response = await this.makeRequest({
//       url: `/customers`,
//       method: 'GET',
//       params: data
//     });
//     return response.data;
//   };

//   // Beneficiaries

//   public getSupportedCountries: BrailInterfaces.GetSupportedCountriesData = async () => {
//     const response = await this.makeRequest({
//       url: '/wallets/payout/supported-countries/',
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public getCountryRequirements: BrailInterfaces.GetCountryRequirementsData = async (countryCode: string) => {
//     const response = await this.makeRequest({
//       url: `/wallets/payout/countries/supported-countries/${countryCode}/`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public addBeneficiary: BrailInterfaces.AddBeneficiaryData = async (data) => {
//     const response = await this.makeRequest({
//       url: '/beneficiaries/',
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public getBeneficiary: BrailInterfaces.GetBeneficiaryData = async (beneficiaryId: string) => {
//     const response = await this.makeRequest({
//       url: `/beneficiaries/${beneficiaryId}/`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public listBeneficiary: BrailInterfaces.ListBeneficiaryData = async () => {
//     const response = await this.makeRequest({
//       url: `/beneficiaries`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public listSupportedBanks: BrailInterfaces.ListSupportedBanksData = async (country, currency) => {
//     const response = await this.makeRequest({
//       url: `/beneficiaries/banklist/${country}/${currency}`,
//       method: 'GET',
//       params: { country, currency }
//     });
//     return response.data;
//   };

//   public initiatePayout: BrailInterfaces.InitiatePayoutData = async (data) => {
//     const response = await this.makeRequest({
//       url: '/wallets/payout/initialize',
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public finalizePayout: BrailInterfaces.FinalizePayoutData = async (transactionId: string) => {
//     const response = await this.makeRequest({
//       url: '/wallets/payout/finalize',
//       method: 'POST',
//       data: { transactionId }
//     });
//     return response.data;
//   };

//   public attachPayoutDocument: BrailInterfaces.AttachPayoutDocumentData = async (
//     payoutId: string,
//     fileBuffer: Buffer,
//     fileName: string,
//     name: string,
//     type: string
//   ) => {
//     const formData = new FormData();
//     formData.append('file', fileBuffer, { filename: fileName });
//     formData.append('name', name);
//     formData.append('type', type);

//     const response = await this.makeRequest({
//       url: `/wallets/payout/file/upload/${payoutId}`,
//       method: 'POST',
//       data: formData,
//       headers: formData.getHeaders()
//     });

//     return response.data;
//   };

//   // EXCHANGE RATES
//   public getAllExchangeRates: BrailInterfaces.GetAllExchangeRatesData = async () => {
//     const response = await this.makeRequest({
//       url: '/wallets/payout/rates',
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public getExchangeRateByCurrency: BrailInterfaces.GetExchangeRateByCurrencyData = async (currency: string) => {
//     const response = await this.makeRequest({
//       url: `/wallets/payout/rate/${currency}`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   // Transactions

//   public listTransactions: BrailInterfaces.ListTransactionsData = async (data) => {
//     const response = await this.makeRequest({
//       url: '/transactions',
//       method: 'GET',
//       params: data
//     });
//     return response.data;
//   };

//   public getTransaction: BrailInterfaces.GetTransactionsData = async (transactionId: string) => {
//     const response = await this.makeRequest({
//       url: `/transactions/${transactionId}`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   // WALLETS

//   public getWallets: BrailInterfaces.GetWalletsData = async () => {
//     const response = await this.makeRequest({
//       url: `/wallets`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public initializeSwap: BrailInterfaces.InitializeSwapData = async (data) => {
//     const response = await this.makeRequest({
//       url: `/wallets/initialize-swap`,
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public finalizeSwap: BrailInterfaces.FinalizeSwapData = async (swapId: string) => {
//     const response = await this.makeRequest({
//       url: `/wallets/finalize-swap`,
//       method: 'POST',
//       data: { swapId }
//     });
//     return response.data;
//   };

//   // VIRTUAL CARDS

//   public registerVirtualCardUser: BrailInterfaces.RegisterVirtualCardUserData = async (data) => {
//     const response = await this.makeRequest({
//       url: `/virtualcards/registercarduser`,
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public createCard: BrailInterfaces.CreateCardData = async (data) => {
//     const response = await this.makeRequest({
//       url: `virtualcards/create`,
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };
// }
