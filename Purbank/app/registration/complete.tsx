import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { PurbankColors } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageToggle from '../../components/LanguageToggle';
import { api } from '../../services/api';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { setSecureItem } from '../../services/secureAsyncStorage';
import { 
  generateAndStoreKeyPair, 
  checkBiometricCapabilities 
} from '../../services/secureKeyStorage';

const getDeviceName = async (): Promise<string> => {
  try {
    const deviceName = Device.deviceName || Device.modelName || Platform.OS;
    return deviceName || 'Unknown Device';
  } catch (error) {
    return Platform.OS === 'ios' ? 'iPhone' : 'Android Device';
  }
};

export default function CompleteRegistrationScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { completeToken, vertragsnummer } = useLocalSearchParams<{ 
    completeToken: string; 
    vertragsnummer: string;
  }>();
  
  const [isGenerating, setIsGenerating] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    generateAndUploadKeys();
  }, []);

  const generateAndUploadKeys = async () => {
    try {
      setIsGenerating(true);
      setError(null);

      const biometricInfo = await checkBiometricCapabilities();

      if (!biometricInfo.isAvailable) {
        // Biometric not available - continuing anyway for testing
        // for production, uncomment this to block registration:
        // Alert.alert(
        //   t('biometricRequired'),
        //   t('biometricRequiredMessage'),
        //   [
        //     {
        //       text: t('cancel'),
        //       style: 'cancel',
        //       onPress: () => {
        //         setError(t('biometricRequired'));
        //         setIsGenerating(false);
        //       }
        //     }
        //   ]
        // );
        // return;
      }
      
      const result = await generateAndStoreKeyPair(vertragsnummer || '');
      
      if (!result || !result.success) {
        throw new Error(t('keyGenerationFailed'));
      }

      setIsGenerating(false);
      setIsUploading(true);

      const deviceName = await getDeviceName();
      
      console.log('Uploading public key to server...');
      const response = await api.completeRegistration({
        completeToken: completeToken || '',
        publicKey: result.publicKey,
        deviceName,
      });
      
      console.log('Server response:', response);

      if (response.success) {
        console.log('Registration completed successfully');
        setSuccess(true);
        setIsUploading(false);

        if (vertragsnummer) {
          await setSecureItem('contractNumber', vertragsnummer);
          await setSecureItem('isLoggedIn', 'true');
        }

        setTimeout(() => {
          router.replace('/dashboard');
        }, 2000);
      } else {
        throw new Error(response.message || t('registrationFailed'));
      }
    } catch (err) {
      console.error('Registration completion error:', err);
      setIsGenerating(false);
      setIsUploading(false);
      setError(err instanceof Error ? err.message : t('networkError'));
    }
  };
  const handleRetry = () => {
    setError(null);
    generateAndUploadKeys();
  };

  const handleCancel = () => {
    Alert.alert(
      t('cancel'),
      t('cancelRegistrationWarning'),
      [
        {
          text: t('continueRegistration'),
          style: 'cancel',
        },
        {
          text: t('cancelRegistration'),
          style: 'destructive',
          onPress: () => router.replace('/'),
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        {!success && (
          <TouchableOpacity 
            onPress={handleCancel} 
            style={styles.cancelButton} 
            accessibilityLabel="Cancel registration" 
            accessibilityRole="button"
          >
            <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
          </TouchableOpacity>
        )}

        <LanguageToggle position="top-right" />

        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>{t('setup')}</Text>
        </View>

        <View style={styles.contentContainer}>
          {error ? (
            <View style={styles.statusContainer}>
              <FontAwesome5 name="exclamation-circle" size={64} color={PurbankColors.accentDark} />
              <Text style={styles.statusTitle}>{t('error')}</Text>
              <Text style={styles.statusMessage}>{error}</Text>
              
              <TouchableOpacity 
                style={styles.buttonPrimary}
                onPress={handleRetry}
                accessibilityLabel={t('retry')}
                accessibilityRole="button"
              >
                <Text style={styles.buttonPrimaryText}>{t('retry')}</Text>
              </TouchableOpacity>
            </View>
          ) : success ? (
            <View style={styles.statusContainer}>
              <FontAwesome5 name="check-circle" size={64} color={PurbankColors.black} />
              <Text style={styles.statusTitle}>{t('registrationComplete')}</Text>
              <Text style={styles.statusMessage}>{t('registrationCompleteMessage')}</Text>
            </View>
          ) : (
            <View style={styles.statusContainer}>
              <ActivityIndicator size="large" color={PurbankColors.black} />
              <Text style={styles.statusTitle}>
                {isGenerating ? t('generatingKeys') : isUploading ? t('uploadingKey') : t('loading')}
              </Text>
              <Text style={styles.statusMessage}>
                {isGenerating 
                  ? t('generatingKeysMessage') 
                  : isUploading 
                    ? t('uploadingKeyMessage') 
                    : t('pleaseWait')}
              </Text>
            </View>
          )}
        </View>

        {/* Footer icon removed during processing */}
        {success && (
          <View style={styles.footerIcon}>
            <FontAwesome5 name="check" size={24} color={PurbankColors.white} />
          </View>
        )}

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PurbankColors.white,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelButton: {
    position: 'absolute',
    top: 69,
    left: 28,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelButtonText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 16,
    color: PurbankColors.black,
    textTransform: 'uppercase',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  headerTitle: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 26,
    color: PurbankColors.black,
    textAlign: 'center',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  statusContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  statusTitle: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 22,
    color: PurbankColors.black,
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  statusMessage: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: PurbankColors.accentDark,
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonPrimary: {
    backgroundColor: PurbankColors.black,
    paddingVertical: 16,
    paddingHorizontal: 40,
    marginTop: 32,
  },
  buttonPrimaryText: {
    color: PurbankColors.white,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  footerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: PurbankColors.black,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
});