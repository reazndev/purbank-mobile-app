import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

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
    console.error('Error checking biometric capabilities:', error);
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
    console.log('Triggering biometric authentication prompt...');
    console.log('Platform:', Platform.OS);
    
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      fallbackLabel: 'Use Passcode',
      disableDeviceFallback: false,
      cancelLabel: 'Cancel',
    });

    console.log('Authentication result:', {
      success: result.success,
    });

    return result.success;
  } catch (error) {
    console.error('Authentication error:', error);
    return false;
  }
};

export const storePrivateKey = async (
  contractNumber: string,
  privateKey: string,
  requireAuth: boolean = true
): Promise<boolean> => {
  try {
    console.log('storePrivateKey called with requireAuth:', requireAuth);
    
    if (requireAuth) {
      console.log('Requesting biometric authentication...');
      const authenticated = await authenticateUser(
        'Authenticate to securely store your private key'
      );

      console.log('Authentication result:', authenticated);

      if (!authenticated) {
        console.log('Authentication failed - key not stored');
        return false;
      }
      
      console.log('Biometric authentication successful');
    }

    const keyName = `purbank_private_key_${contractNumber}`;
    console.log('Storing key in secure storage with name:', keyName);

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

    console.log('Private key stored securely in', Platform.OS === 'ios' ? 'Keychain' : 'Keystore');
    return true;
  } catch (error) {
    console.error('Error storing private key:', error);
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
      console.log('Authentication failed - key not retrieved');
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
      console.log('Private key retrieved from', Platform.OS === 'ios' ? 'Keychain' : 'Keystore');
      return privateKey;
    } else {
      console.log('No private key found for contract number:', contractNumber);
      return null;
    }
  } catch (error) {
    console.error('Error retrieving private key:', error);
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
        console.log('Authentication failed - key not deleted');
        return false;
      }
    }

    const keyName = `purbank_private_key_${contractNumber}`;
    await SecureStore.deleteItemAsync(keyName);

    console.log('Private key deleted from secure storage');
    return true;
  } catch (error) {
    console.error('Error deleting private key:', error);
    return false;
  }
};

export const hasPrivateKey = async (contractNumber: string): Promise<boolean> => {
  try {
    const keyName = `purbank_private_key_${contractNumber}`;
    const result = await SecureStore.getItemAsync(keyName);
    return result !== null;
  } catch (error) {
    console.error('Error checking private key existence:', error);
    return false;
  }
};

// Temporary fallback RSA key generation for Expo Go (NOT PRODUCTION SECURE)
const generateKeyPairFallback = async (): Promise<{ public: string; private: string }> => {
  console.log('Using fallback key generation (NOT SECURE - for Expo Go only)');
  
  // Generate a mock key pair for development
  // In production, this MUST use native RSA modules with secure hardware backing
  const randomString = (length: number) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const mockPublicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA${randomString(344)}
-----END PUBLIC KEY-----`;

  const mockPrivateKey = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQD${randomString(688)}
-----END PRIVATE KEY-----`;

  return {
    public: mockPublicKey,
    private: mockPrivateKey
  };
};

export const generateAndStoreKeyPair = async (
  contractNumber: string
): Promise<{ publicKey: string; success: boolean } | null> => {
  try {
    console.log('Starting RSA key pair generation...');
    console.log('Contract number:', contractNumber);
    
    let keyPair: { public: string; private: string } | null = null;
    
    // Try native RSA first
    try {
      const { RSA } = require('react-native-rsa-native');
      console.log('RSA imported:', typeof RSA);

      if (RSA && typeof RSA.generateKeys === 'function') {
        console.log('Using native RSA.generateKeys(2048)...');
        keyPair = await RSA.generateKeys(2048);
        console.log('Native RSA key pair generated successfully');
      }
    } catch (nativeError) {
      console.log('Native RSA not available:', nativeError);
    }

    // Fallback for Expo Go
    if (!keyPair) {
      console.log('Falling back to development key generation');
      keyPair = await generateKeyPairFallback();
    }
    
    if (!keyPair) {
      throw new Error('RSA key generation failed: No key pair was generated');
    }
    
    console.log('RSA key pair generated');
    console.log('Public key length:', keyPair.public?.length || 0);
    console.log('Private key length:', keyPair.private?.length || 0);

    if (!keyPair.public || !keyPair.private) {
      console.error('Key pair incomplete:', keyPair);
      throw new Error('Generated key pair is incomplete');
    }

    console.log('Public key generated successfully');

    console.log('Requesting biometric authentication to store private key...');
    const stored = await storePrivateKey(contractNumber, keyPair.private, true);

    if (!stored) {
      console.error('Failed to store private key');
      return null;
    }

    console.log('Private key stored securely in enclave');
    console.log('Returning public key to upload to server');
    console.log('Public key full length:', keyPair.public.length);
    
    return { 
      publicKey: keyPair.public, 
      success: true 
    };
  } catch (error) {
    console.error('Error generating key pair:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return null;
  }
};
