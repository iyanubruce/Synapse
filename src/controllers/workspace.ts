import ProviderLink from '../database/models/provider-link';
import { Types } from 'mongoose';
import ApiLog from '../database/models/api-log';
import { calculateUptime } from '../helpers/workspace';
export const overview = async (workspaceId: Types.ObjectId) => {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [linkedProviders, apiCalls24h, uptime] = await Promise.all([
    ProviderLink.countDocuments({ workspaceId, status: 'active' }),
    ApiLog.countDocuments({ workspaceId, timestamp: { $gte: twentyFourHoursAgo } }),
    calculateUptime(workspaceId) // as above
  ]);

  return { linkedProviders, apiCalls24h, uptime: Math.round(uptime) };
};
