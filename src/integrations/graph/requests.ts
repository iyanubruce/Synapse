import {
  CreatePersonData,
  CreateAccountData,
  FetchPersonData,
  UpdatePersonData,
  FetchAccountData,
  FetchBankAccountData,
  FetchDepositData
} from '../../interfaces/graph';
import GraphBase from './common';

export default class GraphRequests extends GraphBase {
  protected fincraBase: GraphBase | undefined;

  public createPerson: CreatePersonData = async (data) => {
    const response = await this.makeRequest({
      url: '/person',
      method: 'POST',
      data
    });
    return response.data;
  };

  public createAccount: CreateAccountData = async (data) => {
    const response = await this.makeRequest({
      url: '/bank_account',
      method: 'POST',
      data
    });
    return response.data;
  };

  public fetchPerson: FetchPersonData = async (person_id) => {
    const response = await this.makeRequest({
      url: `/person/${person_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public updatePerson: UpdatePersonData = async (person_id, data) => {
    const response = await this.makeRequest({
      url: `/person/${person_id}`,
      method: 'PATCH',
      data
    });
    return response.data;
  };

  public fetchAccount: FetchAccountData = async (account_id) => {
    const response = await this.makeRequest({
      url: `/person/${account_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public fetchBankAccount: FetchBankAccountData = async (account_id) => {
    const response = await this.makeRequest({
      url: `/bank_account/${account_id}`,
      method: 'GET'
    });
    return response.data;
  };

  public fetchDeposit: FetchDepositData = async (deposit_id) => {
    const response = await this.makeRequest({
      url: `/deposit/${deposit_id}`,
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
