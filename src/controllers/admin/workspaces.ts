import { WorkspaceAttributes } from '../../database/models/workspace';
import Workspace from '../../database/models/workspace';

// Use this aggregation function if you need to filter by status efficiently
export const getAllWorkspaces = async (query: {
  page?: string;
  limit?: string;
  status?: string;
  name?: string;
}): Promise<{
  data: (WorkspaceAttributes & { complianceStatus?: string })[];
  page: number;
  hasNextPage: boolean;
}> => {
  const page = query.page ? Math.max(1, parseInt(query.page) || 1) : 1;
  const limit = query.limit ? Math.max(1, parseInt(query.limit) || 100) : 100;

  const skip = (page - 1) * limit;
  const status = query.status;
  const search = query.name;
  const pipeline: any[] = [];

  // Add search filter before lookup if search query is provided
  if (search) {
    pipeline.push({
      $match: {
        name: { $regex: search, $options: 'i' }
      }
    });
  }

  pipeline.push({
    $lookup: {
      from: 'complianceprofiles', // Must be your physical collection name
      localField: '_id',
      foreignField: 'workspaceId',
      as: 'complianceProfile'
    }
  });

  pipeline.push({ $unwind: { path: '$complianceProfile', preserveNullAndEmptyArrays: true } });

  if (status) {
    pipeline.push({ $match: { 'complianceProfile.status': status } });
  }

  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: limit + 1 }); // Fetch one extra to check for next page

  const result = await Workspace.aggregate(pipeline).exec();

  const hasNextPage = result.length > limit;
  const data = result.slice(0, limit).map((workspace: any) => {
    // Extract the complianceProfile object, and capture all other properties in 'restOfWorkspace'
    const { complianceProfile, ...restOfWorkspace } = workspace;

    return {
      ...restOfWorkspace, // Spread only the properties *without* complianceProfile
      complianceStatus: complianceProfile?.status || 'unknown' // Add the single status field
    };
  });

  return {
    data,
    page,
    hasNextPage
  };
};
