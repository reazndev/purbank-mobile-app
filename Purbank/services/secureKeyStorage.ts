import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

function convertPKCS1ToX509(pkcs1Base64: string): string {
  try {
    // Decode PKCS#1 key from base64
    const pkcs1Bytes = atob(pkcs1Base64);
    const pkcs1Array = new Uint8Array(pkcs1Bytes.length);
    for (let i = 0; i < pkcs1Bytes.length; i++) {
      pkcs1Array[i] = pkcs1Bytes.charCodeAt(i);
    }
    
    // X.509 SubjectPublicKeyInfo = AlgorithmIdentifier + BIT STRING containing PKCS#1 key
    // AlgorithmIdentifier for RSA: 30 0d 06 09 2a 86 48 86 f7 0d 01 01 01 05 00
    const algorithmIdentifier = new Uint8Array([
      0x30, 0x0d,                                           // SEQUENCE (13 bytes)
      0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01,  // OID rsaEncryption
      0x05, 0x00                                            // NULL
    ]);
    
    // Wrap PKCS#1 key in a BIT STRING
    // BIT STRING = 03 <length> 00 <data>
    const bitStringHeader = new Uint8Array([0x03]);
    const bitStringLength = encodeDERLength(pkcs1Array.length + 1); // +1 for unused bits byte
    const unusedBits = new Uint8Array([0x00]); // 0 unused bits
    
    // Calculate total X.509 structure length
    const totalContentLength = 
      algorithmIdentifier.length + 
      bitStringHeader.length + 
      bitStringLength.length + 
      unusedBits.length + 
      pkcs1Array.length;
    
    // Build X.509 SEQUENCE
    const x509Header = new Uint8Array([0x30]); // SEQUENCE tag
    const x509Length = encodeDERLength(totalContentLength);
    
    // Concatenate all parts
    const x509Array = new Uint8Array(
      x509Header.length + 
      x509Length.length + 
      totalContentLength
    );
    
    let offset = 0;
    x509Array.set(x509Header, offset);
    offset += x509Header.length;
    x509Array.set(x509Length, offset);
    offset += x509Length.length;
    x509Array.set(algorithmIdentifier, offset);
    offset += algorithmIdentifier.length;
    x509Array.set(bitStringHeader, offset);
    offset += bitStringHeader.length;
    x509Array.set(bitStringLength, offset);
    offset += bitStringLength.length;
    x509Array.set(unusedBits, offset);
    offset += unusedBits.length;
    x509Array.set(pkcs1Array, offset);
    
    // Encode to base64
    let binary = '';
    for (let i = 0; i < x509Array.length; i++) {
      binary += String.fromCharCode(x509Array[i]);
    }
    return btoa(binary);
  } catch (error) {
    return pkcs1Base64;
  }
}

function encodeDERLength(length: number): Uint8Array {
  if (length < 128) {
    // Short form
    return new Uint8Array([length]);
  } else {
    // Long form
    const lengthBytes: number[] = [];
    let remaining = length;
    while (remaining > 0) {
      lengthBytes.unshift(remaining & 0xff);
      remaining = remaining >> 8;
    }
    return new Uint8Array([0x80 | lengthBytes.length, ...lengthBytes]);
  }
}

export interface BiometricCapabilities {
  isAvailable: boolean;
  hasHardware: boolean;
  isEnrolled: boolean;
  supportedTypes: string[];
}

export const checkBiometricCapabilities = async (): Promise<BiometricCapabilities> => {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

    return {
      isAvailable: hasHardware && isEnrolled,
      hasHardware,
      isEnrolled,
      supportedTypes: supportedTypes.map(type => 
        type === LocalAuthentication.AuthenticationType.FINGERPRINT ? 'Fingerprint' :
        type === LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION ? 'Face ID' :
        type === LocalAuthentication.AuthenticationType.IRIS ? 'Iris' : 'Unknown'
      ),
    };
  } catch (error) {
    return {
      isAvailable: false,
      hasHardware: false,
      isEnrolled: false,
      supportedTypes: [],
    };
  }
};

