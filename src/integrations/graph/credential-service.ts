// // services/GraphCredentialService.ts
// import { GraphCredentials } from '../../interfaces/graph'; // Define this interface

// export class GraphCredentialService {
//   // This would use your actual DB client (Prisma, TypeORM, etc.)
//   public async getCredentials(workspaceId: string): Promise<GraphCredentials> {
//     // 🔒 Add validation: ensure workspace exists and is active
//     const workspace = await db.workspace.findUnique({
//       where: { id: workspaceId },
//       select: { graphBaseUrl: true, graphSecretKey: true }
//     });

//     if (!workspace || !workspace.graphBaseUrl || !workspace.graphSecretKey) {
//       throw new Error(`Graph credentials not configured for workspace: ${workspaceId}`);
//     }

//     return {
//       baseUrl: workspace.graphBaseUrl,
//       secretKey: workspace.graphSecretKey
//     };
//   }
// }
