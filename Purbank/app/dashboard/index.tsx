import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PurbankColors } from '@/constants/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';
import { removeSecureItem } from '../../services/secureAsyncStorage';
import { usePreventBack } from '../../hooks/usePreventBack';

export default function DashboardScreen() {
  usePreventBack();
  const router = useRouter();
  const { t } = useLanguage();

  const handleLogout = async () => {
    try {
      // Clear stored credentials
      await removeSecureItem('contractNumber');
      await removeSecureItem('isLoggedIn');
      router.replace('/');
    } catch (error) {
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <LanguageToggle position="top-right" />

        <View style={styles.headerContainer}>
          <Image 
            source={require('../../assets/images/logo-colored.png')} 
            style={[styles.headerIcon, { width: 30, height: 30 }]} 
            resizeMode="contain"
            accessibilityLabel="Purbank logo"
          />
          <Text style={styles.headerBrandName}>Purbank</Text>
        </View>

        <ScrollView style={styles.contentContainer} contentContainerStyle={styles.contentContainerInner}>
          <Text style={styles.welcomeText}>{t('welcome')}</Text>
          
          <View style={styles.menuGrid}>
            <TouchableOpacity 
              style={[styles.menuItem, styles.fullWidthMenuItem]}
              onPress={() => router.push('/dashboard/authorize')}
              accessibilityLabel={t('authorizeAction')}
              accessibilityRole="button"
            >
              <FontAwesome5 name="qrcode" size={32} color={PurbankColors.black} />
              <Text style={styles.menuItemText}>{t('authorize')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
          accessibilityLabel={t('logout')}
          accessibilityRole="button"
        >
          <FontAwesome5 name="sign-out-alt" size={20} color={PurbankColors.accentDark} />
          <Text style={styles.logoutButtonText}>{t('logout')}</Text>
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
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 10,
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 20,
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
    width: '100%',
  },
  contentContainerInner: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  welcomeText: {
    fontFamily: 'SpecialGothic-Bold',
    fontSize: 24,
    color: PurbankColors.black,
    textAlign: 'center',
    marginBottom: 32,
    textTransform: 'uppercase',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  menuItem: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: PurbankColors.accentLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderRadius: 0,
  },
  fullWidthMenuItem: {
    width: '100%',
    aspectRatio: 2, // Make it wider than tall
  },
  menuItemText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 14,
    color: PurbankColors.black,
    marginTop: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  logoutButtonText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 16,
    color: PurbankColors.accentDark,
    marginLeft: 8,
    textTransform: 'uppercase',
  },
});
