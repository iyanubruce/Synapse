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

jest.mock('../../../../helpers/webhooks/graph');
jest.mock('../../../../helpers/webhooks/brail');
jest.mock('../../../../helpers/webhooks/hifi-bridge');
jest.mock('../../../../database/repositories/workspace');
jest.mock('../../../../database/repositories/integrations/webhook-event');
jest.mock('../../../../utils/logger');
jest.mock('jsonwebtoken');
jest.mock('../../../../config/env', () => ({
  application: {
    isProd: false
  },
  integrations: {
    graph: {
      baseUrl: 'https://test-graph-api.com',
      apiKey: 'test-api-key'
    },
    brails: {
      baseUrl: 'https://test-brails-api.com',
      apiKey: 'test-api-key'
    },
    hifiBridge: {
      baseUrl: 'https://test-hifi-api.com',
      apiKey: 'test-api-key',
      webhookSecret: 'test-webhook-secret',
      sandboxWebhookSecret: 'test-sandbox-webhook-secret'
    }
  }
}));

describe('handleGraphWebhook', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusMock: jest.Mock;
  let sendMock: jest.Mock;

  beforeEach(() => {
    statusMock = jest.fn().mockReturnThis();
    sendMock = jest.fn();

    req = {
      body: {}
    };

    res = {
      status: statusMock,
      send: sendMock
    };

    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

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

  it('should acknowledge receipt immediately with 200 OK', async () => {
    req.body = { event_type: 'test', entity: 'test', data: {} };

    await handleGraphWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  it('should process webhook in background with valid payload', async () => {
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

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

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
  });

  it('should handle successful webhook forwarding and update event status', async () => {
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

  it('should handle failed webhook forwarding (non-2xx response)', async () => {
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

  it('should handle fetch network error during forwarding', async () => {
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

  it('should create webhook event with correct data', async () => {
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

  it('should add provider field to forwarded payload', async () => {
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
});

describe('handleBrailWebhook', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusMock: jest.Mock;
  let sendMock: jest.Mock;

  beforeEach(() => {
    statusMock = jest.fn().mockReturnThis();
    sendMock = jest.fn();

    req = {
      body: {}
    };

    res = {
      status: statusMock,
      send: sendMock
    };

    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('should return 400 if event field is missing', async () => {
    req.body = { data: { id: '123' } };

    await handleBrailWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(sendMock).toHaveBeenCalledWith('Bad Request');
  });

  test('should return 400 if data field is missing', async () => {
    req.body = { event: 'transaction.completed' };

    await handleBrailWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(sendMock).toHaveBeenCalledWith('Bad Request');
  });

  test('should acknowledge receipt immediately with 200 OK for valid payload', async () => {
    req.body = { event: 'transaction.completed', data: { id: '123' } };

    await handleBrailWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  test('should process webhook in background with valid payload', async () => {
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

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  test('should skip forwarding if workspace not found', async () => {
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
    (getWorkspaceById as jest.Mock).mockResolvedValue(null);
    (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);

    await handleBrailWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  test('should skip forwarding if workspace has no webhook URL', async () => {
    const mockWorkspace = { _id: 'workspace123', webhookUrl: null };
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

    await handleBrailWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  test('should handle fetch failure during forwarding', async () => {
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
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

    await handleBrailWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
    expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
      mockWebhookEvent._id,
      expect.objectContaining({
        status: IntegrationWebhookEventStatus.Failed,
        lastProcessingError: 'Network error'
      })
    );
  });

  test('should handle successful webhook forwarding and update event status', async () => {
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

    expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
      mockWebhookEvent._id,
      expect.objectContaining({
        status: IntegrationWebhookEventStatus.Processed,
        responseStatus: 200,
        responseBody: 'success'
      })
    );
  });

  test('should handle failed webhook forwarding (non-2xx response)', async () => {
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
      ok: false,
      status: 404,
      text: async () => 'Not Found'
    });

    await handleBrailWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
      mockWebhookEvent._id,
      expect.objectContaining({
        status: IntegrationWebhookEventStatus.Failed,
        responseStatus: 404,
        responseBody: 'Not Found'
      })
    );
  });

  test('should create webhook event with correct data', async () => {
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

  test('should generate event_id if not provided', async () => {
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

  test('should add provider field to forwarded payload', async () => {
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

describe('handleHifiBridgeWebhook', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusMock: jest.Mock;
  let sendMock: jest.Mock;

  beforeEach(() => {
    statusMock = jest.fn().mockReturnThis();
    sendMock = jest.fn();

    req = {
      headers: {},
      body: {}
    };

    res = {
      status: statusMock,
      send: sendMock
    };

    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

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

  test('should return 401 if JWT verification fails', async () => {
    req.headers = { authorization: 'Bearer invalid.token.here' };
    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    await handleHifiBridgeWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(sendMock).toHaveBeenCalledWith('Invalid token');
  });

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

  it('should process webhook in background with valid payload', async () => {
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

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  it('should use correct JWT secret based on environment', async () => {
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

  it('should skip forwarding if workspace not found', async () => {
    const mockPayload = {
      eventCategory: 'payment',
      eventType: 'payment.completed',
      eventAction: 'completed',
      data: { id: '123' },
      event_id: 'evt_hifi_123'
    };
    const mockWebhookEvent = { _id: 'event123' };

    req.headers = { authorization: 'Bearer valid.token.here' };
    (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
    (handleHifiBridgeWebhookEvent as jest.Mock).mockResolvedValue({
      workspace: 'workspace123',
      eventType: 'payment.completed',
      data: { id: '123' }
    });
    (getWorkspaceById as jest.Mock).mockResolvedValue(null);
    (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);

    await handleHifiBridgeWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  it('should skip forwarding if workspace has no webhook URL', async () => {
    const mockPayload = {
      eventCategory: 'payment',
      eventType: 'payment.completed',
      eventAction: 'completed',
      data: { id: '123' },
      event_id: 'evt_hifi_123'
    };
    const mockWorkspace = { _id: 'workspace123', webhookUrl: null };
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

    await handleHifiBridgeWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  it('should handle fetch failure during forwarding', async () => {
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
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

    await handleHifiBridgeWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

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

  it('should handle successful webhook forwarding and update event status', async () => {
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

    expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
      mockWebhookEvent._id,
      expect.objectContaining({
        status: IntegrationWebhookEventStatus.Processed,
        responseStatus: 200,
        responseBody: 'success'
      })
    );
  });

  it('should handle failed webhook forwarding (non-2xx response)', async () => {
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
      ok: false,
      status: 503,
      text: async () => 'Service Unavailable'
    });

    await handleHifiBridgeWebhook(req as Request, res as Response);
    await new Promise((resolve) => setImmediate(resolve));

    expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
      mockWebhookEvent._id,
      expect.objectContaining({
        status: IntegrationWebhookEventStatus.Failed,
        responseStatus: 503,
        responseBody: 'Service Unavailable'
      })
    );
  });

  it('should create webhook event with correct data', async () => {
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

  it('should add provider field to forwarded payload', async () => {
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
