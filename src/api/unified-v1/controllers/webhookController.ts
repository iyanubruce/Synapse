import { Request, Response } from 'express';
import { handleGraphWebhookEvent } from '../../../helpers/webhooks/graph';
import { handleBrailWebhookEvent } from '../../../helpers/webhooks/brail';
import { handleHifiBridgeWebhookEvent } from '../../../helpers/webhooks/hifi-bridge';
import { getWorkspaceById } from '../../../database/repositories/workspace';
import * as WebhookRepository from '../../../database/repositories/integrations/webhook-event';
import { IntegrationProvider } from '../../../constants/integrations';
import { IntegrationWebhookEventStatus, IntegrationWebhookEventCategory } from '../../../constants/integrations';
import config from '../../../config/env';
import jwt from 'jsonwebtoken';

export const handleGraphWebhook = async (req: Request, res: Response) => {
  try {
    console.log('Received Graph webhook:', req.body);
    const eventData = req.body;

    if (!eventData.event_type || !eventData.entity || !eventData.data) {
      console.warn('Invalid Graph webhook payload:', eventData);
      return res.status(400).send('Bad Request');
    }

    const { workspace: workspaceId, ...rest } = await handleGraphWebhookEvent(eventData);
    const workspace = await getWorkspaceById(workspaceId);
    if (!workspace) {
      console.warn(`Workspace with ID ${workspaceId} not found. Skipping webhook forwarding.`);
      return res.status(200).send('OK');
    }
    if (!workspace?.webhookUrl) {
      console.warn(`No webhook URL configured for workspace ID ${workspaceId}. Skipping forwarding.`);
    }

    rest.provider = IntegrationProvider.Graph;
    console.log('Graph webhook - forwarding data:', rest);
    const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
      workspaceId: workspace._id,
      provider: IntegrationProvider.Graph,
      eventId: eventData.event_id || `graph_${Date.now()}`,
      eventType: eventData.event_type,
      webhookUrl: workspace.webhookUrl,
      payload: eventData,
      status: IntegrationWebhookEventStatus.Pending,
      environment: 'production',
      receivedAt: new Date()
    });

    if (workspace?.webhookUrl) {
      try {
        const response = await fetch(workspace.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(rest)
        });

        const responseText = await response.text();

        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          status: response.ok ? IntegrationWebhookEventStatus.Processed : IntegrationWebhookEventStatus.Failed,
          responseStatus: response.status,
          responseBody: responseText,
          responseSentAt: new Date(),
          processedAt: response.ok ? new Date() : undefined,
          failedAt: response.ok ? undefined : new Date()
        });
      } catch (error) {
        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          status: IntegrationWebhookEventStatus.Failed,
          lastProcessingError: error instanceof Error ? error.message : String(error),
          failedAt: new Date()
        });
      }
    }
    return res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling Graph webhook:', error);
    return res.status(500).send('Internal Server Error');
  }
};

