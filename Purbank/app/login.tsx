import { StyleSheet, View, Text, TouchableOpacity, TextInput, Linking, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { PurbankColors } from '../constants/theme';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageToggle from '../components/LanguageToggle';
import { setSecureItem } from '../services/secureAsyncStorage';

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [contractNumber, setContractNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!contractNumber.trim()) {
      setError(t('enterContractNumber'));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Store contract number and login state for persistent session securely
      await setSecureItem('contractNumber', contractNumber.trim());
      await setSecureItem('isLoggedIn', 'true');
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Navigate to authenticated area
      router.replace('/dashboard');
    } catch (err) {
      setError(t('loginFailed'));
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
          <Image 
            source={require('../assets/images/logo-colored.png')} 
            style={[styles.headerIcon, { width: 30, height: 30 }]} 
            resizeMode="contain"
            accessibilityLabel="Purbank logo"
          />
          <Text style={styles.headerBrandName}>Purbank</Text>
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.titleText}>{t('login')}</Text>
          
          <Text style={styles.descriptionText}>
            {t('enterContractNumberToLogin')}
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('contractNumber')}</Text>
            <TextInput
              style={styles.input}
              value={contractNumber}
              onChangeText={(text) => {
                setContractNumber(text);
                setError(null);
              }}
              placeholder="12345678"
              placeholderTextColor={PurbankColors.gray}
              keyboardType="number-pad"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
              accessibilityLabel={t('contractNumber')}
            />
          </View>

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <TouchableOpacity 
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
            accessibilityLabel={t('login')}
            accessibilityRole="button"
          >
            {isLoading ? (
              <ActivityIndicator color={PurbankColors.white} />
            ) : (
              <Text style={styles.loginButtonText}>{t('login')}</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.footerIcon} 
          onPress={() => Linking.openURL('https://purbank.ch/support').catch(() => {})}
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
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
  },
  headerIcon: {
    marginRight: 8,
  },
  headerBrandName: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 24,
    color: PurbankColors.black,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  titleText: {
    fontFamily: 'SpecialGothic-Bold',
    fontSize: 28,
    color: PurbankColors.black,
    textAlign: 'center',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  descriptionText: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 16,
    color: PurbankColors.gray,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 14,
    color: PurbankColors.black,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    width: '100%',
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: PurbankColors.gray,
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 18,
    color: PurbankColors.black,
    paddingHorizontal: 0,
  },
  errorText: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: '#c00',
    textAlign: 'center',
    marginBottom: 16,
  },
  loginButton: {
    backgroundColor: PurbankColors.black,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 16,
  },
  loginButtonDisabled: {
    backgroundColor: PurbankColors.gray,
  },
  loginButtonText: {
    color: PurbankColors.white,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
    textTransform: 'uppercase',
    letterSpacing: 1,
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
