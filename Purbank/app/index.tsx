import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Link } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { PurbankColors } from '@/constants/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';

export default function WelcomeScreen() {
  const { t } = useLanguage();
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <LanguageToggle position="top-right" />
        
        <View style={styles.logoContainer}>
          {/* placeholder for logo */}
          <FontAwesome5 name="university" size={100} color={PurbankColors.black} accessibilityLabel="Purbank logo" />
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