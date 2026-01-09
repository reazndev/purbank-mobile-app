import { retrievePrivateKey } from './secureKeyStorage';

/**
 * Signs a message with the user's private key stored in secure enclave
 * Format for server: {PREFIX}mobileVerifyCode|base64Signature
 * Prefixes: {REQUEST}, {APPROVE}, {REJECT}
 */
export const signMessage = async (
  contractNumber: string,
  message: string
): Promise<string> => {
  try {
    // Retrieve private key from secure storage
    const privateKey = await retrievePrivateKey(
      contractNumber,
      'Authenticate to sign authorization request'
    );
    
    if (!privateKey) {
      throw new Error('Private key not found or authentication failed');
    }
    
    let signatureBase64: string;
    
    // Use native RSA signing
    const { RSA } = require('react-native-rsa-native');
    
    if (RSA && typeof RSA.signWithAlgorithm === 'function') {
      // Use signWithAlgorithm to specify SHA256withRSA (backend expects this, not SHA512withRSA)
      signatureBase64 = await RSA.signWithAlgorithm(message, privateKey, 'SHA256withRSA');
    } else if (RSA && typeof RSA.sign === 'function') {
      signatureBase64 = await RSA.sign(message, privateKey);
    } else {
      throw new Error('Native RSA module not available');
    }
    
    // Clean up signature: remove any newlines or whitespace
    signatureBase64 = signatureBase64.replace(/\n/g, '').replace(/\r/g, '').trim();
    
    // Return in format expected by server: message|signature
    const signedMessage = `${message}|${signatureBase64}`;
    
    return signedMessage;
  } catch (error) {
    throw error;
  }
};

/**
 * Creates a signed REQUEST message to get authorization details
 */
export const createSignedRequest = async (
  contractNumber: string,
  mobileVerifyCode: string
): Promise<string> => {
  const message = `{REQUEST}${mobileVerifyCode}`;
  return signMessage(contractNumber, message);
};

/**
 * Creates a signed APPROVE message to approve an authorization
 */
export const createSignedApproval = async (
  contractNumber: string,
  mobileVerifyCode: string
): Promise<string> => {
  const message = `{APPROVE}${mobileVerifyCode}`;
  return signMessage(contractNumber, message);
};

/**
 * Creates a signed REJECT message to reject an authorization
 */
export const createSignedRejection = async (
  contractNumber: string,
  mobileVerifyCode: string
): Promise<string> => {
  const message = `{REJECT}${mobileVerifyCode}`;
  return signMessage(contractNumber, message);
};
