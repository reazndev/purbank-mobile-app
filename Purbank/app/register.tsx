import { StyleSheet, View, Text, TouchableOpacity, Linking, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PurbankColors } from '../constants/theme';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageToggle from '../components/LanguageToggle';

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Back button" accessibilityRole="button">
          <FontAwesome5 name="chevron-left" size={24} color={PurbankColors.black} />
        </TouchableOpacity>

        <LanguageToggle position="top-right" />

        {/* add logo */}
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
          <Text style={styles.mainText} accessibilityLabel="Interest text">
            {t('thankYouInterest')} {''}
            <Text style={styles.mediumText}>Purbank</Text>
            .
          </Text>

          <Text style={[styles.mainText, styles.instructionText]} accessibilityLabel="Visit text">
            {t('toOpenAccount')} {'\n'}{t('visitNearestBranch')}
          </Text>
        </View>

        <TouchableOpacity style={styles.footerIcon} onPress={() => Linking.openURL('https://purbank.ch/support').catch(() => {})} accessibilityLabel="Support button" accessibilityRole="button">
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
        paddingHorizontal: 10,
    },
    mainText: {
        fontFamily: 'SpecialGothic-Regular',
        fontSize: 22,
        color: PurbankColors.black,
        textAlign: 'center',
        lineHeight: 36,
        marginBottom: 20,
    },
    mediumText: {
        fontFamily: 'SpecialGothic-Medium',
    },
    instructionText: {
        marginTop: 30,
        fontSize: 21,
        lineHeight: 30,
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