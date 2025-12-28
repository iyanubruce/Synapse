import Workspace, { WorkspaceAttributes } from '../models/workspace';
import { WorkspaceAttributes as WorkspaceAttributesInterface } from '../../interfaces/workspace';
import { ClientSession } from 'mongoose';

export async function createWorkspace(data: WorkspaceAttributesInterface, session?: ClientSession): Promise<WorkspaceAttributes> {
  const newWorkspace = new Workspace(data);
  return session ? await newWorkspace.save({ session }) : await newWorkspace.save();
}
export async function updateWorkspace(
  id: string,
  data: Partial<WorkspaceAttributes>,
  session?: ClientSession
): Promise<WorkspaceAttributes | null> {
  const options = session ? { session, new: true } : { new: true };
  return await Workspace.findByIdAndUpdate(id, data, options);
}
export async function getWorkspaceById(
  id: string,
  session?: ClientSession
): Promise<WorkspaceAttributes | null> {
  const query = Workspace.findById(id);
  if (session) query.session(session);
  return await query.exec();
}
export async function getAllWorkspaces(
  filters: Partial<WorkspaceAttributesInterface> = {},
  opts: { session?: ClientSession; page?: number; limit?: number } = {}
): Promise<{
  data: WorkspaceAttributes[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const page = Math.max(1, opts.page ?? 1);
  const limit = Math.max(1, opts.limit ?? 10);
  const skip = (page - 1) * limit;

  const query = Workspace.find(filters).skip(skip).limit(limit);
  if (opts.session) query.session(opts.session);

  const [data, total] = await Promise.all([
    query.exec() as Promise<WorkspaceAttributes[]>,
    ((): Promise<number> => {
      const countQuery = Workspace.countDocuments(filters);
      if (opts.session) countQuery.session(opts.session);
      return countQuery.exec();
    })()
  ]);

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}
