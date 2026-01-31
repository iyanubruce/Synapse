import GraphAdapter from '../integrations/graph/';
import logger from '../utils/logger';
import config from '../config/env';
import mongoose, { Types } from 'mongoose';
import * as FinancialAccountRepo from '../database/repositories/financial-account';
import { ObjectId } from 'mongodb';
import { CurrencyEnum } from '../database/models/financial-account';
import * as Redis from '../utils/redis';

const graphAdapter = new GraphAdapter();

export const createNgnAccountLabel = (workspaceId: string) => `ws-${workspaceId}-ngn-va`;
export const createUsdAccountLabel = (workspaceId: string) => `ws-${workspaceId}-usd-va`;
export const createEurAccountLabel = (workspaceId: string) => `ws-${workspaceId}-eur-va`;
const createGbpAccountLabel = (workspaceId: string) => `ws-${workspaceId}-gbp-va`;
export const createUsdSubAccountLabel = (workspaceId: string) => `ws-${workspaceId}-sub-ngn-usd`;
export const createEurSubAccountLabel = (workspaceId: string) => `ws-${workspaceId}-sub-ngn-eur`;
export const createGbpSubAccountLabel = (workspaceId: string) => `ws-${workspaceId}-sub-ngn-gbp`;

export async function createAllProviderAccounts(workspaceId: string) {
  const ngnAccountLabel = createNgnAccountLabel(workspaceId);
  const usdAccountLabel = createUsdAccountLabel(workspaceId);
  const eurAccountLabel = createEurAccountLabel(workspaceId);
  // const gbpAccountLabel = createGbpAccountLabel(workspaceId);
  const usdSubAccountLabel = createUsdSubAccountLabel(workspaceId);
  const eurSubAccountLabel = createEurSubAccountLabel(workspaceId);
  const gbpSubAccountLabel = createGbpSubAccountLabel(workspaceId);

  let ngn;

  const existingNgnRaw = await Redis.get(ngnAccountLabel);
  const existingNgnData = existingNgnRaw ? JSON.parse(existingNgnRaw) : null;

  if (existingNgnData && existingNgnData.status !== 'failed') {
    ngn = existingNgnData;
  } else {
    const ngnAccount = await graphAdapter.GraphRequests.createAccount({
      business_id: config.masterBusinessID,
      label: ngnAccountLabel,
      currency: 'NGN',
      autosweep_enabled: true,
      whitelist_enabled: false
    });

    await Redis.set(ngnAccountLabel, ngnAccount.data, 604800);

    ngn = ngnAccount.data;
  }

  let usdSub;
  const existingUsdSubRaw = await Redis.get(usdSubAccountLabel);
  const existingUsdSubData = existingUsdSubRaw ? JSON.parse(existingUsdSubRaw) : null;

  if (existingUsdSubData && existingUsdSubData.status !== 'failed') {
    usdSub = existingUsdSubData;
  } else {
    const usdSubAccount = await graphAdapter.GraphRequests.createAccount({
      business_id: config.masterBusinessID,
      label: usdSubAccountLabel,
      currency: 'NGN',
      autosweep_enabled: true,
      whitelist_enabled: false
    });
    usdSub = usdSubAccount.data;
    await Redis.set(usdSubAccountLabel, usdSubAccount.data, 604800);
  }
  let usd;
  const existingUsdRaw = await Redis.get(usdAccountLabel);
  const existingUsdData = existingUsdRaw ? JSON.parse(existingUsdRaw) : null;

  if (existingUsdData && existingUsdData.status !== 'failed') {
    usd = existingUsdData;
  } else {
    const usdAccount = await graphAdapter.GraphRequests.createAccount({
      business_id: config.masterBusinessID,
      label: usdAccountLabel,
      currency: 'USD',
      autosweep_enabled: true,
      whitelist_enabled: false
    });
    usd = usdAccount.data;
    await Redis.set(usdAccountLabel, usdAccount.data, 604800);
  }

  let eurSub;
  const existingEurSubRaw = await Redis.get(eurSubAccountLabel);
  const existingEurSubData = existingEurSubRaw ? JSON.parse(existingEurSubRaw) : null;

  if (existingEurSubData && existingEurSubData.status !== 'failed') {
    eurSub = existingEurSubData;
  } else {
    const eurSubAccount = await graphAdapter.GraphRequests.createAccount({
      business_id: config.masterBusinessID,
      label: eurSubAccountLabel,
      currency: 'NGN',
      autosweep_enabled: true,
      whitelist_enabled: false
    });
    eurSub = eurSubAccount.data;
    await Redis.set(eurSubAccountLabel, eurSubAccount.data, 604800);
  }

  let eur;
  const existingEurRaw = await Redis.get(eurAccountLabel);
  const existingEurData = existingEurRaw ? JSON.parse(existingEurRaw) : null;

  if (existingEurData && existingEurData.status !== 'failed') {
    eur = existingEurData;
  } else {
    const eurAccount = await graphAdapter.GraphRequests.createAccount({
      business_id: config.masterBusinessID,
      label: eurAccountLabel,
      currency: 'EUR',
      autosweep_enabled: true,
      whitelist_enabled: false
    });

    eur = eurAccount.data;
    await Redis.set(eurAccountLabel, eurAccount.data, 604800);
  }

  let gbpSub;
  const existingGbpSubRaw = await Redis.get(gbpSubAccountLabel);
  const existingGbpSubData = existingGbpSubRaw ? JSON.parse(existingGbpSubRaw) : null;

  if (existingGbpSubData && existingGbpSubData.status !== 'failed') {
    gbpSub = existingGbpSubData;
  } else {
    const gbpSubAccount = await graphAdapter.GraphRequests.createAccount({
      business_id: config.masterBusinessID,
      label: gbpSubAccountLabel,
      currency: 'NGN',
      autosweep_enabled: true,
      whitelist_enabled: false
    });

    gbpSub = gbpSubAccount.data;
    await Redis.set(gbpSubAccountLabel, gbpSubAccount.data, 604800);
  }

  return { ngn, usd: { sub: usdSub, va: usd }, eur: { sub: eurSub, va: eur }, gbp: { sub: gbpSub } };
}

