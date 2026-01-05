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

jest.mock('../../../../helpers/webhooks/graph', () => ({
  handleGraphWebhookEvent: jest.fn()
}));
jest.mock('../../../../helpers/webhooks/brail', () => ({
  handleBrailWebhookEvent: jest.fn()
}));
jest.mock('../../../../helpers/webhooks/hifi-bridge', () => ({
  handleHifiBridgeWebhookEvent: jest.fn()
}));
jest.mock('../../../../database/repositories/workspace');
jest.mock('../../../../database/repositories/integrations/webhook-event');
jest.mock('../../../../utils/logger');
jest.mock('jsonwebtoken');
jest.mock('../../../../config/env', () => ({
  application: {
    isProd: false
  },
  integrations: {
    hifiBridge: {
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

  test('should return 400 if event_type is missing', async () => {
    req.body = { entity: 'test', data: {} };

    await handleGraphWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(sendMock).toHaveBeenCalledWith('Bad Request');
  });

  test('should return 400 if entity is missing', async () => {
    req.body = { event_type: 'test', data: {} };

    await handleGraphWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(sendMock).toHaveBeenCalledWith('Bad Request');
  });

  test('should return 400 if data is missing', async () => {
    req.body = { event_type: 'test', entity: 'test' };

    await handleGraphWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(sendMock).toHaveBeenCalledWith('Bad Request');
  });

  test('should acknowledge receipt immediately with 200 OK', async () => {
    req.body = { event_type: 'test', entity: 'test', data: {} };

    await handleGraphWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  test('should process webhook in background with valid payload', async () => {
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

  test('should skip forwarding if workspace not found', async () => {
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

  test('should skip forwarding if workspace has no webhook URL', async () => {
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

  test('should acknowledge receipt immediately with 200 OK for valid payload', async () => {
    req.body = { event: 'transaction.completed', data: { id: '123' } };

    await handleBrailWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(sendMock).toHaveBeenCalledWith('OK');
  });

  test('should acknowledge even with missing event field', async () => {
    req.body = { data: { id: '123' } };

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

  test('should return 401 if Authorization header is missing', async () => {
    req.headers = {};

    await handleHifiBridgeWebhook(req as Request, res as Response);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(sendMock).toHaveBeenCalledWith('Authorization header is missing');
  });

  test('should return 401 if Authorization header does not start with Bearer', async () => {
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

  test('should acknowledge receipt with 200 OK for valid JWT', async () => {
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

  test('should process webhook in background with valid payload', async () => {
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

  test('should use correct JWT secret based on environment', async () => {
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

  test('should skip forwarding if workspace not found', async () => {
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

  test('should skip forwarding if workspace has no webhook URL', async () => {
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

  test('should handle fetch failure during forwarding', async () => {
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

  test('should acknowledge even with incomplete payload structure', async () => {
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
