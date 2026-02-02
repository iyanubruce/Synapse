jest.mock('../../../../helpers/webhooks/graph');
jest.mock('../../../../helpers/webhooks/brail');
jest.mock('../../../../helpers/webhooks/hifi-bridge');

jest.mock('jsonwebtoken');

import { Request, Response } from 'express';
import { handleGraphWebhook, handleBrailWebhook, handleHifiBridgeWebhook } from '../webhookController';
import { createWorkspace, getWorkspaceById } from '../../../../database/repositories/workspace';
import * as WebhookRepository from '../../../../database/repositories/integrations/webhook-event';
import { IntegrationProvider, IntegrationWebhookEventStatus } from '../../../../constants/integrations';
import { handleGraphWebhookEvent } from '../../../../helpers/webhooks/graph';
import { handleBrailWebhookEvent } from '../../../../helpers/webhooks/brail';
import { handleHifiBridgeWebhookEvent } from '../../../../helpers/webhooks/hifi-bridge';
import jwt from 'jsonwebtoken';
import config from '../../../../config/env';
import mongoose from 'mongoose';

const MONGODB_TEST_URI = config.application.testing.database.mongodb_uri;
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

describe('Webhook Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusMock: jest.Mock;
  let sendMock: jest.Mock;

  beforeAll(async () => {
    if (!MONGODB_TEST_URI) {
      throw new Error(
        'MONGODB_TEST_URI environment variable is not set. Please set it to run integration tests.\n' +
          'Example: MONGODB_TEST_URI="mongodb://localhost:27017/test-db" npm test'
      );
    }

    if (mongoose.connection.readyState === 0) {
      let attempts = 0;
      while (attempts < MAX_RETRIES) {
        try {
          await mongoose.connect(MONGODB_TEST_URI);
          console.log('✅ MongoDB connected successfully');
          break;
        } catch (error: unknown) {
          attempts++;
          console.warn(`⚠️ MongoDB connection attempt ${attempts} failed: ${(error as Error).message}`);

          if (attempts < MAX_RETRIES) {
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
          }
        }
      }
      if (attempts >= MAX_RETRIES) {
        const errorMessage = 'Failed to connect to MongoDB after maximum retries';
        console.error(`⚠️ ${errorMessage}`);
        throw new Error(errorMessage);
      }
    }
  }, 60000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.connection.close();
      console.log('✅ MongoDB connection closed');
    }
  }, 30000);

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
    jest.restoreAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(async () => {
    // Clean up database records after each test
    if (mongoose.connection.readyState === 1) {
      const collections = mongoose.connection.collections;
      for (const key in collections) {
        await collections[key].deleteMany({});
      }
    }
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
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const createSpy = jest.spyOn(WebhookRepository, 'createIntegrationWebhookEvent');

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(createSpy).toHaveBeenCalledWith(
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
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const createSpy = jest.spyOn(WebhookRepository, 'createIntegrationWebhookEvent');

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(createSpy).toHaveBeenCalledWith(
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
        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'nonexistent-workspace',
          eventType: 'account.created',
          data: { id: '123' }
        });

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
        expect(global.fetch).not.toHaveBeenCalled();
      });

      it('should skip forwarding if workspace has no webhook URL', async () => {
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

        await handleGraphWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(statusMock).toHaveBeenCalledWith(200);
        expect(sendMock).toHaveBeenCalledWith('OK');
        expect(global.fetch).not.toHaveBeenCalled();
      });
    });

    describe('Webhook Forwarding', () => {
      it('should forward to workspace webhook URL with provider field', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace',
          companyRegNo: '123456',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'account.created',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleGraphWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(global.fetch).toHaveBeenCalledWith(
          'https://example.com/webhook',
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining(IntegrationProvider.Graph)
          })
        );
      });

      it('should update event status to Processed on successful forwarding', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace 2',
          companyRegNo: '123457',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'account.created',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleGraphWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Processed,
            responseStatus: 200,
            responseBody: 'success'
          })
        );
      });

      it('should update event status to Failed on non-2xx response', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace 3',
          companyRegNo: '123458',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'account.created',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: false,
          status: 500,
          text: async () => 'Internal Server Error'
        });

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleGraphWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            responseStatus: 500,
            responseBody: 'Internal Server Error'
          })
        );
      });

      it('should handle network errors during forwarding', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace 4',
          companyRegNo: '123459',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event_type: 'account.created',
          entity: 'account',
          data: { id: '123' },
          event_id: 'evt_123'
        };

        (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'account.created',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleGraphWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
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
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const createSpy = jest.spyOn(WebhookRepository, 'createIntegrationWebhookEvent');

        await handleBrailWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(createSpy).toHaveBeenCalledWith(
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
        req.body = {
          event: 'transaction.completed',
          data: { id: '123' }
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const createSpy = jest.spyOn(WebhookRepository, 'createIntegrationWebhookEvent');

        await handleBrailWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(createSpy).toHaveBeenCalledWith(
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
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace Brail',
          companyRegNo: '123460',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' },
          event_id: 'evt_brail_123'
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleBrailWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(global.fetch).toHaveBeenCalledWith(
          'https://example.com/webhook',
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining(IntegrationProvider.Brails)
          })
        );
      });

      it('should update event status to Processed on successful forwarding', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace Brail 2',
          companyRegNo: '123462',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' },
          event_id: 'evt_brail_123'
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleBrailWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Processed,
            responseStatus: 200,
            responseBody: 'success'
          })
        );
      });

      it('should update event status to Failed on non-2xx response', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace Brail 3',
          companyRegNo: '123463',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' },
          event_id: 'evt_brail_123'
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: false,
          status: 500,
          text: async () => 'Internal Server Error'
        });

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleBrailWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            responseStatus: 500,
            responseBody: 'Internal Server Error'
          })
        );
      });

      it('should handle network errors during forwarding', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace Brail 4',
          companyRegNo: '123464',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        req.body = {
          event: 'transaction.completed',
          data: { id: '123' },
          event_id: 'evt_brail_123'
        };

        (handleBrailWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'transaction.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleBrailWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            lastProcessingError: 'Network error'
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

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const createSpy = jest.spyOn(WebhookRepository, 'createIntegrationWebhookEvent');

        await handleHifiBridgeWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(createSpy).toHaveBeenCalledWith(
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

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: 'workspace123',
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const createSpy = jest.spyOn(WebhookRepository, 'createIntegrationWebhookEvent');

        await handleHifiBridgeWebhook(req as Request, res as Response);
        await new Promise((resolve) => setImmediate(resolve));

        expect(createSpy).toHaveBeenCalledWith(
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
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace HifiBridge',
          companyRegNo: '123461',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' },
          event_id: 'evt_hifi_123'
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        await handleHifiBridgeWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(global.fetch).toHaveBeenCalledWith(
          'https://example.com/webhook',
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining(IntegrationProvider.HifiBridge)
          })
        );
      });

      it('should update event status to Processed on successful forwarding', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace HifiBridge 2',
          companyRegNo: '123465',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' },
          event_id: 'evt_hifi_123'
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: true,
          status: 200,
          text: async () => 'success'
        });

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleHifiBridgeWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Processed,
            responseStatus: 200,
            responseBody: 'success'
          })
        );
      });

      it('should update event status to Failed on non-2xx response', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace HifiBridge 3',
          companyRegNo: '123466',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' },
          event_id: 'evt_hifi_123'
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockResolvedValue({
          ok: false,
          status: 500,
          text: async () => 'Internal Server Error'
        });

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleHifiBridgeWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            responseStatus: 500,
            responseBody: 'Internal Server Error'
          })
        );
      });

      it('should handle network errors during forwarding', async () => {
        // Create a test workspace with webhook URL
        const workspace = await createWorkspace({
          name: 'Test Workspace HifiBridge 4',
          companyRegNo: '123467',
          region: 'US',
          webhookUrl: 'https://example.com/webhook'
        });

        // Verify workspace is retrievable
        const retrievedWorkspace = await getWorkspaceById(workspace._id.toString());
        expect(retrievedWorkspace).toBeTruthy();

        const mockPayload = {
          eventCategory: 'payment',
          eventType: 'payment.completed',
          eventAction: 'completed',
          data: { id: '123' },
          event_id: 'evt_hifi_123'
        };

        req.headers = { authorization: 'Bearer valid.token.here' };
        (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
        (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
          workspace: workspace._id.toString(),
          eventType: 'payment.completed',
          data: { id: '123' }
        });
        (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

        const updateSpy = jest.spyOn(WebhookRepository, 'updateIntegrationWebhookEvent');

        await handleHifiBridgeWebhook(req as Request, res as Response);
        // Wait longer for async background processing
        await new Promise((resolve) => setTimeout(resolve, 1000));

        expect(updateSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            status: IntegrationWebhookEventStatus.Failed,
            lastProcessingError: 'Network error'
          })
        );
      });
    });
  });
});
