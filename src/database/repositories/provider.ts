import Provider, { ProviderAttributes } from '../models/provider';

export const createProvider = async (data: ProviderAttributes) => {
  const provider = new Provider(data);
  await provider.save();
  return provider;
};

export const getProviderById = async (id: string) => {
  return Provider.findById(id);
};

export const getAllProviders = async () => {
  return Provider.find();
};

export const updateProvider = async (id: string, data: Partial<ProviderAttributes>) => {
  return Provider.findByIdAndUpdate(id, data, { new: true });
};

export const deleteProvider = async (id: string) => {
  return Provider.findByIdAndDelete(id);
};
