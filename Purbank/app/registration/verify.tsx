import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, TextInput, Linking, Alert, ActivityIndicator, Animated } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { PurbankColors } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageToggle from '../../components/LanguageToggle';
import { api } from '../../services/api';

export default function EmailVerificationScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { emailVerifyToken, vertragsnummer } = useLocalSearchParams<{ 
    emailVerifyToken: string; 
    vertragsnummer: string;
  }>();
  
  const [emailCode, setEmailCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attemptsRemaining, setAttemptsRemaining] = useState(3);
  const [canResend, setCanResend] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(30);
  const [hasResent, setHasResent] = useState(false);
  const [showProcessing, setShowProcessing] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const isFormValid = emailCode.trim().length === 8 && /^\d+$/.test(emailCode);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendCountdown]);

  const handleVerify = async () => {
    if (!isFormValid || !emailVerifyToken) return;

    setIsLoading(true);
    
    try {
      const response = await api.verifyEmail({
        emailVerifyToken,
        emailCode,
      });

      console.log('📧 Verify response:', response);

      if (response.success && response.completeToken) {
        setShowProcessing(true);
        
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]).start();

        setTimeout(() => {
          router.push({
            pathname: '/registration/complete',
            params: { 
              completeToken: response.completeToken,
              vertragsnummer,
            }
          });
        }, 800);
      } else {
        setIsLoading(false);
        const remaining = response.attemptsRemaining ?? 0;
        setAttemptsRemaining(remaining);
        
        if (remaining > 0) {
          Alert.alert(
            t('error'), 
            `${response.message || t('invalidCode')}. ${remaining} ${t('attemptsRemaining')}`
          );
        } else {
          Alert.alert(
            t('error'), 
            t('tooManyAttempts'),
            [
              {
                text: t('startOver'),
                onPress: () => router.replace('/registration/start'),
              }
            ]
          );
        }
      }
    } catch (error) {
      console.error('Email verification error:', error);
      setIsLoading(false);
      Alert.alert(t('error'), t('networkError'));
    }
  };

  const handleResend = async () => {
    if (!canResend || hasResent || !emailVerifyToken) return;

    setIsLoading(true);
    
    try {
      const response = await api.resendEmail({
        emailVerifyToken,
      });

      if (response.success) {
        Alert.alert(t('success'), t('emailResent'));
        setHasResent(true);
        setCanResend(false);
        setResendCountdown(30);
      } else {
        Alert.alert(t('error'), response.message || t('resendFailed'));
      }
    } catch (error) {
      console.error('Resend email error:', error);
      Alert.alert(t('error'), t('networkError'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        <TouchableOpacity 
          onPress={() => {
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
          }} 
          style={styles.cancelButton} 
          accessibilityLabel="Cancel registration" 
          accessibilityRole="button"
        >
          <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
        </TouchableOpacity>

        <LanguageToggle position="top-right" />

        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>{t('emailVerification')}</Text>
          <Text style={styles.headerSubtitle}>{t('emailVerificationHelper')}</Text>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.formContainer}>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('emailCode')}</Text>
              <TextInput
                style={styles.input}
                value={emailCode}
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9]/g, '').slice(0, 8);
                  setEmailCode(cleaned);
                }}
                keyboardType="number-pad"
                maxLength={8}
                editable={!isLoading && attemptsRemaining > 0}
                autoFocus={true}
                accessibilityLabel={t('emailCode')}
              />
              <Text style={styles.helperText}>
                {t('emailCodeHelper')} ({attemptsRemaining} {t('attemptsRemaining')})
              </Text>
            </View>

            <TouchableOpacity 
              style={[styles.buttonPrimary, (!isFormValid || isLoading || attemptsRemaining === 0) && styles.buttonDisabled]}
              onPress={handleVerify}
              disabled={!isFormValid || isLoading || attemptsRemaining === 0}
              accessibilityLabel={t('verify')}
              accessibilityRole="button"
            >
              <Text style={styles.buttonPrimaryText}>
                {isLoading ? t('loading') : t('verify')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.buttonSecondary, (!canResend || hasResent || isLoading) && styles.buttonDisabled]}
              onPress={handleResend}
              disabled={!canResend || hasResent || isLoading}
              accessibilityLabel={t('resendEmail')}
              accessibilityRole="button"
            >
              <Text style={styles.buttonSecondaryText}>
                {hasResent 
                  ? t('emailResent') 
                  : canResend 
                    ? t('resendEmail') 
                    : `${t('resendEmail')} (${resendCountdown}s)`}
              </Text>
            </TouchableOpacity>

          </View>
        </View>

        <TouchableOpacity 
          style={styles.footerIcon} 
          onPress={() => Linking.openURL('https://purbank.ch/support').catch(err => console.error('Failed to open URL:', err))}
          accessibilityLabel="Support button" 
          accessibilityRole="button"
        >
          <FontAwesome5 name="headset" size={24} color={PurbankColors.accentDark} />
        </TouchableOpacity>

      </View>

      {showProcessing && (
        <Animated.View 
          style={[
            styles.processingOverlay,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          <Animated.View 
            style={[
              styles.processingContainer,
              {
                transform: [{ scale: scaleAnim }],
              }
            ]}
          >
            <View style={styles.iconCircle}>
              <FontAwesome5 name="check" size={48} color={PurbankColors.white} />
            </View>
            <Text style={styles.processingTitle}>{t('verificationSuccess')}</Text>
            <Text style={styles.processingMessage}>{t('preparingRegistration')}</Text>
            <ActivityIndicator size="large" color={PurbankColors.white} style={styles.processingSpinner} />
          </Animated.View>
        </Animated.View>
      )}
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
    padding: 24,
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
    marginTop: 40,
  },
  headerTitle: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 26,
    color: PurbankColors.black,
    textAlign: 'center',
    marginBottom: 12,
  },
  headerSubtitle: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: PurbankColors.accentDark,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: PurbankColors.black,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: PurbankColors.gray,
    paddingVertical: 12,
    paddingHorizontal: 4,
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 16,
    color: PurbankColors.black,
  },
  helperText: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 12,
    color: PurbankColors.accentDark,
    marginTop: 6,
  },
  buttonPrimary: {
    backgroundColor: PurbankColors.black,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 16,
  },
  buttonPrimaryText: {
    color: PurbankColors.white,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: PurbankColors.black,
  },
  buttonSecondaryText: {
    color: PurbankColors.black,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  buttonDisabled: {
    backgroundColor: PurbankColors.gray,
    opacity: 0.6,
    borderColor: PurbankColors.gray,
  },
  footerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: PurbankColors.accentLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(29, 29, 29, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  processingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: PurbankColors.black,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 3,
    borderColor: PurbankColors.white,
  },
  processingTitle: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 24,
    color: PurbankColors.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  processingMessage: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 16,
    color: PurbankColors.accentLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  processingSpinner: {
    marginTop: 12,
  },
});