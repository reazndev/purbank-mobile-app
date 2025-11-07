import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Link } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';

const colors = {
  black: '#1D1D1D',
  gray: '#BFBFBF',
  white: '#EFEFEF',
  accentLight: '#A5B3BA',
  accentDark: '#5A7684',
};

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <View style={styles.logoContainer}>
          {/* placeholder for logo */}
          <FontAwesome5 name="university" size={100} color={colors.black} accessibilityLabel="Purbank logo" />
          <Text style={styles.brandName}>Purbank</Text>
        </View>

        <View style={styles.actionContainer}>

          <Link href="/setup" asChild accessibilityRole="button">
            <TouchableOpacity style={styles.buttonPrimary}>
              <Text style={styles.buttonPrimaryText}>Setup</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/login" asChild accessibilityRole="button">
            <TouchableOpacity style={styles.buttonSecondary}>
              <Text style={styles.buttonSecondaryText}>Log in from another device</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/register" style={styles.textLink}>
            Create account
          </Link>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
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
    fontWeight: '600',
    color: colors.black,
    marginTop: 16,
  },
  actionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.black,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonPrimaryText: {
    color: colors.white,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderColor: colors.accentDark,
    borderWidth: 1,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonSecondaryText: {
    color: colors.accentDark,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
  },
  textLink: {
    color: colors.accentDark,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Regular',
  },
});