import { WorkspaceAttributes } from '../../database/models/workspace';
import { getAllWorkspaces as getAllWorkspacesRepo } from '../../database/repositories/workspace';
export const getAllWorkspaces = async (query: { page?: number; limit?: number }): Promise<WorkspaceAttributes[]> => {
  // Replace with actual data fetching logic
  const { page, limit } = query;
  const result = await getAllWorkspacesRepo({}, { page, limit });
  return result.data;
};