export const createVirtualAccountsForWorkspace = async (workspaceId: string, businessName: string) => {
  try {
    const { ngn, usd, eur, gbp } = await createAllProviderAccounts(workspaceId);

    const ngnVirtualAccount = ngn;
    const usdVirtualAccount = usd.va;
    const ngnSubAccountForUsd = usd.sub;
    const euroVirtualAccount = eur.va;
    const ngnSubAccountForEuro = eur.sub;
    const ngnSubAccountForGbp = gbp.sub;

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Save NGN Virtual Account
        console.log('Creating NGN Virtual Account', ngnVirtualAccount.account_name);
        await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            providerId: ngnVirtualAccount.id,
            balance: 0,
            accountName: ngnVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
            accountNumber: ngnVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
            bankName: ngnVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
            currency: CurrencyEnum.NGN,
            metadata: {
              label: ngnVirtualAccount.label,
              type: ngnVirtualAccount.type || '',
              address: ngnVirtualAccount.bank_address || '',
              status: ngnVirtualAccount.status || ''
            },
            type: 'virtual_account'
          },
          session
        );

        // Save USD Virtual Account and its NGN Sub Account

        const ngnSubAccountForUsdDoc = await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            providerId: ngnSubAccountForUsd.id,
            balance: 0,
            accountName: ngnSubAccountForUsd.account_name || 'accName' + crypto.randomUUID(),
            accountNumber: ngnSubAccountForUsd.account_number || 'accNumber' + crypto.randomUUID(),
            bankName: ngnSubAccountForUsd.bank_name || 'bankName' + crypto.randomUUID(),
            currency: CurrencyEnum.NGN,
            metadata: {
              label: ngnSubAccountForUsd.label,
              type: ngnSubAccountForUsd.type || '',
              address: ngnSubAccountForUsd.bank_address || '',
              bankCode: ngnSubAccountForUsd.bank_code || ''
            },
            type: 'sub_account'
          },
          session
        );

        await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            providerId: usdVirtualAccount.id,
            balance: 0,
            subAccountId: ngnSubAccountForUsdDoc._id,
            accountName: usdVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
            accountNumber: usdVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
            bankName: usdVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
            currency: CurrencyEnum.USD,
            metadata: {
              label: usdVirtualAccount.label,
              type: usdVirtualAccount.type || '',
              address: usdVirtualAccount.bank_address || '',
              bankCode: usdVirtualAccount.bank_code || '',
              bankAddress: usdVirtualAccount.bank_address || '',
              routingNumber: usdVirtualAccount.routing_number || ''
            },
            type: 'virtual_account'
          },
          session
        );

        // Save Euro Virtual Account and its NGN Sub Account

        const ngnSubAccountForEuroDoc = await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            providerId: ngnSubAccountForEuro.id,
            balance: 0,
            accountName: ngnSubAccountForEuro.account_name || 'accName' + crypto.randomUUID(),
            accountNumber: ngnSubAccountForEuro.account_number || 'accNumber' + crypto.randomUUID(),
            bankName: ngnSubAccountForEuro.bank_name || 'bankName' + crypto.randomUUID(),
            currency: CurrencyEnum.NGN,
            metadata: {
              label: ngnSubAccountForEuro.label,
              type: ngnSubAccountForEuro.type || '',
              address: ngnSubAccountForEuro.bank_address || '',
              bankCode: ngnSubAccountForEuro.bank_code || ''
            },
            type: 'sub_account'
          },
          session
        );

        await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            providerId: euroVirtualAccount.id,
            balance: 0,
            subAccountId: ngnSubAccountForEuroDoc._id,
            accountName: euroVirtualAccount.account_name || 'accName' + crypto.randomUUID(),
            accountNumber: euroVirtualAccount.account_number || 'accNumber' + crypto.randomUUID(),
            bankName: euroVirtualAccount.bank_name || 'bankName' + crypto.randomUUID(),
            currency: CurrencyEnum.EUR,
            metadata: {
              label: euroVirtualAccount.label,
              type: euroVirtualAccount.type || '',
              address: euroVirtualAccount.bank_address || '',
              bankCode: euroVirtualAccount.bank_code || '',
              bankAddress: euroVirtualAccount.bank_address || '',
              routingNumber: euroVirtualAccount.routing_number || ''
            },
            type: 'virtual_account'
          },
          session
        );

        // Save GBP Virtual Account and its NGN Sub Account

        const ngnSubAccountForGbpDoc = await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            providerId: ngnSubAccountForGbp.id,
            balance: 0,
            accountName: ngnSubAccountForGbp.account_name || 'accName' + crypto.randomUUID(),
            accountNumber: ngnSubAccountForGbp.account_number || 'accNumber' + crypto.randomUUID(),
            bankName: ngnSubAccountForGbp.bank_name || 'bankName' + crypto.randomUUID(),
            currency: CurrencyEnum.NGN,
            metadata: {
              label: ngnSubAccountForGbp.label,
              type: ngnSubAccountForGbp.type || '',
              address: ngnSubAccountForGbp.bank_address || '',
              bankCode: ngnSubAccountForGbp.bank_code || ''
            },
            type: 'sub_account'
          },
          session
        );

        // Create GBP Virtual Account
        console.log('Creating GBP Virtual Account');
        await FinancialAccountRepo.createFinancialAccount(
          {
            workspaceId: new ObjectId(workspaceId),
            balance: 0,
            accountNumber: 'accNumber' + crypto.randomUUID(),
            subAccountId: ngnSubAccountForGbpDoc._id,
            currency: CurrencyEnum.GBP,
            metadata: {},
            type: 'virtual_account'
          },
          session
        );
      });
    } catch (error) {
      logger.error('Error during transaction:', error);
      throw error;
    } finally {
      await session.endSession();
    }
  } catch (error) {
    logger.error('Error creating virtual accounts:', error);
    throw error;
  }
};

