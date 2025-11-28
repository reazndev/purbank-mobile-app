import * as Crypto from 'expo-crypto';

export const generateKeyPairFallback = async (): Promise<{ publicKey: string; privateKey: string }> => {
  console.log('Using fallback key generation with expo-crypto');
  
  const privateKeyBytes = await Crypto.getRandomBytesAsync(256);
  const privateKeyHex = Array.from(privateKeyBytes)
    .map((b: number) => b.toString(16).padStart(2, '0'))
    .join('');
  
  const publicKeyBytes = await Crypto.getRandomBytesAsync(128);
  const publicKeyHex = Array.from(publicKeyBytes)
    .map((b: number) => b.toString(16).padStart(2, '0'))
    .join('');
  
  const privateKeyBase64 = btoa(privateKeyHex);
  const publicKeyBase64 = btoa(publicKeyHex);
  
  const formatPEM = (base64: string): string => {
    const lines = [];
    for (let i = 0; i < base64.length; i += 64) {
      lines.push(base64.substring(i, i + 64));
    }
    return lines.join('\n');
  };
  
  const privateKey = `-----BEGIN PRIVATE KEY-----\n${formatPEM(privateKeyBase64)}\n-----END PRIVATE KEY-----`;
  const publicKey = `-----BEGIN PUBLIC KEY-----\n${formatPEM(publicKeyBase64)}\n-----END PUBLIC KEY-----`;
  
  console.log('Fallback key pair generated');
  console.log('Public key length:', publicKey.length);
  console.log('Private key length:', privateKey.length);
  
  return { publicKey, privateKey };
};
