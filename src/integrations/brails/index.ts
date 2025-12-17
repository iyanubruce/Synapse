import BrailRequests from './requests';

export default class BrailIntegration {
  public BrailRequests: BrailRequests;

  public constructor() {
    this.BrailRequests = new BrailRequests();
  }
}
