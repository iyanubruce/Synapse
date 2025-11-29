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
        'virtual_accounts',
        'crypto_transfers',
        'batch_transfers',
        'wallet_bridges',
        'swaps',
        'offramps',
        'settlement_rules',
        'transfer_approvals',
        'kyc_kyb',
        'tos_links',
        'external_wallets',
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
        'bank_accounts',
        'cards',
        'wallets',
        'payouts',
        'deposits',
        'transactions',
        'conversions',
        'address_generation',
        'whitelist_management',
        'bank_resolution',
        'payout_destinations'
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
        'virtual_cards',
        'virtual_accounts',
        'payouts',
        'collections',
        'swaps',
        'beneficiary_management',
        'transactions',
        'exchange_rates',
        'card_user_management'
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
