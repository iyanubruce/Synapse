import * as BridgeInterfaces from '../../interfaces/bridge';
import BridgeBase from './common';
import FormData from 'form-data';

export default class BridgeRequests extends BridgeBase {
  //WALLETS
  public listBridgeWallets: BridgeInterfaces.ListBridgeWalletsData = async (data) => {
    const response = await this.makeRequest({
      url: '/wallets',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getTotalBalances: BridgeInterfaces.GetTotalBalancesData = async () => {
    const response = await this.makeRequest({
      url: '/wallets/total_balances',
      method: 'GET'
    });
    return response.data;
  };

  public getTransactionHistory: BridgeInterfaces.GetTransactionHistoryData = async (bridgeWalletID, data) => {
    const response = await this.makeRequest({
      url: `/wallets/${bridgeWalletID}/history`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getCustomerWallets: BridgeInterfaces.GetCustomerWalletsData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/wallets`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createBridgeWallet: BridgeInterfaces.CreateBridgeWalletData = async (customerID, data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/wallets`,
      method: 'POST',
      data,
      headers: {
        'Idempotency-Key': idempotencyKey
      }
    });
    return response.data;
  };

  public getBridgeWallet: BridgeInterfaces.GetBridgeWalletData = async (customerID, bridgeWalletID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/wallets/${bridgeWalletID}`,
      method: 'GET'
    });
    return response.data;
  };

  //CUSTOMERS

  public getAllCustomers: BridgeInterfaces.GetAllCustomersData = async (data) => {
    const response = await this.makeRequest({
      url: '/customers',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createCustomer: BridgeInterfaces.CreateCustomerData = async (data) => {
    const response = await this.makeRequest({
      url: '/customers',
      method: 'POST',
      data
    });
    return response.data;
  };

  public getCustomer: BridgeInterfaces.GetCustomerData = async (customerID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateCustomer: BridgeInterfaces.UpdateCustomerData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteCustomer: BridgeInterfaces.DeleteCustomerData = async (customerID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public getAssociatedPersonsBusinessCustomer: BridgeInterfaces.GetAssociatedPersonsBusinessCustomerData = async (customerID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/associated_persons`,
      method: 'GET'
    });
    return response.data;
  };

  public createAssociatedPerson: BridgeInterfaces.CreateAssociatedPersonBusinessCustomerData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/associated_persons`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getAssociatedPerson: BridgeInterfaces.GetAssociatedPersonData = async (customerID, associatedPersonID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/associated_persons/${associatedPersonID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateAssociatedPerson: BridgeInterfaces.UpdateAssociatedPersonData = async (customerID, associatedPersonID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/associated_persons/${associatedPersonID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteAssociatedPerson: BridgeInterfaces.DeleteAssociatedPersonData = async (customerID, associatedPersonID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/associated_persons/${associatedPersonID}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public getTosAcceptanceLink: BridgeInterfaces.GetTosAcceptanceLinkData = async (customerID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/tos_acceptance_link`,
      method: 'GET'
    });
    return response.data;
  };

  public getKycLink: BridgeInterfaces.GetKycLinkData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/kyc_link`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getAllTransfers: BridgeInterfaces.GetAllTransfersData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/transfers`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listStaticTemplates: BridgeInterfaces.ListStaticTemplatesData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/static_templates`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createTosLink: BridgeInterfaces.CreateTosLinkData = async (idempotencyKey) => {
    const response = await this.makeRequest({
      url: '/customers/tos_links',
      method: 'POST'
    });
    return response.data;
  };

  //EXTERNAL ACCOUNTS

  public listExternalAccounts: BridgeInterfaces.ListExternalAccountsData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/external_accounts`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createExternalAccount: BridgeInterfaces.CreateExternalAccountData = async (customerID, data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/external_accounts`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getExternalAccount: BridgeInterfaces.GetExternalAccountData = async (customerID, externalAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/external_accounts/${externalAccountID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateExternalAccount: BridgeInterfaces.UpdateExternalAccountData = async (customerID, externalAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/external_accounts/${externalAccountID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteExternalAccount: BridgeInterfaces.DeleteExternalAccountData = async (customerID, externalAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/external_accounts/${externalAccountID}`,
      method: 'DELETE'
    });
    return response.data;
  };
  public reactivateExternalAccount: BridgeInterfaces.ReactivateExternalAccountData = async (
    customerID,
    externalAccountID,
    idempotencyKey
  ) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/external_accounts/${externalAccountID}/reactivate`,
      method: 'POST'
    });
    return response.data;
  };

  public listAllExternalAccounts: BridgeInterfaces.ListAllExternalAccountsData = async (data) => {
    const response = await this.makeRequest({
      url: '/external_accounts',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //PLAID

  public createPlaidLinkRequest: BridgeInterfaces.CreatePlaidLinkData = async (customerID, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/plaid_link_requests`,
      method: 'POST'
    });
    return response.data;
  };

  public exchangePlaidPublicToken: BridgeInterfaces.ExchangePlaidPublicTokenData = async (link_token, data) => {
    const response = await this.makeRequest({
      url: `/plaid_exchange_public_token/${link_token}`,
      method: 'POST',
      data
    });
    return response.data;
  };

  //TRANSFERS

  public listAllTransfers: BridgeInterfaces.ListAllTransfersData = async () => {
    const response = await this.makeRequest({
      url: '/transfers',
      method: 'GET'
    });
    return response.data;
  };

  public getTransfer: BridgeInterfaces.GetTransferData = async (transferID) => {
    const response = await this.makeRequest({
      url: `/transfers/${transferID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateTransfer: BridgeInterfaces.UpdateTransferData = async (transferID, data) => {
    const response = await this.makeRequest({
      url: `/transfers/${transferID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteTransfer: BridgeInterfaces.DeleteTransferData = async (transferID) => {
    await this.makeRequest({
      url: `/transfers/${transferID}`,
      method: 'DELETE'
    });
  };

  public listAllStaticTemplates: BridgeInterfaces.ListAllStaticTemplatesData = async () => {
    const response = await this.makeRequest({
      url: '/transfers/static_templates',
      method: 'GET'
    });
    return response.data;
  };

  //PREFUNDED ACCOUNTS

  public listPrefundedAccounts: BridgeInterfaces.ListPrefundedAccountsData = async () => {
    const response = await this.makeRequest({
      url: '/prefunded_accounts',
      method: 'GET'
    });
    return response.data;
  };

  public getPrefundedAccount: BridgeInterfaces.GetPrefundedAccountData = async (prefundedAccountID) => {
    const response = await this.makeRequest({
      url: `/prefunded_accounts/${prefundedAccountID}`,
      method: 'GET'
    });
    return response.data;
  };

  public listPrefundedAccountHistory: BridgeInterfaces.ListPrefundedAccountHistoryData = async (prefundedAccountID, data) => {
    const response = await this.makeRequest({
      url: `/prefunded_accounts/${prefundedAccountID}/history`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //LIQUIDATION ADDRESSES

  public listLiquidationAddresses: BridgeInterfaces.ListLiquidationAddressesData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/liquidation_addresses`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createLiquidationAddress: BridgeInterfaces.CreateLiquidationAddressData = async (customerID, data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/liquidation_addresses`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public listAllLiquidationAddresses: BridgeInterfaces.ListAllLiquidationAddressesData = async (data) => {
    const response = await this.makeRequest({
      url: '/liquidation_addresses',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getLiquidationAddress: BridgeInterfaces.GetLiquidationAddressData = async (customerID, liquidationAddressID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/liquidation_addresses/${liquidationAddressID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateLiquidationAddress: BridgeInterfaces.UpdateLiquidationAddressData = async (
    customerID,
    liquidationAddressID,
    data
  ) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/liquidation_addresses/${liquidationAddressID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public listDrains: BridgeInterfaces.ListDrainsData = async (customerID, liquidationAddressID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/liquidation_addresses/${liquidationAddressID}/drains`,
      method: 'GET',
      params: data
    });
    return response.data;
  };
  //Liquidation Address Activity
  public listAllDrains: BridgeInterfaces.ListAllDrainsData = async (data) => {
    const response = await this.makeRequest({
      url: '/liquidation_addresses/drains',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //VIRTUAL ACCOUNTS

  public listVirtualAccounts: BridgeInterfaces.ListVirtualAccountsData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createVirtualAccount: BridgeInterfaces.CreateVirtualAccountData = async (customerID, data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getVirtualAccount: BridgeInterfaces.GetVirtualAccountData = async (customerID, virtualAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts/${virtualAccountID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateVirtualAccount: BridgeInterfaces.UpdateVirtualAccountData = async (customerID, virtualAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts/${virtualAccountID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deactivateVirtualAccount: BridgeInterfaces.DeactivateVirtualAccountData = async (customerID, virtualAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts/${virtualAccountID}/deactivate`,
      method: 'POST'
    });
    return response.data;
  };

  public reactivateVirtualAccount: BridgeInterfaces.ReactivateVirtualAccountData = async (customerID, virtualAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts/${virtualAccountID}/reactivate`,
      method: 'POST'
    });
    return response.data;
  };

  public listVirtualAccountHistory: BridgeInterfaces.ListVirtualAccountHistoryData = async (
    customerID,
    virtualAccountID,
    data
  ) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/virtual_accounts/${virtualAccountID}/history`,
      method: 'GET',
      params: data
    });
    return response.data;
  };
  public listAllVirtualAccountHistory: BridgeInterfaces.ListAllVirtualAccountHistoryData = async (data) => {
    const response = await this.makeRequest({
      url: '/virtual_accounts/history',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //STATIC MEMOS
  public listStaticMemos: BridgeInterfaces.ListStaticMemosData = async (data) => {
    const response = await this.makeRequest({
      url: '/static_memos',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listStaticMemosForCustomer: BridgeInterfaces.ListStaticMemosForCustomerData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/static_memos`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createStaticMemo: BridgeInterfaces.CreateStaticMemoData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/static_memos`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getStaticMemo: BridgeInterfaces.GetStaticMemoData = async (customerID, staticMemoID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/static_memos/${staticMemoID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateStaticMemo: BridgeInterfaces.UpdateStaticMemoData = async (customerID, staticMemoID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/static_memos/${staticMemoID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public listStaticMemoHistory: BridgeInterfaces.ListStaticMemoHistoryData = async (customerID, staticMemoID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/static_memos/${staticMemoID}/history`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listAllStaticMemoHistory: BridgeInterfaces.ListAllStaticMemoHistoryData = async (data) => {
    const response = await this.makeRequest({
      url: '/static_memos/history',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createCardPinUpdateUrl: BridgeInterfaces.CreateCardPinUpdateUrlData = async (customerID, cardAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/pin`,
      method: 'POST'
    });
    return response.data;
  };

  public createCardEphemeralKey: BridgeInterfaces.CreateCardEphemeralKeyData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/ephemeral_keys`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getCardProgramSummary: BridgeInterfaces.GetCardProgramSummaryData = async (data) => {
    const response = await this.makeRequest({
      url: '/developer/cards/summary',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getCardDesigns: BridgeInterfaces.GetCardDesignsData = async () => {
    const response = await this.makeRequest({
      url: '/developer/cards/designs',
      method: 'GET'
    });
    return response.data;
  };

  public getCardAccount: BridgeInterfaces.GetCardAccountData = async (customerID, cardAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}`,
      method: 'GET'
    });
    return response.data;
  };
  public listCardAccounts: BridgeInterfaces.ListCardAccountsData = async (customerID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts`,
      method: 'GET'
    });
    return response.data;
  };

  public createCardAccount: BridgeInterfaces.CreateCardAccountData = async (customerID, data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public createCardFreeze: BridgeInterfaces.CreateCardFreezeData = async (customerID, cardAccountID, data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/freeze`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public createCardUnfreeze: BridgeInterfaces.CreateCardUnfreezeData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/unfreeze`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public createMobileWalletProvisioningRequest: BridgeInterfaces.CreateMobileWalletProvisioningRequestData = async (
    customerID,
    cardAccountID,
    data
  ) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/create_mobile_wallet_provisioning_request`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getCardAuthorizations: BridgeInterfaces.GetCardAuthorizationsData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/authorizations`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getCardTransactions: BridgeInterfaces.GetCardTransactionsData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/transactions`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getCardTransaction: BridgeInterfaces.GetCardTransactionData = async (customerID, cardAccountID, transactionID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/transactions/${transactionID}`,
      method: 'GET'
    });
    return response.data;
  };

  public getCardAuthControls: BridgeInterfaces.GetCardAuthControlsData = async (customerID, cardAccountID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/auth_controls`,
      method: 'GET'
    });
    return response.data;
  };

  public createCardDepositAddress: BridgeInterfaces.CreateCardDepositAddressData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/deposit_addresses`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getCardWithdrawals: BridgeInterfaces.GetCardWithdrawalsData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/withdrawals`,
      method: 'GET',
      params: data
    });
    return response.data;
  };
  public createCardWithdrawal: BridgeInterfaces.CreateCardWithdrawalData = async (customerID, cardAccountID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/withdrawals`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getCardWithdrawal: BridgeInterfaces.GetCardWithdrawalData = async (customerID, cardAccountID, cardWithdrawalID) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/withdrawals/${cardWithdrawalID}`,
      method: 'GET'
    });
    return response.data;
  };

  public generateCardAccountStatement: BridgeInterfaces.GenerateCardAccountStatementData = async (
    customerID,
    cardAccountID,
    period
  ) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/card_accounts/${cardAccountID}/statements/${period}.pdf`,
      method: 'POST',
      responseType: 'arraybuffer'
    });
    return Buffer.from(response.data);
  };

  //BATCH SETTLEMENTS

  public createBatchSettlementSchedule: BridgeInterfaces.CreateBatchSettlementScheduleData = async (customerID, data) => {
    const response = await this.makeRequest({
      url: `/customers/${customerID}/batch_settlement_schedules`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateDeveloperFees: BridgeInterfaces.UpdateDeveloperFeesData = async (data) => {
    const response = await this.makeRequest({
      url: `/developer/fees`,
      method: 'POST',
      data
    });
    return response.data;
  };

  public getDeveloperFees: BridgeInterfaces.GetDeveloperFeesData = async () => {
    const response = await this.makeRequest({
      url: `/developer/fees`,
      method: 'GET'
    });
    return response.data;
  };

  public getFeeExternalAccount: BridgeInterfaces.GetFeeExternalAccountData = async () => {
    const response = await this.makeRequest({
      url: `/developer/fee_external_account`,
      method: 'GET'
    });
    return response.data;
  };

  public createFeeExternalAccount: BridgeInterfaces.CreateFeeExternalAccountData = async (data) => {
    const response = await this.makeRequest({
      url: `/developer/fee_external_account`,
      method: 'POST',
      data
    });
    return response.data;
  };

  //KYC LINKS

  public listAllKycLinks: BridgeInterfaces.ListAllKycLinksData = async (data) => {
    const response = await this.makeRequest({
      url: '/kyc_links',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public createKycLinks: BridgeInterfaces.CreateKycLinksData = async (data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: '/kyc_links',
      method: 'POST',
      data,
      headers: {
        'Idempotency-Key': idempotencyKey
      }
    });
    return response.data;
  };

  public getKycLinkStatus: BridgeInterfaces.GetKycLinkStatusData = async (kycLinkID) => {
    const response = await this.makeRequest({
      url: `/kyc_links/${kycLinkID}`,
      method: 'GET'
    });
    return response.data;
  };

  public listFundsRequests: BridgeInterfaces.ListFundsRequestsData = async (data) => {
    const response = await this.makeRequest({
      url: '/funds_requests',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listWebhooks: BridgeInterfaces.ListWebhooksData = async () => {
    const response = await this.makeRequest({
      url: '/webhooks',
      method: 'GET'
    });
    return response.data;
  };

  public createWebhook: BridgeInterfaces.CreateWebhookData = async (data) => {
    const response = await this.makeRequest({
      url: '/webhooks',
      method: 'POST',
      data
    });
    return response.data;
  };

  public updateWebhook: BridgeInterfaces.UpdateWebhookData = async (webhookID, data) => {
    const response = await this.makeRequest({
      url: `/webhooks/${webhookID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteWebhook: BridgeInterfaces.DeleteWebhookData = async (webhookID) => {
    const response = await this.makeRequest({
      url: `/webhooks/${webhookID}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public listWebhookEvents: BridgeInterfaces.ListWebhookEventsData = async (webhookID, data) => {
    const response = await this.makeRequest({
      url: `/webhooks/${webhookID}/events`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public listWebhookLogs: BridgeInterfaces.ListWebhookLogsData = async (webhookID) => {
    const response = await this.makeRequest({
      url: `/webhooks/${webhookID}/logs`,
      method: 'GET'
    });
    return response.data;
  };

  //ASSOCIATED PERSONS
  public getAssociatedPersonByAssociatedPersonId: BridgeInterfaces.GetAssociatedPersonByAssociatedPersonIdData = async (
    associatedPersonID
  ) => {
    const response = await this.makeRequest({
      url: `/associated_persons/${associatedPersonID}`,
      method: 'GET'
    });
    return response.data;
  };

  public updateAssociatedPersonById: BridgeInterfaces.UpdateAssociatedPersonByIdData = async (associatedPersonID, data) => {
    const response = await this.makeRequest({
      url: `/associated_persons/${associatedPersonID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteAssociatedPersonById: BridgeInterfaces.DeleteAssociatedPersonByIdData = async (associatedPersonID) => {
    const response = await this.makeRequest({
      url: `/associated_persons/${associatedPersonID}`,
      method: 'DELETE'
    });
    return response.data;
  };

  //EXCHANGE RATES

  public getExchangeRate: BridgeInterfaces.GetExchangeRateData = async (data) => {
    const response = await this.makeRequest({
      url: '/exchange_rates',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  //LISTS

  public getOccupationCodes: BridgeInterfaces.GetOccupationCodesData = async () => {
    const response = await this.makeRequest({
      url: '/lists/occupation_codes',
      method: 'GET'
    });
    return response.data;
  };

  public getCountries: BridgeInterfaces.GetCountriesData = async () => {
    const response = await this.makeRequest({
      url: '/lists/countries',
      method: 'GET'
    });
    return response.data;
  };

  //CRYPTO RETURN POLICIES

  public getCryptoReturnPolicies: BridgeInterfaces.GetCryptoReturnPoliciesData = async () => {
    const response = await this.makeRequest({
      url: '/crypto_return_policies',
      method: 'GET'
    });
    return response.data;
  };

  public createCryptoReturnPolicy: BridgeInterfaces.CreateCryptoReturnPolicyData = async (data, idempotencyKey) => {
    const response = await this.makeRequest({
      url: '/crypto_return_policies',
      method: 'POST',
      data,
      headers: {
        'Idempotency-Key': idempotencyKey
      }
    });
    return response.data;
  };

  public updateCryptoReturnPolicy: BridgeInterfaces.UpdateCryptoReturnPolicyData = async (policyID, data) => {
    const response = await this.makeRequest({
      url: `/crypto_return_policies/${policyID}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  public deleteCryptoReturnPolicy: BridgeInterfaces.DeleteCryptoReturnPolicyData = async (policyID) => {
    const response = await this.makeRequest({
      url: `/crypto_return_policies/${policyID}`,
      method: 'DELETE'
    });
    return response.data;
  };

  public getRewardRates: BridgeInterfaces.GetRewardRatesData = async (data) => {
    const response = await this.makeRequest({
      url: '/rewards/rates',
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getRewardSummary: BridgeInterfaces.GetRewardSummaryData = async (currency) => {
    const response = await this.makeRequest({
      url: `/rewards/${currency}`,
      method: 'GET'
    });
    return response.data;
  };

  public getCurrencyRewardRates: BridgeInterfaces.GetCurrencyRewardRatesData = async (currency, data) => {
    const response = await this.makeRequest({
      url: `/rewards/${currency}/rates`,
      method: 'GET',
      params: data
    });
    return response.data;
  };

  public getCustomerRewardSummary: BridgeInterfaces.GetCustomerRewardSummaryData = async (currency, customerID) => {
    const response = await this.makeRequest({
      url: `/rewards/${currency}/customer/${customerID}`,
      method: 'GET'
    });
    return response.data;
  };

  public getCustomerRewardHistory: BridgeInterfaces.GetCustomerRewardHistoryData = async (currency, customerID) => {
    const response = await this.makeRequest({
      url: `/rewards/${currency}/customer/${customerID}/history`,
      method: 'GET'
    });
    return response.data;
  };
}
