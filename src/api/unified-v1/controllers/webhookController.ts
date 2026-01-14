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
import logger from '../../../utils/logger';
export const handleGraphWebhook = async (req: Request, res: Response) => {
  try {
    console.log('Received Graph webhook:', req.body);
    const eventData = req.body;

    if (!eventData.event_type || !eventData.entity || !eventData.data) {
      console.warn('Invalid Graph webhook payload:', eventData);
      return res.status(400).send('Bad Request');
    }

    res.status(200).send('OK');

    setImmediate(async () => {
      try {
        const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
          provider: IntegrationProvider.Graph,
          eventId: eventData.event_id || `graph_${Date.now()}`,
          eventType: eventData.event_type,
          providerPayload: eventData,
          status: IntegrationWebhookEventStatus.Pending,
          environment: config.application.isProd ? 'production' : 'sandbox',
          receivedAt: new Date()
        });
        const { workspace: workspaceId, ...rest } = await handleGraphWebhookEvent(eventData);
        const workspace = await getWorkspaceById(workspaceId);
        if (!workspace) {
          logger.warn(`Workspace with ID ${workspaceId} not found. Skipping forwarding.`);
          return;
        }
        if (!workspace?.webhookUrl) {
          await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
            workspaceId: workspace._id,
            provider: IntegrationProvider.Graph,
            receivedAt: new Date()
          });
          console.warn(`No valid workspace or webhook URL for ID ${workspaceId}`);
          return;
        }

        rest.provider = IntegrationProvider.Graph;
        console.log('Graph webhook - forwarding data:', rest);

        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          workspaceId: workspace._id,
          provider: IntegrationProvider.Graph,
          webhookUrl: workspace.webhookUrl,
          payload: rest,
          receivedAt: new Date()
        });

        try {
          const response = await fetch(workspace.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
        } catch (err) {
          await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
            status: IntegrationWebhookEventStatus.Failed,
            lastProcessingError: err instanceof Error ? err.message : String(err),
            failedAt: new Date()
          });
        }
      } catch (err) {
        logger.error('Background processing failed for Graph webhook:', err);
      }
    });
  } catch (error) {
    logger.error(`Error during Graph webhook validation: ${JSON.stringify(error)}`);
    return;
  }
};

export const handleBrailWebhook = async (req: Request, res: Response) => {
  try {
    console.log('Received Brail webhook:', req.body);
    const decoded = req.body;

    if (!decoded.event || !decoded.data) {
      logger.warn('Invalid Brails webhook payload structure:', decoded);
      res.status(400).send('Bad Request');
      return;
    }

    res.status(200).send('OK');

    setImmediate(async () => {
      try {
        const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
          provider: IntegrationProvider.Brails,
          eventId: decoded.event_id || `brail_${Date.now()}`,
          eventType: decoded.event,
          providerPayload: decoded,
          status: IntegrationWebhookEventStatus.Pending,
          environment: config.application.isProd ? 'production' : 'sandbox', // ✅ not hardcoded
          receivedAt: new Date()
        });
        const { workspace: workspaceId, ...rest } = await handleBrailWebhookEvent(decoded);
        const workspace = await getWorkspaceById(workspaceId);
        rest.provider = IntegrationProvider.Brails;

        if (!workspace) {
          logger.warn(`Workspace with ID ${workspaceId} not found. Skipping forwarding.`);
          return;
        }

        if (!workspace.webhookUrl) {
          await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
            workspaceId: workspace._id,
            webhookUrl: workspace.webhookUrl,
            payload: rest,
            receivedAt: new Date()
          });
          logger.warn(`No webhook URL for workspace ID ${workspaceId}. Skipping.`);
          return;
        }

        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          workspaceId: workspace._id,
          webhookUrl: workspace.webhookUrl,
          payload: rest,
          receivedAt: new Date()
        });

        try {
          const response = await fetch(workspace.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
      } catch (backgroundError) {
        logger.error('Background processing failed for Brail webhook:', backgroundError);
      }
    });
  } catch (error) {
    // JWT verification or early validation failed → reject
    logger.error('Failed to verify Brail webhook signature or parse token:', error);
  }
};

export const handleHifiBridgeWebhook = async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;

  // Step 1: Validate Authorization header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.error('Missing or invalid Authorization header');
    return res.status(401).send('Authorization header is missing');
  }

  const token = authHeader.split(' ')[1];

  try {
    // Step 2: Verify JWT
    const secret = config.application.isProd
      ? config.integrations.hifiBridge.webhookSecret
      : config.integrations.hifiBridge.sandboxWebhookSecret;

    console.log('Using HifiBridge webhook secret (truncated):', secret?.substring(0, 10) + '...');

    const decoded = jwt.verify(token, secret, { algorithms: ['RS256'] }) as any;

    // Step 3: Validate payload structure
    if (!decoded.eventCategory || !decoded.eventType || !decoded.eventAction || !decoded.data) {
      console.warn('Invalid HifiBridge webhook payload structure:', decoded);
      // Still ACK to avoid provider retries — adjust if you prefer 400
    }

    res.status(200).send('OK');

    setImmediate(async () => {
      try {
        const webhookEvent = await WebhookRepository.createIntegrationWebhookEvent({
          provider: IntegrationProvider.HifiBridge,
          eventId: decoded.event_id || `hifi_bridge_${Date.now()}`,
          eventType: decoded.eventType,
          providerPayload: decoded,
          status: IntegrationWebhookEventStatus.Pending,
          environment: config.application.isProd ? 'production' : 'sandbox', // ✅ fixed hardcoded 'sandbox'
          receivedAt: new Date()
        });
        const { workspace: workspaceId, ...rest } = await handleHifiBridgeWebhookEvent(decoded);
        const workspace = await getWorkspaceById(workspaceId);

        if (!workspace) {
          console.warn(`Workspace with ID ${workspaceId} not found. Skipping forwarding.`);
          return;
        }

        if (!workspace.webhookUrl) {
          console.warn(`No webhook URL for workspace ID ${workspaceId}. Skipping.`);
          return;
        }

        rest.provider = IntegrationProvider.HifiBridge;

        await WebhookRepository.updateIntegrationWebhookEvent(webhookEvent._id, {
          workspaceId: workspace._id,
          provider: IntegrationProvider.HifiBridge,
          eventId: decoded.event_id || `hifi_bridge_${Date.now()}`,
          eventType: decoded.eventType,
          webhookUrl: workspace.webhookUrl,
          payload: decoded,
          status: IntegrationWebhookEventStatus.Pending,
          environment: config.application.isProd ? 'production' : 'sandbox', // ✅ fixed hardcoded 'sandbox'
          receivedAt: new Date()
        });

        console.log('Forwarding Hifi Bridge webhook to workspace URL:', workspace.webhookUrl, rest);

        try {
          const response = await fetch(workspace.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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
      } catch (backgroundError) {
        console.error('Background processing failed for HifiBridge webhook:', backgroundError);
      }
    });
  } catch (error) {
    // JWT verification or token parsing failed
    console.error('Failed to verify HifiBridge webhook signature:', error);
    return res.status(401).send('Invalid token');
  }
};
