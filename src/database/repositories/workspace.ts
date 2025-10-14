import Workspace, { WorkspaceAttributes } from '../models/workspace';
import { WorkspaceAttributes as WorkspaceAttributesInterface } from '../../interfaces/workspace';
import { ClientSession } from 'mongoose';

export async function createWorkspace(data: WorkspaceAttributesInterface, session?: ClientSession): Promise<WorkspaceAttributes> {
  const newWorkspace = new Workspace(data);
  return session ? await newWorkspace.save({ session }) : await newWorkspace.save();
}
