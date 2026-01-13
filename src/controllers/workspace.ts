import ProviderLink from '../database/models/provider-link';
import { Types } from 'mongoose';
import ApiLog from '../database/models/api-log';
import { calculateUptime } from '../helpers/workspace';
import { updateWorkspace } from '../database/repositories/workspace';
import { BadGatewayError } from '../errors';
import Wallet from '../database/models/financial-account';
import { getWorkspaceById } from '../database/repositories/workspace';

export const overview = async (workspaceId: Types.ObjectId) => {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [linkedProviders, apiCalls24h, uptime] = await Promise.all([
    ProviderLink.countDocuments({ workspaceId, status: 'active' }),
    ApiLog.countDocuments({ workspaceId, timestamp: { $gte: twentyFourHoursAgo } }),
    calculateUptime(workspaceId) // as above
  ]);

  const wallet = await Wallet.findOne({ workspaceId, currency: 'USD' });
  return { linkedProviders, apiCalls24h, uptime: Math.round(uptime), walletBalance: wallet ? wallet.balance : 0 };
};

export const handleWebhookSubmission = async (
  workspaceId: Types.ObjectId,
  payload: { environment: 'sandbox' | 'production'; webhookUrl: string }
) => {
  const { webhookUrl } = payload;

  // Validate webhook URL
  if (!webhookUrl || typeof webhookUrl !== 'string') {
    throw new Error('Webhook URL is required');
  }

  // Check if URL is valid
  let url: URL;
  try {
    url = new URL(webhookUrl);
  } catch (error) {
    throw new Error('Invalid webhook URL format');
  }

  // Ensure URL uses HTTPS
  if (url.protocol !== 'https:') {
    throw new Error('Webhook URL must use HTTPS protocol');
  }

  // Check if hostname is valid (not localhost or IP)
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1') {
    throw new Error('Webhook URL cannot be localhost');
  }
  let result;
  if (payload.environment === 'sandbox') {
    result = await updateWorkspace(workspaceId.toString(), { sandboxWebhookUrl: webhookUrl.trim() });
  } else {
    result = await updateWorkspace(workspaceId.toString(), { webhookUrl: webhookUrl.trim() });
  }
  console.log('result', result);
  if (
    !result ||
    (payload.environment === 'sandbox' ? result.sandboxWebhookUrl !== webhookUrl.trim() : result.webhookUrl !== webhookUrl.trim())
  ) {
    throw new BadGatewayError('Failed to update webhook URL');
  }
  return;
};

export const getWebhookUrls = async (workspaceId: Types.ObjectId) => {
  const workspace = await getWorkspaceById(workspaceId.toString());
  if (!workspace) {
    throw new Error('Workspace not found');
  }

  return {
    sandboxWebhookUrl: workspace.sandboxWebhookUrl || null,
    productionWebhookUrl: workspace.webhookUrl || null
  };
};
