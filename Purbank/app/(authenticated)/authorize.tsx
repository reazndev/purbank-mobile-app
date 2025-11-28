<<<<<<< Updated upstream:Purbank/app/setup.tsx
=======
import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, Alert, Linking } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { CameraView, Camera } from 'expo-camera';
import { PurbankColors } from '@/constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageToggle from '../../components/LanguageToggle';

export default function SetupScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    getCameraPermissions();
  }, []);

  const getCameraPermissions = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      console.error('Error requesting camera permissions:', error);
      setHasPermission(false);
    }
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    
    // show the scanned data * temporary
    Alert.alert(
      t('qrScanned'),
      `${t('scannedData')}: ${data}`,
      [
        {
          text: t('scanAgain'),
          onPress: () => setScanned(false),
        },
        {
          text: t('confirm'),
          onPress: () => {
            // handle the scanned QR code data
            console.log('QR Code data:', data);
            // navigate or process the data here
          },
        },
      ]
    );
  };

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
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

          <View style={styles.contentContainer}>
            <FontAwesome5 name="camera-slash" size={60} color={PurbankColors.accentDark} style={styles.errorIcon} />
            <Text style={styles.mainText}>{t('noCameraPermission')}</Text>
            <Text style={styles.descriptionText}>{t('cameraPermissionRequired')}</Text>
            
            <TouchableOpacity 
              style={styles.openSettingsButton}
              onPress={() => Linking.openSettings()}
              accessibilityLabel={t('openSettings')}
              accessibilityRole="button"
            >
              <Text style={styles.openSettingsButtonText}>{t('openSettings')}</Text>
            </TouchableOpacity>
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
          <Text style={styles.headerTitle} accessibilityRole="header">{t('scanQRCode')}</Text>
        </View>

        <View style={styles.contentContainer}>
            <View style={styles.cameraContainer} accessible={true} accessibilityLabel={t('qrCodeScanner')} accessibilityHint={t('pointCameraAtQRCode')}>
            <CameraView
              style={styles.camera}
              facing="back"
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              barcodeScannerSettings={{
              barcodeTypes: ['qr'],
              }}
              accessible={false}
            />
            <View style={styles.scannerOverlay} accessibilityElementsHidden={true} importantForAccessibility="no-hide-descendants">
              <View style={styles.scannerFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              </View>
            </View>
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
    marginBottom: 20,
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
  },
  loadingText: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 18,
    marginTop: 20,
    color: PurbankColors.black,
  },
  errorIcon: {
    marginBottom: 24,
  },
  mainText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 22,
    color: PurbankColors.black,
    textAlign: 'center',
    marginBottom: 16,
  },
  descriptionText: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 16,
    color: PurbankColors.accentDark,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  cameraContainer: {
    width: '100%',
    flex: 1,
    maxHeight: 600,
    borderRadius: 0,
    overflow: 'hidden',
    backgroundColor: PurbankColors.black,
  },
  camera: {
    flex: 1,
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: PurbankColors.white,
    borderWidth: 2,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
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
  openSettingsButton: {
    backgroundColor: PurbankColors.black,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 30,
  },
  openSettingsButtonText: {
    color: PurbankColors.white,
    fontSize: 16,
    fontFamily: 'SpecialGothic-Medium',
    textAlign: 'center',
  },
});
>>>>>>> Stashed changes:Purbank/app/(authenticated)/authorize.tsx
