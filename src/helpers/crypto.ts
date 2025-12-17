import crypto from 'crypto';

export function encrypt(apiKey: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(apiKey).digest('hex');
}
