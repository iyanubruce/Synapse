import BridgeRequests from './requests';

export default class BridgeIntegration {
  public BridgeRequests: BridgeRequests;

  public constructor() {
    this.BridgeRequests = new BridgeRequests();
  }
}