export const authenticateUser = async (reason: string): Promise<boolean> => {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      fallbackLabel: 'Use Passcode',
      disableDeviceFallback: false,
      cancelLabel: 'Cancel',
    });

    return result.success;
  } catch (error) {
    return false;
  }
};

export const storePrivateKey = async (
  contractNumber: string,
  privateKey: string,
  requireAuth: boolean = true
): Promise<boolean> => {
  try {
    if (requireAuth) {
      const authenticated = await authenticateUser(
        'Authenticate to securely store your private key'
      );

      if (!authenticated) {
        return false;
      }
    }

    const keyName = `purbank_private_key_${contractNumber}`;

    if (Platform.OS === 'ios') {
      await SecureStore.setItemAsync(keyName, privateKey, {
        requireAuthentication: true,
        authenticationPrompt: 'Authenticate to access your private key',
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    } else {
      await SecureStore.setItemAsync(keyName, privateKey, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const retrievePrivateKey = async (
  contractNumber: string,
  reason: string = 'Authenticate to access your private key'
): Promise<string | null> => {
  try {
    const authenticated = await authenticateUser(reason);

    if (!authenticated) {
      return null;
    }

    const keyName = `purbank_private_key_${contractNumber}`;

    const privateKey = Platform.OS === 'ios'
      ? await SecureStore.getItemAsync(keyName, {
          requireAuthentication: true,
          authenticationPrompt: reason,
        })
      : await SecureStore.getItemAsync(keyName);

    if (privateKey) {
      return privateKey;
    } else {
      return null;
    }
  } catch (error) {
    return null;
  }
};

export const deletePrivateKey = async (
  contractNumber: string,
  requireAuth: boolean = true
): Promise<boolean> => {
  try {
    if (requireAuth) {
      const authenticated = await authenticateUser(
        'Authenticate to delete your private key'
      );

      if (!authenticated) {
        return false;
      }
    }

    const keyName = `purbank_private_key_${contractNumber}`;
    await SecureStore.deleteItemAsync(keyName);

    return true;
  } catch (error) {
    return false;
  }
};

export const hasPrivateKey = async (contractNumber: string): Promise<boolean> => {
  try {
    const keyName = `purbank_private_key_${contractNumber}`;
    const result = await SecureStore.getItemAsync(keyName);
    return result !== null;
  } catch (error) {
    return false;
  }
};

export const generateAndStoreKeyPair = async (
  contractNumber: string
): Promise<{ publicKey: string; success: boolean } | null> => {
  try {
    let keyPair: { public: string; private: string } | null = null;
    
    // Use native RSA
    const { RSA } = require('react-native-rsa-native');

    if (RSA && typeof RSA.generateKeys === 'function') {
      keyPair = await RSA.generateKeys(2048);
    } else {
      throw new Error('Native RSA module not available');
    }
    
    if (!keyPair) {
      throw new Error('RSA key generation failed: No key pair was generated');
    }

    if (!keyPair.public || !keyPair.private) {
      throw new Error('Generated key pair is incomplete');
    }

    const stored = await storePrivateKey(contractNumber, keyPair.private, true);

    if (!stored) {
      return null;
    }
    
    // Convert PEM format to base64 X.509 format expected by server
    // Remove PEM headers and ALL whitespace (newlines, spaces, etc)
    let publicKeyBase64 = keyPair.public
      .replace(/-----BEGIN (RSA )?PUBLIC KEY-----/g, '')
      .replace(/-----END (RSA )?PUBLIC KEY-----/g, '')
      .replace(/\s/g, '')  // Remove ALL whitespace including newlines, spaces, tabs
      .trim();
    
    const isPkcs1 = keyPair.public.includes('BEGIN RSA PUBLIC KEY');
    if (isPkcs1) {
      publicKeyBase64 = convertPKCS1ToX509(publicKeyBase64);
    }
    
    return { 
      publicKey: publicKeyBase64, 
      success: true 
    };
  } catch (error) {
    return null;
  }
};
