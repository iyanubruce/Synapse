import { AxiosRequestConfig, AxiosResponse } from 'axios';
import * as Sentry from '@sentry/node';
import logger from '../../../utils/logger';

import config from '../../../config/env';
import httpClient from '../../../helpers/client';
import { ProviderServerError } from '../../../errors';

export default class BrailBase {
  private client = new httpClient({
    baseUrl: config.application.isProd ? config.integrations.brails.baseUrl : config.integrations.brails.sandboxBaseUrl,
    timeout: 60000
  });

  public async makeRequest(requestData: AxiosRequestConfig): Promise<AxiosResponse<any>> {
    try {
      requestData.headers = requestData.headers || {};
      console.log(
        'BRAIL SECRET KEY',
        config.application.isProd ? config.integrations.brails.secretKey : config.integrations.brails.sandboxSecretKey
      );
      requestData.headers.Authorization = `Bearer ${config.application.isProd ? config.integrations.brails.secretKey : config.integrations.brails.sandboxSecretKey}`;
      console.log('REQUEST DATA HEADERS', requestData.headers);
      logger.info(`BRAIL ${requestData.method} REQUEST: ${requestData.url} ${JSON.stringify(requestData.data)}`);
      console.log(requestData);

      const response = await this.client.instance({
        method: requestData.method,
        url: requestData.url,
        ...(requestData.data && { data: requestData.data }),
        headers: requestData.headers
      });

      if (!response.data) {
        logger.error(`BRAIL RESPONSE ERROR: ${JSON.stringify(response)}`);
        Sentry.captureException(`BRAIL RESPONSE ERROR: ${JSON.stringify(response)}`);
        throw new Error('No response returned');
      }

      return response;
    } catch (error: any) {
      logger.error(`BRAIL REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      Sentry.captureException(`BRAIL REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
      throw new ProviderServerError(
        `Error making request to Brails API,
      ${error.response ? JSON.stringify(error.response.data) : error}`
      );
    }
  }
}

// import { AxiosRequestConfig, AxiosResponse } from 'axios';
// import * as Sentry from '@sentry/node';
// import logger from '../../utils/logger';
// import httpClient from '../../helpers/client';
// import { BrailCredentials } from '../../interfaces/brails';

// export default class BrailBase {
//   private client: InstanceType<typeof httpClient>;
//   private readonly credentials: BrailCredentials;

//   constructor(credentials: BrailCredentials) {
//     this.credentials = credentials;
//     this.client = new httpClient({
//       baseUrl: credentials.baseUrl,
//       timeout: 60000
//     });
//   }

//   public async makeRequest(requestData: AxiosRequestConfig): Promise<AxiosResponse<any>> {
//     try {
//       requestData.headers = requestData.headers || {};

//       requestData.headers.Authorization = `Bearer ${this.credentials.secretKey}`;

//       logger.info(`BRAIL ${requestData.method} REQUEST: ${requestData.url} ${JSON.stringify(requestData.data)}`);

//       const response = await this.client.instance({
//         method: requestData.method,
//         url: requestData.url,
//         ...(requestData.data && { data: requestData.data }),
//         headers: requestData.headers
//       });

//       if (!response.data) {
//         logger.error(`BRAIL RESPONSE ERROR: ${JSON.stringify(response)}`);
//         Sentry.captureException(`BRAIL RESPONSE ERROR: ${JSON.stringify(response)}`);
//         throw new Error('No response returned');
//       }

//       return response;
//     } catch (error: any) {
//       logger.error(`BRAIL REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
//       Sentry.captureException(`BRAIL REQUEST ERROR ==> ${error.response ? JSON.stringify(error.response.data) : error}`);
//       throw error;
//     }
//   }
// }
