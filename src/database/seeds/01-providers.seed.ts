import Provider from '../models/provider';

export const seedProviders = async () => {
  const providers = [
    {
      _id: 'modulr',
      name: 'Modulr',
      logoUrl: 'https://example.com/modulr.png',
      regions: ['UK', 'EU'],
      currencies: ['GBP', 'EUR'],
      features: ['virtual_accounts', 'iban'],
      fees: { accountCreation: 0.0 },
      onboardingType: 'embedded',
      isActive: true
    },
    {
      _id: 'clearbank',
      name: 'ClearBank',
      logoUrl: 'https://example.com/clearbank.png',
      regions: ['UK'],
      currencies: ['GBP'],
      features: ['business_accounts', 'payments'],
      fees: { accountCreation: 0.0 },
      onboardingType: 'embedded',
      isActive: true
    }
    // Add others: solaris, railsbank...
  ];

  for (const p of providers) {
    await Provider.findByIdAndUpdate(p._id, p, { upsert: true, new: true });
  }
  console.log('✅ Seeded providers');
};
