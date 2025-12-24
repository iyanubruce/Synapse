// import { BrailCredentials } from '../../interfaces/brails';

// export class BrailCredentialService {
//   public async getCredentials(workspaceId: string): Promise<BrailCredentials> {
//     const workspace = await db.workspace.findUnique({
//       where: { id: workspaceId },
//       select: { brailsBaseUrl: true, brailsSecretKey: true }
//     });

//     if (!workspace || !workspace.brailsBaseUrl || !workspace.brailsSecretKey) {
//       throw new Error(`Brails credentials not configured for workspace: ${workspaceId}`);
//     }

//     return {
//       baseUrl: workspace.brailsBaseUrl,
//       secretKey: workspace.brailsSecretKey
//     };
//   }
// }
