import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, TextInput, Linking, Alert } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { PurbankColors } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageToggle from '../../components/LanguageToggle';
import { mockApi } from '../../services/mockApi';

export default function RegistrationCodeScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { vertragsnummer } = useLocalSearchParams<{ vertragsnummer: string }>();
  const [registrationCode, setRegistrationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isFormValid = registrationCode.trim().length === 10;

  const handleContinue = async () => {
    if (!isFormValid || !vertragsnummer) return;

    setIsLoading(true);
    
    try {
      const response = await mockApi.registrationStart({
        vertragsnummer,
        registrationCode,
      });

      if (response.success) {
        // Navigate to email verification with token
        router.push({
          pathname: '/registration/verify',
          params: { 
            emailVerifyToken: response.emailVerifyToken,
            vertragsnummer,
          }
        });
      } else {
        Alert.alert(t('error'), t('registrationFailed'));
      }
    } catch (error) {
      console.error('Registration start error:', error);
      Alert.alert(t('error'), t('networkError'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton} 
          accessibilityLabel="Back button" 
          accessibilityRole="button"
        >
          <FontAwesome5 name="chevron-left" size={24} color={PurbankColors.black} />
        </TouchableOpacity>

        <LanguageToggle position="top-right" />

        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>{t('setup')}</Text>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.formContainer}>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('registrationCode')}</Text>
              <TextInput
                style={styles.input}
                value={registrationCode}
                onChangeText={(text) => {
                  // Only allow alphanumeric and max 10 characters
                  const cleaned = text.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10);
                  setRegistrationCode(cleaned.toUpperCase());
                }}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={10}
                editable={!isLoading}
                autoFocus={true}
                accessibilityLabel={t('registrationCode')}
              />
              <Text style={styles.helperText}>
                {t('registrationCodeHelper')}
              </Text>
            </View>

            <TouchableOpacity 
              style={[styles.buttonPrimary, (!isFormValid || isLoading) && styles.buttonDisabled]}
              onPress={handleContinue}
              disabled={!isFormValid || isLoading}
              accessibilityLabel={t('continueButton')}
              accessibilityRole="button"
            >
              <Text style={styles.buttonPrimaryText}>
                {isLoading ? t('loading') : t('continueButton')}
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
  backButton: {
    position: 'absolute',
    top: 69,
    left: 28,
    zIndex: 10,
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
  buttonDisabled: {
    backgroundColor: PurbankColors.gray,
    opacity: 0.6,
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
});
