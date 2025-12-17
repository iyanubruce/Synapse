import { Types } from 'mongoose';
import ApiLog from '../database/models/api-log';

export const calculateUptime = async (workspaceId: Types.ObjectId): Promise<number> => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const logs = await ApiLog.aggregate([
    {
      $match: {
        workspaceId,
        timestamp: { $gte: sevenDaysAgo }
      }
    },
    {
      $group: {
        _id: '$provider',
        total: { $sum: 1 },
        successful: { $sum: { $cond: [{ $lt: ['$statusCode', 500] }, 1, 0] } }
      }
    }
  ]);

  const avgUptime = logs.length ? (logs.reduce((sum, p) => sum + p.successful / p.total, 0) / logs.length) * 100 : 100;
  return avgUptime;
};
