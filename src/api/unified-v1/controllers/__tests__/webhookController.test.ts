// Mock dependencies before importing anything else
jest.mock('../../../../config/env', () => ({
  application: {
    isProd: false
  },
  integrations: {
    graph: {
      baseUrl: 'https://test-graph.api.com',
      apiKey: 'test-api-key'
    },
    brails: {
      baseUrl: 'https://api.brails.test',
      sandboxBaseUrl: 'https://sandbox.brails.test',
      apiKey: 'test-brails-key'
    },
    hifiBridge: {
      baseUrl: 'https://api.hifibridge.test',
      sandboxBaseUrl: 'https://sandbox.hifibridge.test',
      webhookSecret: 'test-webhook-secret',
      sandboxWebhookSecret: 'test-sandbox-webhook-secret'
    }
  }
}));

jest.mock('../../../../helpers/webhooks/graph');
jest.mock('../../../../helpers/webhooks/brail');
jest.mock('../../../../helpers/webhooks/hifi-bridge');
jest.mock('../../../../database/repositories/workspace');
jest.mock('../../../../database/repositories/integrations/webhook-event');
jest.mock('../../../../utils/logger');
jest.mock('jsonwebtoken');

import { Request, Response } from 'express';
import { handleGraphWebhook, handleBrailWebhook, handleHifiBridgeWebhook } from '../webhookController';
import { getWorkspaceById } from '../../../../database/repositories/workspace';
import * as WebhookRepository from '../../../../database/repositories/integrations/webhook-event';
import { IntegrationProvider, IntegrationWebhookEventStatus } from '../../../../constants/integrations';
import { handleGraphWebhookEvent } from '../../../../helpers/webhooks/graph';
import { handleBrailWebhookEvent } from '../../../../helpers/webhooks/brail';
import { handleHifiBridgeWebhookEvent } from '../../../../helpers/webhooks/hifi-bridge';
import jwt from 'jsonwebtoken';
import config from '../../../../config/env';