export const createVirtualAccountForWorkspace = async (workspaceId: string, businessName: string, currency: CurrencyEnum) => {
  const session = await mongoose.startSession();

  try {
    const existingAccount = await FinancialAccountRepo.getFinancialAccountByWorkspaceIdAndCurrency(
      new Types.ObjectId(workspaceId),
      currency
    );
    if (existingAccount?.status === 'active' || existingAccount?.status === 'pending') {
      logger.warn(`Virtual account already exists for workspace ${workspaceId} with currency ${currency}`);
      return existingAccount;
    }

    if (currency === CurrencyEnum.NGN) {
      // Create NGN Virtual Account
      const existingAccountRaw = await Redis.get(createNgnAccountLabel(workspaceId));
      const existingAccountData = existingAccountRaw ? JSON.parse(existingAccountRaw) : null;
      let virtualAccount;

      if (existingAccountData && existingAccountData.status !== 'failed') {
        virtualAccount = existingAccountData;
      } else {
        const response = await graphAdapter.GraphRequests.createAccount({
          business_id: config.masterBusinessID,
          label: businessName,
          currency: currency,
          autosweep_enabled: true,
          whitelist_enabled: false
        });
        virtualAccount = response.data;
        await Redis.set(createNgnAccountLabel(workspaceId), virtualAccount, 604800);
      }
      logger.info(`Virtual account created for workspace ${workspaceId}: ${virtualAccount.id}`);

      await session.withTransaction(async () => {
        await FinancialAccountRepo.updateFinancialAccount(
          existingAccount?._id!,
          {
            providerId: virtualAccount.id,
            balance: 0,
            accountName: virtualAccount.account_name,
            accountNumber: virtualAccount.account_number,
            bankName: virtualAccount.bank_name,
            currency: currency,
            status: virtualAccount.status as 'active' | 'pending',
            metadata: {
              label: virtualAccount.label,
              type: virtualAccount.type,
              address: virtualAccount.bank_address,
              status: virtualAccount.status
            }
          },
          session
        );
      });

      logger.info(`NGN virtual account saved to database for workspace ${workspaceId}`);
    } else if (currency === CurrencyEnum.USD || currency === CurrencyEnum.EUR || currency === CurrencyEnum.GBP) {
      //Check if a subAccount for the currency already exists
      const existingSubAccount = await FinancialAccountRepo.getFinancialAccountById(existingAccount?.subAccountId!);
      if ((existingSubAccount && existingSubAccount?.status === 'active') || existingSubAccount?.status === 'pending') {
        const newAccountRaw = await Redis.get(
          currency === CurrencyEnum.USD
            ? createUsdAccountLabel(workspaceId)
            : currency === CurrencyEnum.EUR
              ? createEurAccountLabel(workspaceId)
              : createGbpAccountLabel(workspaceId)
        );
        const existingNewAccountData = newAccountRaw ? JSON.parse(newAccountRaw) : null;
        let newAccount;

        if (existingNewAccountData && existingNewAccountData.status !== 'failed') {
          newAccount = existingNewAccountData;
        } else {
          const response = await graphAdapter.GraphRequests.createAccount({
            business_id: config.masterBusinessID,
            label: `${businessName} - ${currency} Virtual Account`,
            currency: currency,
            autosweep_enabled: true,
            whitelist_enabled: false
          });
          newAccount = response.data;
          await Redis.set(
            currency === CurrencyEnum.USD
              ? createUsdAccountLabel(workspaceId)
              : currency === CurrencyEnum.EUR
                ? createEurAccountLabel(workspaceId)
                : createGbpAccountLabel(workspaceId),
            newAccount,
            604800
          );
          logger.info(`Virtual account for ${currency} created for workspace ${workspaceId}: ${newAccount.id}`);
        }
        const savedAccount = await session.withTransaction(async () => {
          return await FinancialAccountRepo.updateFinancialAccount(
            existingAccount?._id!,
            {
              providerId: newAccount.id,
              balance: 0,
              accountName: newAccount.account_name,
              accountNumber: newAccount.account_number,
              bankName: newAccount.bank_name,
              currency: currency,
              status: newAccount.status as 'active' | 'pending',
              metadata: {
                label: newAccount.label,
                type: newAccount.type,
                address: newAccount.bank_address,
                bankCode: newAccount.bank_code,
                bankAddress: newAccount.bank_address,
                routingNumber: newAccount.routing_number
              }
            },
            session
          );
        });

        logger.info(`Virtual account saved to database for workspace ${workspaceId} with currency ${currency}`);
        return savedAccount;
      } else {
        //Create Sub NGN Account
        const subAccountRaw = await Redis.get(
          existingAccount?.currency === CurrencyEnum.EUR
            ? createEurSubAccountLabel(workspaceId)
            : existingAccount?.currency === CurrencyEnum.GBP
              ? createGbpSubAccountLabel(workspaceId)
              : createUsdSubAccountLabel(workspaceId)
        );
        const existingSubAccountData = subAccountRaw ? JSON.parse(subAccountRaw) : null;
        let ngnSubAccount;

        if (existingSubAccountData && existingSubAccountData.status !== 'failed') {
          ngnSubAccount = existingSubAccountData;
        } else {
          const response = await graphAdapter.GraphRequests.createAccount({
            business_id: config.masterBusinessID,
            label:
              existingAccount?.currency === CurrencyEnum.USD
                ? createUsdSubAccountLabel(workspaceId)
                : existingAccount?.currency === CurrencyEnum.EUR
                  ? createEurSubAccountLabel(workspaceId)
                  : createGbpSubAccountLabel(workspaceId),
            currency: CurrencyEnum.NGN,
            autosweep_enabled: true,
            whitelist_enabled: false
          });
          ngnSubAccount = response.data;
          await Redis.set(
            existingAccount?.currency === CurrencyEnum.USD
              ? createUsdSubAccountLabel(workspaceId)
              : existingAccount?.currency === CurrencyEnum.EUR
                ? createEurSubAccountLabel(workspaceId)
                : createGbpSubAccountLabel(workspaceId),
            ngnSubAccount,
            604800
          );
          logger.info(`NGN Sub account created for workspace ${workspaceId}: ${ngnSubAccount.id}`);
        }
        const virtualAccountRaw = await Redis.get(
          currency === CurrencyEnum.USD
            ? createUsdAccountLabel(workspaceId)
            : currency === CurrencyEnum.EUR
              ? createEurAccountLabel(workspaceId)
              : createGbpAccountLabel(workspaceId)
        );
        const existingVirtualAccountData = virtualAccountRaw ? JSON.parse(virtualAccountRaw) : null;
        let virtualAccount;

        if (existingVirtualAccountData && existingVirtualAccountData.status !== 'failed') {
          virtualAccount = existingVirtualAccountData;
        } else {
          const response = await graphAdapter.GraphRequests.createAccount({
            business_id: config.masterBusinessID,
            label:
              currency === CurrencyEnum.USD
                ? createUsdAccountLabel(workspaceId)
                : currency === CurrencyEnum.EUR
                  ? createEurAccountLabel(workspaceId)
                  : createGbpAccountLabel(workspaceId),
            currency: currency,
            autosweep_enabled: true,
            whitelist_enabled: false
          });
          virtualAccount = response.data;
          await Redis.set(
            currency === CurrencyEnum.USD
              ? createUsdAccountLabel(workspaceId)
              : currency === CurrencyEnum.EUR
                ? createEurAccountLabel(workspaceId)
                : createGbpAccountLabel(workspaceId),
            virtualAccount,
            604800
          );
          logger.info(`Virtual account for ${currency} created for workspace ${workspaceId}: ${virtualAccount.id}`);
        }

        await session.withTransaction(async () => {
          const ngnSubAccountDoc = await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new Types.ObjectId(workspaceId),
              providerId: ngnSubAccount.id,
              balance: 0,
              accountName: ngnSubAccount.account_name,
              accountNumber: ngnSubAccount.account_number,
              bankName: ngnSubAccount.bank_name,
              currency: CurrencyEnum.NGN,
              metadata: {
                label: ngnSubAccount.label,
                type: ngnSubAccount.type,
                address: ngnSubAccount.bank_address,
                bankCode: ngnSubAccount.bank_code
              },
              type: 'sub_account'
            },
            session
          );

          await FinancialAccountRepo.createFinancialAccount(
            {
              workspaceId: new ObjectId(workspaceId),
              providerId: virtualAccount.id,
              balance: 0,
              subAccountId: ngnSubAccountDoc._id,
              accountName: virtualAccount.account_name,
              accountNumber: virtualAccount.account_number,
              bankName: virtualAccount.bank_name,
              currency,
              metadata: {
                label: virtualAccount.label,
                type: virtualAccount.type,
                address: virtualAccount.bank_address,
                bankCode: virtualAccount.bank_code,
                bankAddress: virtualAccount.bank_address,
                routingNumber: virtualAccount.routing_number
              },
              type: 'virtual_account'
            },
            session
          );
        });
        logger.info(`Virtual account created for workspace ${workspaceId}: ${virtualAccount.id}`);
      }
    } else {
      throw new Error(`Unsupported currency: ${currency}`);
    }

    logger.info(`Successfully created virtual account for workspace ${workspaceId} with currency ${currency}`);
  } catch (error) {
    logger.error(`Error creating virtual account for workspace ${workspaceId} with currency ${currency}:`, error);
    throw error;
  } finally {
    await session.endSession();
  }
};
