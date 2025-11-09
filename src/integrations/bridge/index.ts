import BridgeRequests from './requests';

export default class BrailIntegration {
  public BrailRequests: BridgeRequests;

  public constructor() {
    this.BrailRequests = new BridgeRequests();
  }
}
