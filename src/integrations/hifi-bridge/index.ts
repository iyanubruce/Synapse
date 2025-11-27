import HifiBridgeRequests from './requests';

export default class hifiBridgeIntegration {
  public HifiBridgeRequests: HifiBridgeRequests;

  public constructor() {
    this.HifiBridgeRequests = new HifiBridgeRequests();
  }
}
