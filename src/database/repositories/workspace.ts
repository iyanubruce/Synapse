import Workspace, { WorkspaceAttributes } from '../models/workspace';

export async function createWorkspace(data: Partial<WorkspaceAttributes>) {
  const workspace = await Workspace.create(data);
  return workspace;
}
