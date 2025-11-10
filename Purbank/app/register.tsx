import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, Linking } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PurbankColors } from '../constants/theme';

export default function RegisterScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Back button" accessibilityRole="button">
          <FontAwesome5 name="chevron-left" size={24} color={PurbankColors.black} />
        </TouchableOpacity>

        {/* add logo */}
        <View style={styles.headerContainer}>
          <FontAwesome5 name="university" size={30} color={PurbankColors.black} style={styles.headerIcon} accessibilityLabel="Purbank logo"/>
          <Text style={styles.headerBrandName}>Purbank</Text>
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.mainText} accessibilityLabel="Interest text">
            Vielen Dank für Ihr Interesse an {''}
            <Text style={styles.mediumText}>Purbank</Text>
            .
          </Text>

          <Text style={[styles.mainText, styles.instructionText]} accessibilityLabel="Visit text">
            Zum Konto eröffnen {'\n'}bitte die nächste Filiale besuchen.
          </Text>
        </View>

        <TouchableOpacity style={styles.footerIcon} onPress={() => Linking.openURL('https://purbank.ch/support').catch(err => console.error('Failed to open URL:', err))} accessibilityLabel="Support button" accessibilityRole="button">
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