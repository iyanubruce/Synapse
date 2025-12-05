import { BadRequestError } from '../../errors';
import { BrailsAdapter } from './BrailsAdapter';
import { GraphAdapter } from './GraphAdapter';
import { HifiBridgeAdapter } from './HifiBridgeAdapter';
import { IProviderAdapter } from './IProviderAdapter';

export const getProviderAdapter = (provider: string): IProviderAdapter => {
  switch (provider) {
    case 'hifi-bridge':
      return new HifiBridgeAdapter();
    case 'graph':
      return new GraphAdapter();
    case 'brails':
      return new BrailsAdapter();
    default:
      throw new BadRequestError('Invalid provider');
  }
};
