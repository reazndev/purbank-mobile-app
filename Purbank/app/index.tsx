import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { PurbankColors } from '@/constants/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';
import { getSecureItem } from '../services/secureAsyncStorage';

export default function WelcomeScreen() {
  const { t } = useLanguage();
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  useEffect(() => {
    checkExistingLogin();
  }, []);

  const checkExistingLogin = async () => {
    try {
      const contractNumber = await getSecureItem('contractNumber');
      if (contractNumber) {
        router.replace('/dashboard');
        return;
      }
    } catch (error) {
    } finally {
      setIsCheckingAuth(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.brandName}>Purbank</Text>
        </View>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <LanguageToggle position="top-right" />
        
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/images/logo-colored.png')} 
            style={{ width: 100, height: 100 }} 
            resizeMode="contain"
            accessibilityLabel="Purbank logo"
          />
          <Text style={styles.brandName}>Purbank</Text>
        </View>

        <View style={styles.actionContainer}>

          <Link href="/registration/start" asChild accessibilityRole="button">
            <TouchableOpacity style={styles.buttonPrimary}>
              <Text style={styles.buttonPrimaryText}>{t('setup')}</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/login" asChild accessibilityRole="button">
            <TouchableOpacity style={styles.buttonSecondary}>
              <Text style={styles.buttonSecondaryText}>{t('loginFromDevice')}</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/register" style={styles.textLink}>
            {t('createAccount')}
          </Link>
        </View>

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
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  brandName: {
    fontSize: 32,
    fontFamily: 'SpecialGothic-Regular',
    color: PurbankColors.black,
    marginTop: 16,
  },
  actionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: PurbankColors.black,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonPrimaryText: {
    color: PurbankColors.white,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderColor: PurbankColors.accentDark,
    borderWidth: 1,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonSecondaryText: {
    color: PurbankColors.accentDark,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  textLink: {
    color: PurbankColors.accentDark,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Regular',
  },
});