import GraphRequests from './requests';

export default class GraphIntegration {
  public GraphRequests: GraphRequests;

  public constructor() {
    this.GraphRequests = new GraphRequests();
  }
}