describe('Webhook Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusMock: jest.Mock;
  let sendMock: jest.Mock;

  beforeEach(() => {
    statusMock = jest.fn().mockReturnThis();
    sendMock = jest.fn();

    req = {
      body: {},
      headers: {}
    };

    res = {
      status: statusMock,
      send: sendMock
    };

    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('handleGraphWebhook', () => {
    describe('Request Validation', () => {
      it('should return 400 if event_type is missing', async () => {
        req.body = { entity: 'test', data: {} };

        await handleGraphWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(sendMock).toHaveBeenCalledWith('Bad Request');
      });

      it('should return 400 if entity is missing', async () => {
        req.body = { event_type: 'test', data: {} };

        await handleGraphWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(sendMock).toHaveBeenCalledWith('Bad Request');
      });

      it('should return 400 if data is missing', async () => {
        req.body = { event_type: 'test', entity: 'test' };

        await handleGraphWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(sendMock).toHaveBeenCalledWith('Bad Request');
      });
    });

    describe('Immediate Response', () => {
      it('should acknowledge receipt immediately with 200 OK', async () => {
        req.body = { event_type: 'test', entity: 'test', data: {} };

        await handleGraphWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
      });
    });

    describe('Background Processing', () => {
      it('should create webhook event record', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: IntegrationProvider.Graph,
            eventId: 'evt_123',
            eventType: 'account.created',
            providerPayload: req.body,
            status: IntegrationWebhookEventStatus.Pending
          })
        );
      });

      it('should generate event_id if not provided', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' }
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: IntegrationProvider.Graph,
            eventId: expect.stringContaining('graph_'),
            eventType: 'account.created'
          })
        );
      });
    });

    describe('Workspace Handling', () => {
      it('should skip forwarding if workspace not found', async () => {
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(null);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
        expect(global.fetch).not.toHaveBeenCalled();
      });

      it('should skip forwarding if workspace has no webhook URL', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: null };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
        expect(global.fetch).not.toHaveBeenCalled();
      });
    });

    describe('Webhook Forwarding', () => {
      it('should forward to workspace webhook URL with provider field', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(global.fetch).toHaveBeenCalledWith(
          mockWorkspace.webhookUrl,
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining(IntegrationProvider.Graph)
          })
        );
      });

      it('should update event status to Processed on successful forwarding', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
          mockWebhookEvent._id,
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Processed,
            responseStatus: 200,
            responseBody: 'success'
          })
        );
      });

      it('should update event status to Failed on non-2xx response', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: false,
          status: 500,
          text: async () => 'Internal Server Error'
        });

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
          mockWebhookEvent._id,
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            responseStatus: 500,
            responseBody: 'Internal Server Error'
          })
        );
      });

      it('should handle network errors during forwarding', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'account.created',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
          mockWebhookEvent._id,
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            lastProcessingError: 'Network error'
          })
        );
      });
    });
  });

  describe('handleBrailWebhook', () => {
    describe('Request Validation', () => {
      it('should return 400 if event field is missing', async () => {
        req.body = { data: { id: '123' } };

        await handleBrailWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(sendMock).toHaveBeenCalledWith('Bad Request');
      });

      it('should return 400 if data field is missing', async () => {
        req.body = { event: 'transaction.completed' };

        await handleBrailWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(sendMock).toHaveBeenCalledWith('Bad Request');
      });
    });

    describe('Immediate Response', () => {
      it('should acknowledge receipt immediately with 200 OK', async () => {
        req.body = { event: 'transaction.completed', data: { id: '123' } };

        await handleBrailWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
      });
    });

    describe('Background Processing', () => {
      it('should create webhook event record', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' },
          event_id: 'evt_brail_123'
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleBrailWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: IntegrationProvider.Brails,
            eventId: 'evt_brail_123',
            eventType: 'transaction.completed',
            providerPayload: req.body,
            status: IntegrationWebhookEventStatus.Pending
          })
        );
      });

      it('should generate event_id if not provided', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' }
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleBrailWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: IntegrationProvider.Brails,
            eventId: expect.stringContaining('brail_'),
            eventType: 'transaction.completed'
          })
        );
      });
    });

    describe('Webhook Forwarding', () => {
      it('should forward to workspace webhook URL with provider field', async () => {
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' },
          event_id: 'evt_brail_123'
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleBrailWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(global.fetch).toHaveBeenCalledWith(
          mockWorkspace.webhookUrl,
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining(IntegrationProvider.Brails)
          })
        );
      });
    });
  });

  describe('handleHifiBridgeWebhook', () => {
    describe('Authorization', () => {
      it('should return 401 if Authorization header is missing', async () => {
        req.headers = {};

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(401);
        expect(sendMock).toHaveBeenCalledWith('Authorization header is missing');
      });

      it('should return 401 if Authorization header does not start with Bearer', async () => {
        req.headers = { authorization: 'Basic abc123' };

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(401);
        expect(sendMock).toHaveBeenCalledWith('Authorization header is missing');
      });

      it('should return 401 if JWT verification fails', async () => {
        req.headers = { authorization: 'Bearer invalid.token.here' };
        (jwt.verify as jest.Mock).mockImplementation(() => {
          throw new Error('Invalid token');
        });

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(401);
        expect(sendMock).toHaveBeenCalledWith('Invalid token');
      });

      it('should use sandbox secret when isProd is false', async () => {
        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' }
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(jwt.verify).toHaveBeenCalledWith('valid.token.here', config.integrations.hifiBridge.sandboxWebhookSecret, {
          algorithms: ['RS256']
        });
      });

      it('should use production secret when isProd is true', async () => {
        const originalIsProd = config.application.isProd;
        (config.application as any).isProd = true;

        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' }
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(jwt.verify).toHaveBeenCalledWith('valid.token.here', config.integrations.hifiBridge.webhookSecret, {
          algorithms: ['RS256']
        });

        (config.application as any).isProd = originalIsProd;
      });
    });

    describe('Immediate Response', () => {
      it('should acknowledge receipt with 200 OK for valid JWT', async () => {
        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' }
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
      });

      it('should acknowledge even with incomplete payload structure', async () => {
        const mockPayload = {
          data: { id: '123' }
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

        await handleHifiBridgeWebhook(req as Request, res as Response);

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
      });
    });

    describe('Background Processing', () => {
      it('should create webhook event record', async () => {
        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' },
          event_id: 'evt_hifi_123'
        };
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleHifiBridgeWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: IntegrationProvider.HifiBridge,
            eventId: 'evt_hifi_123',
            eventType: 'payment.completed',
            providerPayload: mockPayload,
            status: IntegrationWebhookEventStatus.Pending
          })
        );
      });

      it('should generate event_id if not provided', async () => {
        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' }
        };
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleHifiBridgeWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: IntegrationProvider.HifiBridge,
            eventId: expect.stringContaining('hifi_bridge_'),
            eventType: 'payment.completed'
          })
        );
      });
    });

    describe('Webhook Forwarding', () => {
      it('should forward to workspace webhook URL with provider field', async () => {
        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' },
          event_id: 'evt_hifi_123'
        };
        const mockWorkspace = { _id: 'workspace123', webhookUrl: 'https://example.com/webhook' };
        const mockWebhookEvent = { _id: 'event123' };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
        (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleHifiBridgeWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(global.fetch).toHaveBeenCalledWith(
          mockWorkspace.webhookUrl,
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining(IntegrationProvider.HifiBridge)
          })
        );
      });
    });
  });
});
