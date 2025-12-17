import { UnassignedFunctionRoutingError } from '../../errors';
import { Request, Response, NextFunction } from 'express';

export const assignVirtualAccountProvider = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const routing = res.locals.routing;

    console.log('Routing:', routing);
    if (!routing['virtual_accounts']) {
      throw new UnassignedFunctionRoutingError('Function routing for virtual_accounts not found');
    }
    const provider = routing['virtual_accounts'];
    res.locals.provider = provider;
    next();
  };
};

export const assignCryptoWalletProvider = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const routing = res.locals.routing;

    console.log('Routing: crypto_wallets', routing);
    if (!routing['crypto_wallets']) {
      throw new UnassignedFunctionRoutingError('Function routing for crypto_wallets not found');
    }
    const provider = routing['crypto_wallets'];
    res.locals.provider = provider;
    next();
  };
};
