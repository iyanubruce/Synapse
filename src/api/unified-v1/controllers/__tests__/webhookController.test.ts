import { Request, Response } from 'express';
import { handleGraphWebhook } from '../webhookController';
import { handleGraphWebhookEvent } from '../../../../helpers/webhooks/graph';
import { getWorkspaceById } from '../../../../database/repositories/workspace';
import * as WebhookRepository from '../../../../database/repositories/integrations/webhook-event';
import { IntegrationProvider, IntegrationWebhookEventStatus } from '../../../../constants/integrations';

// Mock dependencies
jest.mock('../../../../helpers/webhooks/graph');
jest.mock('../../../../database/repositories/workspace');
jest.mock('../../../../database/repositories/integrations/webhook-event');

// Silence console output during tests
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

describe('handleGraphWebhook', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let mockSend: jest.Mock;

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Mock response object
    mockJson = jest.fn();
    mockSend = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();

    mockResponse = {
      status: mockStatus,
      send: mockSend,
      json: mockJson
    };
  });

  describe('Successful webhook processing', () => {
    it('should process a valid Graph webhook event and forward to workspace webhook URL', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'account.created',
        event_id: 'evt_123',
        entity: 'account',
        data: {
          id: 'acc_123',
          status: 'active'
        }
      };

      const mockWorkspace = {
        _id: 'workspace_123',
        webhookUrl: 'https://example.com/webhook',
        name: 'Test Workspace'
      };

      const mockHandlerResult = {
        workspace: 'workspace_123',
        account: {
          id: 'acc_123',
          status: 'active'
        }
      };

      const mockWebhookEvent = {
        _id: 'webhook_event_123',
        workspaceId: mockWorkspace._id,
        provider: IntegrationProvider.Graph
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue(mockHandlerResult);
      (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
      (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
      (WebhookRepository.updateIntegrationWebhookEvent as jest.Mock).mockResolvedValue({});

      // Mock fetch
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: async () => 'OK'
      }) as jest.Mock;

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(handleGraphWebhookEvent).toHaveBeenCalledWith(mockEventData);
      expect(getWorkspaceById).toHaveBeenCalledWith('workspace_123');
      expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith({
        workspaceId: mockWorkspace._id,
        provider: IntegrationProvider.Graph,
        eventId: 'evt_123',
        eventType: 'account.created',
        webhookUrl: mockWorkspace.webhookUrl,
        payload: mockEventData,
        status: IntegrationWebhookEventStatus.Pending,
        environment: 'production',
        receivedAt: expect.any(Date)
      });
      expect(global.fetch).toHaveBeenCalledWith(
        mockWorkspace.webhookUrl,
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            account: mockHandlerResult.account,
            provider: IntegrationProvider.Graph
          })
        })
      );
      expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
        mockWebhookEvent._id,
        expect.objectContaining({
          status: IntegrationWebhookEventStatus.Processed,
          responseStatus: 200,
          responseBody: 'OK',
          processedAt: expect.any(Date)
        })
      );
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockSend).toHaveBeenCalledWith('OK');
    });

    it('should process webhook when workspace has no webhook URL configured', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'card.created',
        event_id: 'evt_456',
        entity: 'card',
        data: {
          id: 'card_123'
        }
      };

      const mockWorkspace = {
        _id: 'workspace_456',
        webhookUrl: null,
        name: 'Test Workspace'
      };

      const mockHandlerResult = {
        workspace: 'workspace_456',
        card: {
          id: 'card_123'
        }
      };

      const mockWebhookEvent = {
        _id: 'webhook_event_456',
        workspaceId: mockWorkspace._id
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue(mockHandlerResult);
      (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
      (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(handleGraphWebhookEvent).toHaveBeenCalledWith(mockEventData);
      expect(getWorkspaceById).toHaveBeenCalledWith('workspace_456');
      expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalled();
      expect(global.fetch).not.toHaveBeenCalled();
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockSend).toHaveBeenCalledWith('OK');
    });
  });

  describe('Error handling', () => {
    it('should return 400 for invalid webhook payload (missing event_type)', async () => {
      // Arrange
      mockRequest = {
        body: {
          entity: 'account',
          data: { id: 'acc_123' }
        }
      };

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockSend).toHaveBeenCalledWith('Bad Request');
      expect(handleGraphWebhookEvent).not.toHaveBeenCalled();
    });

    it('should return 400 for invalid webhook payload (missing entity)', async () => {
      // Arrange
      mockRequest = {
        body: {
          event_type: 'account.created',
          data: { id: 'acc_123' }
        }
      };

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockSend).toHaveBeenCalledWith('Bad Request');
      expect(handleGraphWebhookEvent).not.toHaveBeenCalled();
    });

    it('should return 400 for invalid webhook payload (missing data)', async () => {
      // Arrange
      mockRequest = {
        body: {
          event_type: 'account.created',
          entity: 'account'
        }
      };

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockSend).toHaveBeenCalledWith('Bad Request');
      expect(handleGraphWebhookEvent).not.toHaveBeenCalled();
    });

    it('should return 200 when workspace is not found', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'account.created',
        event_id: 'evt_789',
        entity: 'account',
        data: {
          id: 'acc_789'
        }
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue({
        workspace: 'nonexistent_workspace',
        account: { id: 'acc_789' }
      });
      (getWorkspaceById as jest.Mock).mockResolvedValue(null);

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(handleGraphWebhookEvent).toHaveBeenCalledWith(mockEventData);
      expect(getWorkspaceById).toHaveBeenCalledWith('nonexistent_workspace');
      expect(WebhookRepository.createIntegrationWebhookEvent).not.toHaveBeenCalled();
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockSend).toHaveBeenCalledWith('OK');
    });

    it('should handle fetch errors and update webhook event as failed', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'account.updated',
        event_id: 'evt_error',
        entity: 'account',
        data: {
          id: 'acc_error'
        }
      };

      const mockWorkspace = {
        _id: 'workspace_error',
        webhookUrl: 'https://example.com/webhook'
      };

      const mockHandlerResult = {
        workspace: 'workspace_error',
        account: { id: 'acc_error' }
      };

      const mockWebhookEvent = {
        _id: 'webhook_event_error',
        workspaceId: mockWorkspace._id
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue(mockHandlerResult);
      (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
      (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
      (WebhookRepository.updateIntegrationWebhookEvent as jest.Mock).mockResolvedValue({});

      const fetchError = new Error('Network error');
      global.fetch = jest.fn().mockRejectedValue(fetchError);

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
        mockWebhookEvent._id,
        expect.objectContaining({
          status: IntegrationWebhookEventStatus.Failed,
          lastProcessingError: 'Network error',
          failedAt: expect.any(Date)
        })
      );
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockSend).toHaveBeenCalledWith('OK');
    });

    it('should handle non-200 response from webhook URL', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'account.created',
        event_id: 'evt_failed',
        entity: 'account',
        data: {
          id: 'acc_failed'
        }
      };

      const mockWorkspace = {
        _id: 'workspace_failed',
        webhookUrl: 'https://example.com/webhook'
      };

      const mockHandlerResult = {
        workspace: 'workspace_failed',
        account: { id: 'acc_failed' }
      };

      const mockWebhookEvent = {
        _id: 'webhook_event_failed',
        workspaceId: mockWorkspace._id
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue(mockHandlerResult);
      (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
      (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
      (WebhookRepository.updateIntegrationWebhookEvent as jest.Mock).mockResolvedValue({});

      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => 'Internal Server Error'
      }) as jest.Mock;

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(WebhookRepository.updateIntegrationWebhookEvent).toHaveBeenCalledWith(
        mockWebhookEvent._id,
        expect.objectContaining({
          status: IntegrationWebhookEventStatus.Failed,
          responseStatus: 500,
          responseBody: 'Internal Server Error',
          failedAt: expect.any(Date)
        })
      );
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockSend).toHaveBeenCalledWith('OK');
    });

    it('should return 500 when an unexpected error occurs', async () => {
      // Arrange
      mockRequest = {
        body: {
          event_type: 'account.created',
          entity: 'account',
          data: { id: 'acc_500' }
        }
      };

      (handleGraphWebhookEvent as jest.Mock).mockRejectedValue(new Error('Unexpected error'));

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockSend).toHaveBeenCalledWith('Internal Server Error');
    });
  });

  describe('Event ID generation', () => {
    it('should generate event_id when not provided in payload', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'card.created',
        entity: 'card',
        data: {
          id: 'card_no_event_id'
        }
      };

      const mockWorkspace = {
        _id: 'workspace_gen_id',
        webhookUrl: null
      };

      const mockHandlerResult = {
        workspace: 'workspace_gen_id',
        card: { id: 'card_no_event_id' }
      };

      const mockWebhookEvent = {
        _id: 'webhook_event_gen',
        workspaceId: mockWorkspace._id
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue(mockHandlerResult);
      (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
      (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(WebhookRepository.createIntegrationWebhookEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventId: expect.stringMatching(/^graph_\d+$/)
        })
      );
    });
  });

  describe('Provider field injection', () => {
    it('should inject provider field into forwarded webhook data', async () => {
      // Arrange
      const mockEventData = {
        event_type: 'account.credit',
        event_id: 'evt_provider',
        entity: 'transaction',
        data: {
          id: 'txn_123',
          amount: 1000
        }
      };

      const mockWorkspace = {
        _id: 'workspace_provider',
        webhookUrl: 'https://example.com/webhook'
      };

      const mockHandlerResult = {
        workspace: 'workspace_provider',
        transaction: {
          id: 'txn_123',
          amount: 1000
        },
        account: {
          id: 'acc_123'
        }
      };

      const mockWebhookEvent = {
        _id: 'webhook_event_provider',
        workspaceId: mockWorkspace._id
      };

      mockRequest = {
        body: mockEventData
      };

      (handleGraphWebhookEvent as jest.Mock).mockResolvedValue(mockHandlerResult);
      (getWorkspaceById as jest.Mock).mockResolvedValue(mockWorkspace);
      (WebhookRepository.createIntegrationWebhookEvent as jest.Mock).mockResolvedValue(mockWebhookEvent);
      (WebhookRepository.updateIntegrationWebhookEvent as jest.Mock).mockResolvedValue({});

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: async () => 'OK'
      }) as jest.Mock;

      // Act
      await handleGraphWebhook(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        mockWorkspace.webhookUrl,
        expect.objectContaining({
          body: JSON.stringify({
            transaction: mockHandlerResult.transaction,
            account: mockHandlerResult.account,
            provider: IntegrationProvider.Graph
          })
        })
      );
    });
  });
});
