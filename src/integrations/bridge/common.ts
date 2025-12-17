import { AxiosRequestConfig, AxiosResponse } from 'axios';
import * as Sentry from '@sentry/node';
import logger from '../../utils/logger';
import { randomUUID } from 'crypto';

import config from '../../config/env';
import httpClient from '../../helpers/client';

export default class BridgeBase {
  private client = new httpClient({
    baseUrl: config.integrations.bridge.baseUrl,
    timeout: 60000
  });

  public async makeRequest(requestData: AxiosRequestConfig): Promise<AxiosResponse<any>> {
    try {
      requestData.headers = requestData.headers || {};

      requestData.headers.Authorization = `Api-Key: ${config.integrations.bridge.secretKey}`;

      if (requestData.method === 'POST') {
        requestData.headers['Idempotency-Key'] = randomUUID();
      }

      logger.info(`BRIDGE ${requestData.method} REQUEST: ${requestData.url} ${JSON.stringify(requestData.data)}`);

      const response = await this.client.instance({
        method: requestData.method,
        url: requestData.url,
        ...(requestData.data && { data: requestData.data }),
        headers: requestData.headers
      });

      if (!response.data) {
        logger.error(`BRIDGE RESPONSE ERROR: ${JSON.stringify(response)}`);
        Sentry.captureException(`BRIDGE RESPONSE ERROR: ${JSON.stringify(response)}`);
        throw new Error('No response returned');
      }

      return response;
    } catch (error: any) {
      logger.error(`BRIDGE REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      Sentry.captureException(`BRIDGE REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      throw error;
    }
  }
}
