import { AxiosRequestConfig, AxiosResponse } from 'axios';
import * as Sentry from '@sentry/node';
import logger from '../../../utils/logger';

import config from '../../../config/env';
import httpClient from '../../../helpers/client';
import { ProviderServerError } from '../../../errors';
export default class GraphBase {
  private client = new httpClient({
    baseUrl: config.integrations.graph.baseUrl,
    timeout: 60000
  });

  public async makeRequest(requestData: AxiosRequestConfig): Promise<AxiosResponse<any>> {
    try {
      requestData.headers = requestData.headers || {};

      requestData.headers.Authorization = `Bearer ${config.application.isProd ? config.integrations.graph.secretKey : config.integrations.graph.sandboxSecretKey}`;
      // requestData.headers.Environment = 'test';
      console.log('is prod', config.application.isProd);
      console.log('REQUEST DATA HEADERS', requestData.headers);
      logger.info(`GRAPH ${requestData.method} REQUEST: ${requestData.url} ${JSON.stringify(requestData.data)}`);
      console.log(requestData);
      const response = await this.client.instance({
        method: requestData.method,
        url: requestData.url,
        ...(requestData.data && { data: requestData.data }),
        headers: requestData.headers
      });
      if (!response.data) {
        logger.error(`GRAPH RESPONSE ERROR: ${JSON.stringify(response)}`);
        Sentry.captureException(`GRAPH RESPONSE ERROR: ${JSON.stringify(response)}`);
        throw new Error('No response returned');
      }

      return response;
    } catch (error: any) {
      logger.error(`GRAPH REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      Sentry.captureException(`GRAPH REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      throw new ProviderServerError(
        `Error making request to Graph API,
      ${error.response ? JSON.stringify(error.response.data) : error}`
      );
    }
  }
}
