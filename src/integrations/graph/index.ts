import GraphRequests from './requests';

export default class GraphIntegration {
  public GraphRequests: GraphRequests;

  public constructor() {
    this.GraphRequests = new GraphRequests();
  }
}

// import { func } from 'joi';
// import GraphRequests from './requests';

// export default class GraphIntegration {
//   private workspaceId: string;

//   constructor(workspaceId: string) {
//     if (!workspaceId) throw new Error('workspaceId is required');
//     this.workspaceId = workspaceId;
//   }

//   // Expose methods directly for cleaner usage
//   public get requests(): GraphRequests {
//     return new GraphRequests(this.workspaceId);
//   }

//   // OR: instantiate once if you'll call multiple methods
//   private _requests: GraphRequests | null = null;
//   public get graphRequests(): GraphRequests {
//     if (!this._requests) {
//       this._requests = new GraphRequests(this.workspaceId);
//     }
//     return this._requests;
//   }
// }

// async function exampleUsage() {
//   const graph = new GraphIntegration('workspaceId');
//   const person = await graph.graphRequests.createPerson({
//     name_first: 'John',
//     name_last: 'Doe',
//     name_other: '',
//     email: 'john.doe@example.com',
//     phone: '1234567890',
//     id_country: 'US',
//     dob: '1990-01-01',
//     id_type: 'passport',
//     id_number: 'A12345678',
//     bank_id_number: 'BID123456',
//     kyc_level: 'basic',
//     address: {
//       line1: '123 Main St',
//       city: 'Anytown',
//       state: 'CA',
//       country: 'US',
//       postal_code: '12345'
//     },
//     background_information: {
//       occupation: 'Engineer'
//     },
//     documents: [
//       {
//         type: 'passport',
//         url: 'https://example.com/documents/passport.jpg'
//       }
//     ]
//   });
// }
