import { AxiosRequestConfig, AxiosResponse } from 'axios';
import * as Sentry from '@sentry/node';
import logger from '../../../utils/logger';

import config from '../../../config/env';
import httpClient from '../../../helpers/client';
import { ProviderServerError } from '../../../errors';
import https from 'https';
export default class hifiBridgeBase {
  private client = new httpClient({
    baseUrl: config.application.isProd
      ? config.integrations.hifiBridge.baseUrl
      : config.integrations.hifiBridge.baseUrlSandbox.trim(),
    timeout: 60000,
    // In your httpClient creation
    httpsAgent: new https.Agent({ family: 4 })
  });

  public async makeRequest(requestData: AxiosRequestConfig): Promise<AxiosResponse<any>> {
    try {
      requestData.headers = requestData.headers || {};

      requestData.headers.Authorization = `Bearer ${config.application.isProd ? config.integrations.hifiBridge.secretKey : config.integrations.hifiBridge.sandboxSecretKey}`;
      console.log('is prod', config.application.isProd);
      console.log('REQUEST DATA HEADERS', requestData.headers);
      logger.info(`HIFI-BRIDGE ${requestData.method} REQUEST: ${requestData.url} ${JSON.stringify(requestData.data)}`);

      console.log('REQUEST_DATA', requestData);

      const response = await this.client.instance({
        method: requestData.method,
        url: requestData.url,
        ...(requestData.data && { data: requestData.data }),
        headers: requestData.headers
      });

      if (!response.data) {
        logger.error(`HIFI-BRIDGE RESPONSE ERROR: ${JSON.stringify(response)}`);
        Sentry.captureException(`HIFI-BRIDGE RESPONSE ERROR: ${JSON.stringify(response)}`);
        throw new Error('No response returned');
      }

      return response;
    } catch (error: any) {
      logger.error(`HIFI-BRIDGE REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      Sentry.captureException(`HIFI-BRIDGE REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      throw new ProviderServerError(
        `Error making request to HIFI-BRIDGE API,
      ${error.response ? JSON.stringify(error.response.data) : JSON.stringify(error)}`
      );
    }
  }
}
