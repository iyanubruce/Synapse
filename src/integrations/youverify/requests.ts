import YouverifyBase from './common';
import { verifyBusinessData } from './interfaces';
export default class YouverifyRequests extends YouverifyBase {
  protected youverify: YouverifyBase | undefined;

  public verifyBusiness = async (data: verifyBusinessData) => {
    const response = await this.makeRequest({
      url: '/v2/api/verifications/global/company-advance-check',
      method: 'POST',
      data
    });

    return response.data;
  };
}
