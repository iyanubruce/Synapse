import { AxiosRequestConfig, AxiosResponse } from 'axios';
import * as Sentry from '@sentry/node';
import logger from '../../utils/logger';
import config from '../../config/env';
import httpClient from '../../helpers/client';
import { BadRequestError, ServiceUnavailableError } from '../../errors';
import { NotificationConsumerType, publishMessage, QUEUES } from '../../utils/amqp-client';

export default class YouverifyBaseService {
  private client = new httpClient({
    baseUrl: config.integrations.youverify.baseUrl,
    timeout: 60000
  });

  public async makeRequest(requestData: AxiosRequestConfig): Promise<AxiosResponse<any>> {
    try {
      requestData.headers = requestData.headers || {};

      requestData.headers['token'] = config.integrations.youverify.token;
      requestData.headers['Content-Type'] = 'application/json';

      logger.info(`Youverify ${requestData.method} REQUEST: ${requestData.url} ${JSON.stringify(requestData.data)}`);

      const response = await this.client.instance({
        method: requestData.method,
        url: requestData.url,
        ...(requestData.data && { data: requestData.data }),
        headers: requestData.headers
      });

      if (!response.data) {
        logger.error(`Youverify RESPONSE ERROR: ${JSON.stringify(response)}`);
        Sentry.captureException(`Youverify RESPONSE ERROR: ${JSON.stringify(response)}`);
        throw new Error('No response returned');
      }

      return response;
    } catch (error: any) {
      const statusCode = error?.response?.status || 'N/A';
      const responseData = error?.response?.data;
      const responseMessage =
        (typeof responseData === 'object' && responseData?.message) ||
        (typeof responseData === 'string' && responseData.startsWith('<') ? '[HTML Error Body]' : responseData) ||
        error.message ||
        'Unknown error';

      const unfilteredError = {
        message: error?.message,
        name: error?.name,
        code: error?.code,
        status: error?.status || statusCode,
        stack: error?.stack?.split('\n').slice(0, 3).join('\n'),
        config: {
          method: error?.config?.method,
          url: error?.config?.url,
          baseURL: error?.config?.baseURL,
          data: error?.config?.data,
          headers: '[REDACTED]'
        }
      };

      logger.error(`Youverify REQUEST ERROR ==> ${responseMessage} (${statusCode})`);
      Sentry.captureException(error);

      //   await publishMessage(QUEUES.Notification, {
      //     type: NotificationConsumerType.Slack,
      //     text: `🚨 *Youverify ERROR*
      //   • URL: \`${error?.config?.url || 'N/A'}\`
      //   • Status Code: \`${statusCode}\`
      //   • Message: \`${responseMessage}\`
      //   • Unfiltered: \`\`\`${JSON.stringify(unfilteredError, null, 2)}\`\`\``,
      //     channel: config.slack.notification_channels.failed_kyc_verifications
      //   });

      if (responseMessage === 'Invalid account.') {
        throw new BadRequestError(responseMessage);
      }

      throw new ServiceUnavailableError('Service currently unavailable');
    }
  }
}
