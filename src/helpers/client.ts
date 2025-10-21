import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import https from 'https';

import logger from '../utils/logger';
import ServiceUnavailableError from '../errors/serviceUnavailableError';

export interface ClientProps {
  baseUrl: string;
  timeout?: number;
  headers?: any;
  httpsAgent?: https.Agent;
}
// complianceRouter.post('/compliance-update', validate(updateKybSchema), complianceRequestHandler.updateDetails);

export default class Client {
  public instance: AxiosInstance;

  public constructor({ baseUrl, timeout, ...rest }: ClientProps) {
    this.instance = axios.create({
      baseURL: baseUrl,
      timeout: timeout || 5000,
      headers: {
        'Content-Type': 'application/json'
      },
      ...rest
    });

    this.instance.interceptors.response.use(
      (response: AxiosResponse<any>): AxiosResponse<any> => {
        logger.info(`Response: ${response.config.method} ${(response.config.url, response.status)}`);
        return response;
      },
      (error: any): any => {
        if (!error.response) {
          logger.error('Response: Network Error');
        } else {
          logger.error(`Response Error --> ${JSON.stringify(error.response.data)}`);
        }

        if (error.code === 'ECONNABORTED') {
          logger.error(`Response: ECONNABORTED, timed out. ---> ${error}`);
          throw new ServiceUnavailableError('Service currently unavailable.');
        }

        return Promise.reject(error);
      }
    );
  }

  public get = (path: string, config: AxiosRequestConfig = {}): Promise<AxiosResponse<any>> => {
    return this.instance.get(path, config);
  };

  public post = (
    path: string,
    data: { [key: string]: any } | string,
    config: AxiosRequestConfig = {}
  ): Promise<AxiosResponse<any>> => {
    return this.instance.post(path, data, config);
  };

  public put = (path: string, data: { [key: string]: any }, config: AxiosRequestConfig = {}): Promise<AxiosResponse<any>> => {
    return this.instance.put(path, data, config);
  };

  public patch = (path: string, data: { [key: string]: any }, config: AxiosRequestConfig = {}): Promise<AxiosResponse<any>> => {
    return this.instance.patch(path, data, config);
  };

  public delete = (path: string, config: AxiosRequestConfig = {}): Promise<AxiosResponse<any>> => {
    return this.instance.delete(path, config);
  };
}
