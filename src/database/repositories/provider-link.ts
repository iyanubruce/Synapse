import ProviderLink, { ProviderLinkAttributes } from '../models/provider-link';
import { ProviderLinkCreationInterface } from '../../interfaces/provider-link';
import { ClientSession } from 'mongoose';

export const createProviderLink = async (
  data: ProviderLinkCreationInterface,
  session?: ClientSession
): Promise<ProviderLinkAttributes> => {
  const newLink = new ProviderLink(data);
  return session ? await newLink.save({ session }) : await newLink.save();
};

export const getAllProviderLinks = async (data: Partial<ProviderLinkCreationInterface>): Promise<ProviderLinkAttributes[]> => {
  return await ProviderLink.find(data);
};

export const removeProviderLink = async (data: Partial<ProviderLinkCreationInterface>, session: ClientSession): Promise<void> => {
  await ProviderLink.deleteMany(data).session(session);
};
