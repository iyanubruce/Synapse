import * as GraphInterfaces from '../../interfaces/graph';
import GraphBase from './common';

export default class GraphRequests extends GraphBase {
  //Person
  public createPerson: GraphInterfaces.CreatePersonData = async (data) => {
    const response = await this.makeRequest({
      url: '/person',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchPerson: GraphInterfaces.FetchPersonData = async (person_id, env) => {
    const response = await this.makeRequest({
      url: `/person/${person_id}`,
      method: 'GET',
      headers: { Environment: env }
    });
    return response.data;
  };

  public listPeople: GraphInterfaces.ListPeopleData = async (data) => {
    const response = await this.makeRequest({
      url: '/person',
      method: 'GET',
      params: data,
      headers: { Environment: 'test' }
    });
    return response.data;
  };

  public upgradePersonKyc: GraphInterfaces.UpgradePersonKycData = async (person_id, data) => {
    const response = await this.makeRequest({
      url: `/person/${person_id}/kyc`,
      method: 'PATCH',
      data,
      headers: { Environment: 'test' }
    });
    return response.data;
  };

  public updatePerson: GraphInterfaces.UpdatePersonData = async (person_id, data, env) => {
    const response = await this.makeRequest({
      url: `/person/${person_id}`,
      method: 'PATCH',
      data,
      headers: { Environment: env }
    });
    return response.data;
  };

  //BUSINESS
  public createBusiness: GraphInterfaces.CreateBusinessData = async (data) => {
    const response = await this.makeRequest({
      url: '/business',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchBusiness: GraphInterfaces.FetchBusinessData = async (business_id) => {
    const response = await this.makeRequest({
      url: `/business/${business_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public listBusinesses: GraphInterfaces.ListBusinessesData = async (data) => {
    const response = await this.makeRequest({
      url: '/business',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //Beneficial Owners

  public createUbo: GraphInterfaces.CreateUboData = async (business_id, data) => {
    const response = await this.makeRequest({
      url: `/business/${business_id}/ubo`,
      method: 'POST',
      data
    });
    return response.data;
  };

  // ...existing code...

  public listUbos: GraphInterfaces.ListUbosData = async (business_id, data) => {
    const response = await this.makeRequest({
      url: `/business/${business_id}/ubo`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public fetchUbo: GraphInterfaces.FetchUboData = async (business_id, ubo_id, data) => {
    const response = await this.makeRequest({
      url: `/business/${business_id}/ubo/${ubo_id}`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public deleteUbo: GraphInterfaces.DeleteUboData = async (business_id, ubo_id) => {
    const response = await this.makeRequest({
      url: `/business/${business_id}/ubo/${ubo_id}`,
      method: 'DELETE'
    });
    return response.data;
  };

  // ...DOCUMENTS...

  public createDocument: GraphInterfaces.CreateDocumentData = async (data) => {
    const response = await this.makeRequest({
      url: '/entity_document',
      method: 'POST',
      data
    });
    return response.data;
  };

  public listDocuments: GraphInterfaces.ListDocumentsData = async (entity_type, entity_id) => {
    const response = await this.makeRequest({
      url: `/entity_document/${entity_type}/${entity_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public deleteDocument: GraphInterfaces.DeleteDocumentData = async (document_id) => {
    const response = await this.makeRequest({
      url: `/entity_document/${document_id}`,
      method: 'DELETE'
    });
    return response.data;
  };

  //BANK ACCOUNTS

  public createAccount: GraphInterfaces.CreateAccountData = async (data) => {
    const response = await this.makeRequest({
      url: '/bank_account',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchBankAccount: GraphInterfaces.FetchBankAccountData = async (account_id) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateBankAccount: GraphInterfaces.UpdateBankAccountData = async (account_id, data) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}`,
      method: 'PATCH',
      data
    });
    return response.data;
  };
  public listBankAccounts: GraphInterfaces.ListBankAccountsData = async (data) => {
    const response = await this.makeRequest({
      url: '/bank_account',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public addWhitelistAccount: GraphInterfaces.AddWhitelistAccountData = async (account_id, data) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}/whitelist`,
      method: 'POST',
      data
    });
    return response.data;
  };
  public listWhitelistAccounts: GraphInterfaces.ListWhitelistAccountsData = async (account_id, data) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}/whitelist`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public removeWhitelistAccount: GraphInterfaces.RemoveWhitelistAccountData = async (account_id, item_id) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}/whitelist/${item_id}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public clearWhitelistAccounts: GraphInterfaces.ClearWhitelistAccountsData = async (account_id) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}/whitelist`,
      method: 'DELETE'
    });
    return response.data;
  };

  //CARDS
  public createCard: GraphInterfaces.CreateCardData = async (data) => {
    const response = await this.makeRequest({
      url: '/card',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchCard: GraphInterfaces.FetchCardData = async (card_id, data) => {
    const response = await this.makeRequest({
      url: `/card/${card_id}`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listCards: GraphInterfaces.ListCardsData = async (data) => {
    const response = await this.makeRequest({
      url: '/card',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public fundCard: GraphInterfaces.FundCardData = async (data) => {
    const response = await this.makeRequest({
      url: '/card/fund',
      method: 'POST',
      data
    });
    return response.data;
  };

  public withdrawFunds: GraphInterfaces.WithdrawFundsData = async (data) => {
    const response = await this.makeRequest({
      url: '/card/withdraw',
      method: 'POST',
      data
    });
    return response.data;
  };

  public freezeCard: GraphInterfaces.FreezeCardData = async (card_id, data) => {
    const response = await this.makeRequest({
      url: `/card/${card_id}`,
      method: 'PATCH',
      data
    });
    return response.data;
  };

  public updateSecureSettings: GraphInterfaces.UpdateSecureSettingsData = async (card_id, data) => {
    const response = await this.makeRequest({
      url: `/card/${card_id}/secure_settings`,
      method: 'PATCH',
      data
    });
    return response.data;
  };

  public closeCard: GraphInterfaces.CloseCardData = async (card_id) => {
    const response = await this.makeRequest({
      url: `/card/${card_id}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public mockCardCharge: GraphInterfaces.MockCardChargeData = async (data) => {
    const response = await this.makeRequest({
      url: '/card/mock',
      method: 'PUT',
      data
    });
    return response.data;
  };

  //WALLETS
  public fetchWalletAccount: GraphInterfaces.FetchWalletAccountData = async (account_id) => {
    const response = await this.makeRequest({
      url: `/wallet_account/${account_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public listWalletAccounts: GraphInterfaces.ListWalletAccountsData = async (data) => {
    const response = await this.makeRequest({
      url: '/wallet_account',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //TRANSACTIONS

  public fetchTransaction: GraphInterfaces.FetchTransactionData = async (transaction_id, data) => {
    const response = await this.makeRequest({
      url: `/transaction/${transaction_id}`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listTransactions: GraphInterfaces.ListTransactionsData = async (data) => {
    const response = await this.makeRequest({
      url: '/transaction',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public fetchDeposit: GraphInterfaces.FetchDepositData = async (deposit_id) => {
    const response = await this.makeRequest({
      url: `/deposit/${deposit_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public listDeposits: GraphInterfaces.ListDepositsData = async (data) => {
    const response = await this.makeRequest({
      url: '/deposit',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //this is sandbox only
  public mockDeposit: GraphInterfaces.MockDepositData = async (data) => {
    const response = await this.makeRequest({
      url: '/deposit/mock',
      method: 'POST',
      data
    });
    return response.data;
  };

  //RATES

  public fetchRates: GraphInterfaces.FetchRatesData = async () => {
    const response = await this.makeRequest({
      url: '/rate',
      method: 'GET'
    });
    return response.data;
  };

  //PAYOUTS

  public createPayoutDestination: GraphInterfaces.CreatePayoutDestinationData = async (data) => {
    const response = await this.makeRequest({
      url: '/payout-destination',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchPayoutDestination: GraphInterfaces.FetchPayoutDestinationData = async (destination_id) => {
    const response = await this.makeRequest({
      url: `/payout-destination/${destination_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public listPayoutDestinations: GraphInterfaces.ListPayoutDestinationsData = async () => {
    const response = await this.makeRequest({
      url: '/payout-destination',
      method: 'GET'
    });
    return response.data;
  };

  public createPayout: GraphInterfaces.CreatePayoutData = async (data) => {
    const response = await this.makeRequest({
      url: '/payout',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchPayout: GraphInterfaces.FetchPayoutData = async (payout_id) => {
    const response = await this.makeRequest({
      url: `/payout/${payout_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public listPayouts: GraphInterfaces.ListPayoutsData = async (data) => {
    const response = await this.makeRequest({
      url: '/payout',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //BANKS

  public listBanks: GraphInterfaces.ListBanksData = async () => {
    const response = await this.makeRequest({
      url: '/bank',
      method: 'GET'
    });
    return response.data;
  };

  public resolveBankAccount: GraphInterfaces.ResolveBankAccountData = async (data) => {
    const response = await this.makeRequest({
      url: '/bank/resolve/account',
      method: 'POST',
      data
    });
    return response.data;
  };

  //DEPOSIT ADDRESSES

  public createAddress: GraphInterfaces.CreateAddressData = async (data) => {
    const response = await this.makeRequest({
      url: '/address',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchAddress: GraphInterfaces.FetchAddressData = async (address_id) => {
    const response = await this.makeRequest({
      url: `/address/${address_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public listAddresses: GraphInterfaces.ListAddressesData = async (data) => {
    const response = await this.makeRequest({
      url: '/address',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createConversion: GraphInterfaces.CreateConversionData = async (data) => {
    const response = await this.makeRequest({
      url: '/conversion',
      method: 'POST',
      data
    });
    return response.data;
  };
  public fetchConversion: GraphInterfaces.FetchConversionData = async (conversion_id) => {
    const response = await this.makeRequest({
      url: `/conversion/${conversion_id}`,
      method: 'GET'
    });
    return response.data;
  };
}

// import {
//   CreatePersonData,
//   CreateAccountData,
//   FetchPersonData,
//   UpdatePersonData,
//   FetchAccountData,
//   FetchBankAccountData,
//   FetchDepositData
// } from '../../interfaces/graph';
// import GraphBase from './common';
// import { GraphCredentialService } from './credential-service';
// export default class GraphRequests {
//   private base!: GraphBase;
//   private workspaceId: string;

//   constructor(workspaceId: string) {
//     this.workspaceId = workspaceId;
//   }
//   private async getBase(): Promise<GraphBase> {
//     if (!this.base) {
//       const credentialService = new GraphCredentialService();
//       const creds = await credentialService.getCredentials(this.workspaceId);
//       this.base = new GraphBase(creds);
//     }
//     return this.base;
//   }

//   private makeRequest = async (requestData: any) => {
//     const base = await this.getBase();
//     return base.makeRequest(requestData);
//   };

//   public createPerson: CreatePersonData = async (data) => {
//     const response = await this.makeRequest({
//       url: '/person',
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public createAccount: CreateAccountData = async (data) => {
//     const response = await this.makeRequest({
//       url: '/bank_account',
//       method: 'POST',
//       data
//     });
//     return response.data;
//   };

//   public fetchPerson: FetchPersonData = async (person_id) => {
//     const response = await this.makeRequest({
//       url: `/person/${person_id}`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public updatePerson: UpdatePersonData = async (person_id, data) => {
//     const response = await this.makeRequest({
//       url: `/person/${person_id}`,
//       method: 'PATCH',
//       data
//     });
//     return response.data;
//   };

//   public fetchAccount: FetchAccountData = async (account_id) => {
//     const response = await this.makeRequest({
//       url: `/person/${account_id}`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public fetchBankAccount: FetchBankAccountData = async (account_id) => {
//     const response = await this.makeRequest({
//       url: `/bank_account/${account_id}`,
//       method: 'GET'
//     });
//     return response.data;
//   };

//   public fetchDeposit: FetchDepositData = async (deposit_id) => {
//     const response = await this.makeRequest({
//       url: `/deposit/${deposit_id}`,
//       method: 'GET'
//     });
//     return response.data;
//   };
// }
