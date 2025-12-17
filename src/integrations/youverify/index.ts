import YouverifyRequests from './requests';

export default class YouverifyIntegration {
  public YouverifyRequests: YouverifyRequests;

  public constructor() {
    this.YouverifyRequests = new YouverifyRequests();
  }
}
