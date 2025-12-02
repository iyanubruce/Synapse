import Provider from '../models/provider';

export const seedProviders = async () => {
  const providers = [
    {
      _id: 'hifi_bridge',
      name: 'HiFi Bridge',
      logoUrl: 'https://www.hifi.com/_next/static/media/Hifi-Icon-Yellow.91666eb6.svg',
      regions: ['US', 'EU', 'UK', 'AFRICA', 'SOUTH_AMERICA', 'GLOBAL'],
      currencies: ['USD', 'BRL', 'MXN', 'UGX', 'NGN', 'KES', 'TZS', 'MWK', 'XAF', 'BWP', 'ZAR', 'CNY', 'HKD'],
      chains: ['ETHEREUM', 'POLYGON', 'SOLANA', 'BASE'],
      features: [
        'user_management',
        'bank_accounts',
        'virtual_accounts',
        'crypto_wallets',
        'external_wallets',
        'crypto_transfers',
        'batch_transfers',
        'crypto_bridges',
        'offramps',
        'swaps',
        'settlement_rules',
        'transfer_approvals',
        'kyc_kyb',
        'document_management',
        'beneficial_owners',
        'tos_links',
        'wallet_deposits'
      ],
      accountTypes: ['individual', 'business'],
      documentTypes: [
        'PASSPORT',
        'ID_CARD',
        'DRIVERS',
        'PROOF_OF_ADDRESS',
        'INCORPORATION_CERT',
        'TAX_DOCUMENTS',
        'SHAREHOLDER_REGISTRY'
      ],
      kycRails: ['USD', 'SOUTH_AMERICA_STANDARD', 'AFRICA_GENERAL', 'AFRICA_NIGERIA', 'GLOBAL_NETWORK'],
      fees: { transactionFee: 'variable', accountCreation: 0.0 },
      onboardingType: 'embedded',
      isActive: true,
      strength: 'Crypto-native, multi-region compliance, settlement automation'
    },
    {
      _id: 'graph',
      name: 'Graph',
      logoUrl: 'https://dashboard.graph.finance/images/graph-logo-full.svg',
      regions: ['AFRICA', 'UK'],
      currencies: ['USD', 'NGN', 'GBP', 'EUR'],
      features: [
        'user_management',
        'bank_accounts',
        'cards',
        'wallet_accounts',
        'payouts',
        'deposits',
        'currency_conversions',
        'kyc_kyb',
        'document_management',
        'beneficial_owners',
        'whitelist_management',
        'bank_resolution',
        'payout_destinations',
        'deposit_addresses',
        'transactions',
        'exchange_rates'
      ],
      accountTypes: ['individual', 'business'],
      documentTypes: ['PASSPORT', 'DRIVERS_LICENSE', 'NIN', 'VOTERS_CARD', 'UTILITY_BILL', 'BANK_STATEMENT', 'RESIDENCE_PERMIT'],
      fees: { accountCreation: 0.0, transactionFee: 'variable' },
      onboardingType: 'embedded',
      isActive: true,
      strength: 'Africa-focused, simple integration, strong local banking partnerships'
    },
    {
      _id: 'brail',
      name: 'Brail',
      logoUrl: 'https://brails.com/svgs/logo.svg',
      regions: ['AFRICA', 'GLOBAL'],
      currencies: ['USD', 'NGN', 'BRL', 'MXN', 'HKD', 'CNY'],
      features: [
        'user_management',
        'virtual_accounts',
        'cards',
        'card_user_management',
        'payouts',
        'swaps',
        'collections',
        'beneficiary_management',
        'kyc_kyb',
        'transactions',
        'exchange_rates'
      ],
      accountTypes: ['individual', 'business'],
      documentTypes: ['PASSPORT', 'NATIONAL_ID', 'DRIVERS_LICENSE', 'UTILITY_BILL', 'BANK_STATEMENT'],
      fees: { cardCreation: 'variable', transactionFee: 'variable', accountCreation: 0.0 },
      onboardingType: 'embedded',
      isActive: true,
      strength: 'Card-first, collection infrastructure, multi-currency payouts'
    }
  ];

  for (const p of providers) {
    await Provider.findByIdAndUpdate(p._id, p, { upsert: true, new: true });
  }
  console.log('✅ Seeded providers');
};
