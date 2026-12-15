import { timingSafeEqual } from 'node:crypto';
import { gatewayConfig } from './config';
import { MetaProvider } from './types';

export function verifyMetaChallenge(
  provider: MetaProvider,
  query: URLSearchParams,
): string | null {
  const mode = query.get('hub.mode');
  const token = query.get('hub.verify_token');
  const challenge = query.get('hub.challenge');

  if (!challenge || mode !== 'subscribe') {
    return null;
  }

  const expectedToken =
    provider === 'messenger'
      ? gatewayConfig().messengerVerifyToken
      : provider === 'instagram'
        ? gatewayConfig().instagramVerifyToken
        : gatewayConfig().whatsappVerifyToken;

  if (!expectedToken || !token || !safeEqual(token, expectedToken)) {
    return null;
  }

  return challenge;
}

// Constant-time, as the API compares it (GW-04).
function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, 'utf8');
  const right = Buffer.from(b, 'utf8');
  return left.length === right.length && timingSafeEqual(left, right);
}
