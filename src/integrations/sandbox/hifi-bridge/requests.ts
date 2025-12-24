import * as HifiBridgeInterfaces from '../../../interfaces/hifi-bridge';
import HifiBridgeBase from './common';
import FormData from 'form-data';

export default class HifiBridgeRequests extends HifiBridgeBase {
  // Helper function to build query string from params object
  private buildQueryString(params?: Record<string, any>): string {
    if (!params || Object.keys(params).length === 0) {
      return '';
    }

    const queryParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          // Handle arrays - add each item with the same key
          value.forEach((item) => queryParams.append(key, String(item)));
        } else {
          queryParams.append(key, String(value));
        }
      }
    });

    const queryString = queryParams.toString();
    return queryString ? `?${queryString}` : '';
  }

  public listAllUsers: HifiBridgeInterfaces.ListAllUsersData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/users',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveUser: HifiBridgeInterfaces.RetrieveUserData = async (userId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}`,
      method: 'GET'
    });
    return response.data;
  };

  public createUser: HifiBridgeInterfaces.CreateUserData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/users',
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateUser: HifiBridgeInterfaces.UpdateUserData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public retrieveTosLinkStatus: HifiBridgeInterfaces.RetrieveTosLinkStatusData = async (signedAgreementId) => {
    const response = await this.makeRequest({
      url: `/v2/tos-link/${signedAgreementId}`,
      method: 'GET'
    });
    return response.data;
  };

  public generateTosLink: HifiBridgeInterfaces.GenerateTosLinkData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/tos-link',
      method: 'POST',
      data
    });
    return response.data;
  };

  public listAllKycStatuses: HifiBridgeInterfaces.ListAllKycStatusesData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/kyc/status',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveKycInfo: HifiBridgeInterfaces.RetrieveKycInfoData = async (userId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveKycStatus: HifiBridgeInterfaces.RetrieveKycStatusData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/status/?rails=${data!.rails}`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveKycRequirements: HifiBridgeInterfaces.RetrieveKycRequirementsData = async (userId, rails) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/requirements/?rails=${rails}`,
      method: 'GET'
    });
    return response.data;
  };

  public listAllDocuments: HifiBridgeInterfaces.ListAllDocumentsData = async (userId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/documents`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveDocument: HifiBridgeInterfaces.RetrieveDocumentData = async (userId, documentId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/documents/${documentId}`,
      method: 'GET'
    });
    return response.data;
  };

  public listAllUbos: HifiBridgeInterfaces.ListAllUbosData = async (userId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/ubos`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveUbo: HifiBridgeInterfaces.RetrieveUboData = async (userId, uboId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/ubos/${uboId}`,
      method: 'GET'
    });
    return response.data;
  };

  public generateKycLink: HifiBridgeInterfaces.GenerateKycLinkData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/kyc-link',
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateKyc: HifiBridgeInterfaces.UpdateKycData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public submitKyc: HifiBridgeInterfaces.SubmitKycData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/submissions`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public addDocuments: HifiBridgeInterfaces.AddDocumentsData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/documents`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateDocument: HifiBridgeInterfaces.UpdateDocumentData = async (userId, documentId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/documents/${documentId}`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public addUbo: HifiBridgeInterfaces.AddUboData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/ubos`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateUbo: HifiBridgeInterfaces.UpdateUboData = async (userId, uboId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/kyc/ubos/${uboId}`,
      method: 'POST',
      data
    });
    return response.data;
  };

  //FILE
  public uploadFile: HifiBridgeInterfaces.UploadFileData = async (file) => {
    const formData = new FormData();

    // Append file with buffer, filename, and content type
    formData.append('file', file.buffer, {
      filename: file.originalname || 'file',
      contentType: file.mimetype || 'application/octet-stream'
    });

    const response = await this.makeRequest({
      url: '/v2/files',
      method: 'POST',
      data: formData,
      headers: {
        ...formData.getHeaders() // This adds the correct Content-Type with boundary
      }
    });
    return response.data;
  };

  public retrieveWalletBalance: HifiBridgeInterfaces.RetrieveWalletBalanceData = async (userId, chain, currency) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/balance/?chain=${chain}&currency=${currency}`,
      method: 'GET'
    });
    return response.data;
  };

  public listExternalWallets: HifiBridgeInterfaces.ListExternalWalletsData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/external`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveExternalWallet: HifiBridgeInterfaces.RetrieveExternalWalletData = async (userId, externalWalletId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/external/${externalWalletId}`,
      method: 'GET'
    });
    return response.data;
  };

  public listWalletDeposits: HifiBridgeInterfaces.ListWalletDepositsData = async (userId, data) => {
    const queryString = this.buildQueryString(data);
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/deposits${queryString}`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveWalletDeposit: HifiBridgeInterfaces.RetrieveWalletDepositData = async (userId, depositId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/deposits/${depositId}`,
      method: 'GET'
    });
    return response.data;
  };

  public addWallets: HifiBridgeInterfaces.AddWalletsData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/add`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public createExternalWallet: HifiBridgeInterfaces.CreateExternalWalletData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/wallets/external`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public listAccounts: HifiBridgeInterfaces.ListAccountsData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/accounts`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //ACCOUNT

  public retrieveAccount: HifiBridgeInterfaces.RetrieveAccountData = async (userId, accountId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/accounts/${accountId}`,
      method: 'GET'
    });
    return response.data;
  };

  public createAccount: HifiBridgeInterfaces.CreateAccountData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/accounts`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public deleteAccount: HifiBridgeInterfaces.DeleteAccountData = async (userId, accountId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/accounts/${accountId}`,
      method: 'DELETE'
    });
    return response.data;
  };

  //VIRTUAL ACCOUNTS

  public listVirtualAccounts: HifiBridgeInterfaces.ListVirtualAccountsData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveVirtualAccount: HifiBridgeInterfaces.RetrieveVirtualAccountData = async (userId, accountId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createVirtualAccount: HifiBridgeInterfaces.CreateVirtualAccountData = async (userId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateVirtualAccount: HifiBridgeInterfaces.UpdateVirtualAccountData = async (userId, accountId, data) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}/update`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public deactivateVirtualAccount: HifiBridgeInterfaces.DeactivateVirtualAccountData = async (userId, accountId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}/deactivate`,
      method: 'POST'
    });
    return response.data;
  };

  public reactivateVirtualAccount: HifiBridgeInterfaces.ReactivateVirtualAccountData = async (userId, accountId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}/reactivate`,
      method: 'POST'
    });
    return response.data;
  };

  public simulateVirtualAccountDeposit: HifiBridgeInterfaces.SimulateVirtualAccountDepositData = async (
    userId,
    accountId,
    data
  ) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}/simulate-deposit`,
      method: 'POST',
      data
    });
    return response.data;
  };

  //Onramps

  public listOnramps: HifiBridgeInterfaces.ListOnrampsData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/onramps',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveOnramp: HifiBridgeInterfaces.RetrieveOnrampData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/onramps/${transferId}`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveOnrampRates: HifiBridgeInterfaces.RetrieveOnrampRateData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/onramps/rates',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createOnramp: HifiBridgeInterfaces.CreateOnrampData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/onramps',
      method: 'POST',
      data
    });
    return response.data;
  };

  public refreshOnrampQuote: HifiBridgeInterfaces.RefreshOnrampQuoteData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/onramps/${transferId}/quote/refresh`,
      method: 'POST'
    });
    return response.data;
  };

  public acceptOnrampQuote: HifiBridgeInterfaces.AcceptOnrampQuoteData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/onramps/${transferId}/quote/accept`,
      method: 'POST'
    });
    return response.data;
  };

  //OFFRAMPS

  public listOfframps: HifiBridgeInterfaces.ListOfframpsData = async (data) => {
    const queryString = this.buildQueryString(data);
    const response = await this.makeRequest({
      url: `/v2/offramps/${queryString}`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveOfframp: HifiBridgeInterfaces.RetrieveOfframpData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/offramps/${transferId}`,
      method: 'GET'
    });
    return response.data;
  };

  public retrieveOfframpRate: HifiBridgeInterfaces.RetrieveOfframpRateData = async (data) => {
    const queryString = this.buildQueryString(data);
    const response = await this.makeRequest({
      url: `/v2/offramps/rates/${queryString}`,
      method: 'GET'
    });
    return response.data;
  };

  public createOfframp: HifiBridgeInterfaces.CreateOfframpData = async (data) => {
    const response = await this.makeRequest({
      url: `/v2/offramps`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public acceptOfframpQuote: HifiBridgeInterfaces.AcceptOfframpQuoteData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/offramps/${transferId}/accept`,
      method: 'POST'
    });
    return response.data;
  };

  //WALLET TRANSFERS

  public listCryptoTransfers: HifiBridgeInterfaces.ListCryptoTransfersData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/transfers',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveCryptoTransfer: HifiBridgeInterfaces.RetrieveCryptoTransferData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/wallets/transfers/${transferId}`,
      method: 'GET'
    });
    return response.data;
  };

  public listBatchCryptoTransfers: HifiBridgeInterfaces.ListBatchCryptoTransfersData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/transfers/batches',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveBatchCryptoTransfer: HifiBridgeInterfaces.RetrieveBatchCryptoTransferData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/wallets/transfers/batches/${transferId}`,
      method: 'GET'
    });
    return response.data;
  };

  public createCryptoTransfer: HifiBridgeInterfaces.CreateCryptoTransferData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/transfers',
      method: 'POST',
      data
    });
    return response.data;
  };

  public createBatchCryptoTransfer: HifiBridgeInterfaces.CreateBatchCryptoTransferData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/transfers/batches',
      method: 'POST',
      data
    });
    return response.data;
  };

  //WALLET BRIDGES

  public listBridgingRequests: HifiBridgeInterfaces.ListBridgingRequestsData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/bridges',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveBridgingRequest: HifiBridgeInterfaces.RetrieveBridgingRequestData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/wallets/bridges/${transferId}`,
      method: 'GET'
    });
    return response.data;
  };

  public createBridgingRequest: HifiBridgeInterfaces.CreateBridgingRequestData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/bridges',
      method: 'POST',
      data
    });
    return response.data;
  };

  public acceptBridgingRequest: HifiBridgeInterfaces.AcceptBridgingRequestData = async (transferId) => {
    const response = await this.makeRequest({
      url: `/v2/wallets/bridges/${transferId}/accept`,
      method: 'POST'
    });
    return response.data;
  };

  public listSwaps: HifiBridgeInterfaces.ListSwapsData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/swaps',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveSwap: HifiBridgeInterfaces.RetrieveSwapData = async (swapId) => {
    const response = await this.makeRequest({
      url: `/v2/wallets/swaps/${swapId}`,
      method: 'GET'
    });
    return response.data;
  };

  public createSwap: HifiBridgeInterfaces.CreateSwapData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/wallets/swaps',
      method: 'POST',
      data
    });
    return response.data;
  };

  public acceptSwap: HifiBridgeInterfaces.AcceptSwapData = async (swapId) => {
    const response = await this.makeRequest({
      url: `/v2/wallets/swaps/${swapId}/accept`,
      method: 'POST'
    });
    return response.data;
  };

  //TRANSFER APPROVALS

  public listPendingTransferApprovals: HifiBridgeInterfaces.ListPendingTransferApprovalsData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/transfer-approvals',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getTransferApproval: HifiBridgeInterfaces.GetTransferApprovalData = async (approvalId) => {
    const response = await this.makeRequest({
      url: `/v2/transfer-approvals/${approvalId}`,
      method: 'GET'
    });
    return response.data;
  };

  public approveTransfer: HifiBridgeInterfaces.ApproveTransferData = async (approvalId, data) => {
    const response = await this.makeRequest({
      url: `/v2/transfer-approvals/${approvalId}/approve`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public rejectTransfer: HifiBridgeInterfaces.RejectTransferData = async (approvalId, data) => {
    const response = await this.makeRequest({
      url: `/v2/transfer-approvals/${approvalId}/reject`,
      method: 'POST',
      data
    });
    return response.data;
  };

  //SETTLEMENT RULES

  public listSettlementRules: HifiBridgeInterfaces.ListSettlementRulesData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/virtual-accounts/settlement-rules',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public retrieveSettlementRule: HifiBridgeInterfaces.RetrieveSettlementRuleData = async (ruleId) => {
    const response = await this.makeRequest({
      url: `/v2/virtual-accounts/settlement-rules/${ruleId}`,
      method: 'GET'
    });
    return response.data;
  };

  public createSettlementRule: HifiBridgeInterfaces.CreateSettlementRuleData = async (data) => {
    const response = await this.makeRequest({
      url: '/v2/virtual-accounts/settlement-rules',
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateSettlementRule: HifiBridgeInterfaces.UpdateSettlementRuleData = async (ruleId, data) => {
    const response = await this.makeRequest({
      url: `/v2/virtual-accounts/settlement-rules/${ruleId}/update`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public applySettlementRule: HifiBridgeInterfaces.ApplySettlementRuleData = async (userId, accountId, ruleId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}/settlement-rules/${ruleId}`,
      method: 'POST'
    });
    return response.data;
  };

  public deleteSettlementRule: HifiBridgeInterfaces.DeleteSettlementRuleData = async (ruleId) => {
    const response = await this.makeRequest({
      url: `/v2/virtual-accounts/settlement-rules/${ruleId}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public removeSettlementRule: HifiBridgeInterfaces.RemoveSettlementRuleData = async (userId, accountId) => {
    const response = await this.makeRequest({
      url: `/v2/users/${userId}/virtual-accounts/${accountId}/settlement-rules`,
      method: 'DELETE'
    });
    return response.data;
  };
}