export const handleBrailWebhook = async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;

  // Step 1: Check for Authorization header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.error('Missing or invalid Authorization header');
    return res.status(401).send('Authorization header is missing');
  }

  const token = authHeader.split(' ')[1];

  try {
    console.log(
      'secret key:',
      config.application.isProd ? config.integrations.brails.webhookSecret : config.integrations.brails.sandboxWebhookSecret
    );
    // Step 2: Verify JWT signature
    const decoded = jwt.verify(
      token,
      config.application.isProd ? config.integrations.brails.webhookSecret : config.integrations.brails.sandboxWebhookSecret,
      { algorithms: ['RS256'] }
    );

    res.status(200).send('');

    const eventData = decoded as any;

    if (!eventData.event || !eventData.data) {
      console.warn('Invalid Brail webhook payload:', eventData);
      return res.status(400).send('Bad Request');
    }

    const { workspace: workspaceId, ...rest } = await handleBrailWebhookEvent(eventData);
    const workspace = await getWorkspaceById(workspaceId);
    if (!workspace) {
      console.warn(`Workspace with ID ${workspaceId} not found. Skipping webhook forwarding.`);
      return res.status(200).send('OK');
    }
    if (!workspace?.webhookUrl) {
      console.warn(`No webhook URL configured for workspace ID ${workspaceId}. Skipping forwarding.`);
    }
    rest.provider = IntegrationProvider.Brails;

    const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
      workspaceId: workspace._id,
      provider: IntegrationProvider.Brails,
      eventId: eventData.event_id || `brail_${Date.now()}`,
      eventType: eventData.event,
      webhookUrl: workspace.webhookUrl,
      payload: eventData,
      status: IntegrationWebhookEventStatus.Pending,
      environment: 'production',
      receivedAt: new Date()
    });

    if (workspace?.webhookUrl) {
      try {
        const response = await fetch(workspace.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(rest)
        });

        const responseText = await response.text();

        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          status: response.ok ? IntegrationWebhookEventStatus.Processed : IntegrationWebhookEventStatus.Failed,
          responseStatus: response.status,
          responseBody: responseText,
          responseSentAt: new Date(),
          processedAt: response.ok ? new Date() : undefined,
          failedAt: response.ok ? undefined : new Date()
        });
      } catch (error) {
        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          status: IntegrationWebhookEventStatus.Failed,
          lastProcessingError: error instanceof Error ? error.message : String(error),
          failedAt: new Date()
        });
      }
    }

    return res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling Brail webhook:', error);
    return res.status(500).send('Internal Server Error');
  }
};

export const handleHifiBridgeWebhook = async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;

  // Step 1: Check for Authorization header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.error('Missing or invalid Authorization header');
    return res.status(401).send('Authorization header is missing');
  }

  const token = authHeader.split(' ')[1];

  try {
    console.log(
      'secret key:',
      config.application.isProd
        ? config.integrations.hifiBridge.webhookSecret
        : config.integrations.hifiBridge.sandboxWebhookSecret
    );
    // Step 2: Verify JWT signature
    const decoded = jwt.verify(
      token,
      config.application.isProd
        ? config.integrations.hifiBridge.webhookSecret
        : config.integrations.hifiBridge.sandboxWebhookSecret,
      { algorithms: ['RS256'] }
    );

    res.status(200).send('');

    const eventData = decoded as any;

    if (!eventData.eventCategory || !eventData.eventType || !eventData.eventAction || !eventData.data) {
      return res.status(400).send('Bad Request');
    }

    const { workspace: workspaceId, ...rest } = await handleHifiBridgeWebhookEvent(eventData);
    const workspace = await getWorkspaceById(workspaceId);
    if (!workspace) {
      console.warn(`Workspace with ID ${workspaceId} not found. Skipping webhook forwarding.`);
      return res.status(200).send('OK');
    }
    if (!workspace?.webhookUrl) {
      console.warn(`No webhook URL configured for workspace ID ${workspaceId}. Skipping forwarding.`);
    }

    rest.provider = IntegrationProvider.HifiBridge;
    const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
      workspaceId: workspace._id,
      provider: IntegrationProvider.HifiBridge,
      eventId: eventData.event_id || `hifi_bridge_${Date.now()}`,
      eventType: eventData.eventType,
      webhookUrl: workspace.webhookUrl,
      payload: eventData,
      status: IntegrationWebhookEventStatus.Pending,
      environment: 'sandbox',
      receivedAt: new Date()
    });
    console.log('Forwarding Hifi Bridge webhook to workspace URL:', workspace.webhookUrl, rest, decoded);

    if (workspace?.webhookUrl) {
      try {
        const response = await fetch(workspace.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(rest)
        });

        const responseText = await response.text();

        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          status: response.ok ? IntegrationWebhookEventStatus.Processed : IntegrationWebhookEventStatus.Failed,
          responseStatus: response.status,
          responseBody: responseText,
          responseSentAt: new Date(),
          processedAt: response.ok ? new Date() : undefined,
          failedAt: response.ok ? undefined : new Date()
        });
      } catch (error) {
        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          status: IntegrationWebhookEventStatus.Failed,
          lastProcessingError: error instanceof Error ? error.message : String(error),
          failedAt: new Date()
        });
      }
    }

    return;
  } catch (error) {
    console.error('Error handling Hifi Bridge webhook:', error);
    return res.status(500).send('Internal Server Error');
  }
};
