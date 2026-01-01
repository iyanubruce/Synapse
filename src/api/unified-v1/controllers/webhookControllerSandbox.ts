import { Request, Response } from 'express';
import { handleGraphWebhookEvent } from '../../../helpers/webhooks/sandbox/graph';
import { handleBrailWebhookEvent } from '../../../helpers/webhooks/sandbox/brail';
import { handleHifiBridgeWebhookEvent } from '../../../helpers/webhooks/sandbox/hifi-bridge';
import { getWorkspaceById } from '../../../database/repositories/workspace';
import * as WebhookRepository from '../../../database/repositories/integrations/sandbox/webhook-event';
import { IntegrationProvider } from '../../../constants/integrations';
import { IntegrationWebhookEventStatus, IntegrationWebhookEventCategory } from '../../../constants/integrations';
import crypto from 'crypto';
import config from '../../../config/env';
import jwt from 'jsonwebtoken';
export const handleGraphWebhook = async (req: Request, res: Response) => {
  try {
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
    if (!workspace?.sandboxWebhookUrl) {
      console.warn(`No sandbox webhook URL configured for workspace ID ${workspaceId}. Skipping forwarding.`);
    }

    rest.provider = IntegrationProvider.Graph;

    const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
      workspaceId: workspace._id,
      provider: IntegrationProvider.Graph,
      eventId: eventData.event_id || `graph_${Date.now()}`,
      eventType: eventData.event_type,
      webhookUrl: workspace.sandboxWebhookUrl,
      payload: eventData,
      status: IntegrationWebhookEventStatus.Pending,
      environment: 'sandbox',
      receivedAt: new Date()
    });

    if (workspace?.sandboxWebhookUrl) {
      try {
        const response = await fetch(workspace.sandboxWebhookUrl, {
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

export const handleBrailsWebhook = async (req: Request, res: Response) => {
  try {
    const hash = crypto
      .createHmac('sha512', config.integrations.brails.webhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex');
    if (hash == req.headers['x-brails-signature']) {
      // Retrieve the request's body
      const event = req.body;
      // Do something with event
    }
    const eventData = req.body;
    console.log('Received Brail webhook event data:', eventData);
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
    if (!workspace?.sandboxWebhookUrl) {
      console.warn(`No sandbox webhook URL configured for workspace ID ${workspaceId}. Skipping forwarding.`);
    }
    rest.provider = IntegrationProvider.Brails;

    const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
      workspaceId: workspace._id,
      provider: IntegrationProvider.Brails,
      eventId: eventData.event_id || `brail_${Date.now()}`,
      eventType: eventData.event,
      webhookUrl: workspace.sandboxWebhookUrl,
      payload: eventData,
      status: IntegrationWebhookEventStatus.Pending,
      environment: 'sandbox',
      receivedAt: new Date()
    });

    if (workspace?.sandboxWebhookUrl) {
      try {
        const response = await fetch(workspace.sandboxWebhookUrl, {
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
    console.log('Verifying Hifi Bridge webhook with token:', token);
    console.log('secret key:', config.integrations.hifiBridge.sandboxWebhookSecret);
    // Step 2: Verify JWT signature
    const decoded = jwt.verify(token, config.integrations.hifiBridge.sandboxWebhookSecret, { algorithms: ['RS256'] });

    // Step 3: The decoded JWT *is* the event payload
    console.log('Verified Hifi Bridge webhook payload:', JSON.stringify(decoded, null, 2));

    // Acknowledge immediately to Hifi (prevents retries)
    res.status(200).send('');

    const eventData = decoded as any;

    if (!eventData.eventCategory || !eventData.eventType || !eventData.eventAction || !eventData.data) {
      console.warn('Invalid Hifi Bridge webhook payload:', eventData);
      return res.status(400).send('Bad Request');
    }

    const { workspace: workspaceId, ...rest } = await handleHifiBridgeWebhookEvent(eventData);
    const workspace = await getWorkspaceById(workspaceId);
    if (!workspace) {
      console.warn(`Workspace with ID ${workspaceId} not found. Skipping webhook forwarding.`);
      return res.status(200).send('OK');
    }
    if (!workspace?.sandboxWebhookUrl) {
      console.warn(`No sandbox webhook URL configured for workspace ID ${workspaceId}. Skipping forwarding.`);
    }

    rest.provider = IntegrationProvider.HifiBridge;
    const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
      workspaceId: workspace._id,
      provider: IntegrationProvider.HifiBridge,
      eventId: eventData.event_id || `hifi_bridge_${Date.now()}`,
      eventType: eventData.eventType,
      webhookUrl: workspace.sandboxWebhookUrl,
      payload: eventData,
      status: IntegrationWebhookEventStatus.Pending,
      environment: 'sandbox',
      receivedAt: new Date()
    });

    if (workspace?.sandboxWebhookUrl) {
      try {
        const response = await fetch(workspace.sandboxWebhookUrl, {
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
    console.error('Error handling Hifi Bridge webhook:', error);
    return res.status(500).send('Internal Server Error');
  }
};
