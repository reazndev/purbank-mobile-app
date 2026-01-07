import { StyleSheet, View, Text, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { CameraView, Camera } from 'expo-camera';
import { PurbankColors } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { createSignedRequest, createSignedApproval, createSignedRejection } from '../../services/crypto';
import { hasPrivateKey, deletePrivateKey } from '../../services/secureKeyStorage';
import { getSecureItem } from '../../services/secureAsyncStorage';
import LanguageToggle from '@/components/LanguageToggle';
import CustomAlert, { AlertButton } from '@/components/ui/CustomAlert';

export default function AuthorizeScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [authDetails, setAuthDetails] = useState<any>(null);
  const [mobileVerifyCode, setMobileVerifyCode] = useState<string | null>(null);
  const [contractNumber, setContractNumber] = useState<string | null>(null);
  const [hasRegisteredDevice, setHasRegisteredDevice] = useState<boolean | null>(null);
  const [hasBackendRegistrationIssue, setHasBackendRegistrationIssue] = useState(false);

  // Custom Alert State
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertButtons, setAlertButtons] = useState<AlertButton[]>([]);
  const [alertType, setAlertType] = useState<'alert' | 'notification'>('alert');

  const showAlert = (title: string, message: string, buttons?: AlertButton[], type: 'alert' | 'notification' = 'alert') => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertButtons(buttons || [{ text: t('ok'), style: 'default' }]);
    setAlertType(type);
    setAlertVisible(true);
  };

  useEffect(() => {
    getCameraPermissions();
    loadContractNumber();
  }, []);

  const getCameraPermissions = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      setHasPermission(false);
    }
  };

  const loadContractNumber = async () => {
    try {
      const storedContractNumber = await getSecureItem('contractNumber');
      if (storedContractNumber) {
        setContractNumber(storedContractNumber);
        
        // Check if device has a registered private key
        const hasKey = await hasPrivateKey(storedContractNumber);
        setHasRegisteredDevice(hasKey);
        
        if (!hasKey) {
          // Device not registered
        }
      } else {
        setHasRegisteredDevice(false);
      }
    } catch (error) {
      setHasRegisteredDevice(false);
    }
  };

  const handleReRegisterDevice = async () => {
    if (!contractNumber) {
      Alert.alert('Error', 'No contract number found. Please log in again.');
      return;
    }

    Alert.alert(
      'Re-register Device',
      'This will delete your current device keys and start a new registration. You will need your registration code. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: async () => {
            try {
              const deleted = await deletePrivateKey(contractNumber, true);
              
              if (deleted) {
                setHasRegisteredDevice(false);
                setHasBackendRegistrationIssue(false);
                
                Alert.alert(
                  'Keys Deleted',
                  'Your old device keys have been removed. You will now be directed to complete registration again.',
                  [{ text: 'OK', onPress: () => router.replace('/registration/start') }]
                );
              } else {
                Alert.alert('Error', 'Failed to delete old keys. Please try again.');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to clear device registration. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (scanned || isProcessing) return;
    
    setScanned(true);
    setIsProcessing(true);
    setMobileVerifyCode(data);

    if (!contractNumber) {
      showAlert(
        t('error'),
        t('contractNumberNotFound'),
        [{ text: t('ok'), onPress: () => router.replace('/') }]
      );
      setIsProcessing(false);
      return;
    }

    try {
      // Step 1: Sign the mobile verify code with {REQUEST} prefix
      const signedRequest = await createSignedRequest(contractNumber, data);
      
      // Step 2: Request authorization details from server
      const details = await api.requestAuthorization(signedRequest);
      
      setAuthDetails(details);
      setIsProcessing(false);
      
    } catch (error) {
      let errorTitle = t('error');
      let errorMessage = error instanceof Error ? error.message : t('failedToProcessAuthorization');
      let errorButtons: any[] = [{ text: t('ok'), onPress: handleScanAgain }];
      
      // Check if this is a 403 error (backend doesn't recognize device)
      if (errorMessage.includes('403') || errorMessage.includes('Invalid or expired mobile-verify')) {
        setHasBackendRegistrationIssue(true);
        errorTitle = t('deviceRegistrationInvalid');
        errorMessage = t('deviceRegistrationInvalidMessage');
        errorButtons = [
          { text: t('reRegisterDevice'), onPress: () => handleReRegisterDevice() },
          { text: t('cancel'), onPress: handleScanAgain, style: 'cancel' }
        ];
      } else if (errorMessage.includes('device registration') || errorMessage.includes('not found')) {
        errorTitle = t('deviceNotRegistered');
        errorMessage = t('deviceNotRegisteredMessage');
        errorButtons = [
          { text: t('goToSetup'), onPress: () => router.replace('/registration/start') },
          { text: t('cancel'), onPress: handleScanAgain, style: 'cancel' }
        ];
      }
      
      showAlert(errorTitle, errorMessage, errorButtons);
      setIsProcessing(false);
    }
  };

  const handleApprove = async () => {
    if (!contractNumber || !mobileVerifyCode) {
      showAlert(t('error'), t('missingRequiredData'));
      return;
    }

    setIsProcessing(true);

    try {
      // Sign the mobile verify code with {APPROVE} prefix
      const signedApproval = await createSignedApproval(contractNumber, mobileVerifyCode);
      
      // Send approval to server
      const result = await api.approveAuthorization(signedApproval);
      
      showAlert(
        t('success'),
        t('authorizationApproved'),
        [], 
        'notification'
      );
      
      setTimeout(() => {
        router.back();
      }, 1500);
      
    } catch (error) {
      showAlert(
        t('error'),
        error instanceof Error ? error.message : t('failedToApprove'),
        [{ text: t('ok'), onPress: handleScanAgain }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!contractNumber || !mobileVerifyCode) {
      showAlert(t('error'), t('missingRequiredData'));
      return;
    }

    setIsProcessing(true);

    try {
      // Sign the mobile verify code with {REJECT} prefix
      const signedRejection = await createSignedRejection(contractNumber, mobileVerifyCode);
      
      // Send rejection to server
      const result = await api.rejectAuthorization(signedRejection);
      
      showAlert(
        t('rejected'),
        t('authorizationRejected'),
        [],
        'notification'
      );

      setTimeout(() => {
        router.back();
      }, 1500);
      
    } catch (error) {
      showAlert(
        t('error'),
        error instanceof Error ? error.message : t('failedToReject'),
        [{ text: t('ok'), onPress: handleScanAgain }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleScanAgain = () => {
    setScanned(false);
    setIsProcessing(false);
    setAuthDetails(null);
    setMobileVerifyCode(null);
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

        {/* Show warning if device not registered or has backend issues */}
        {(hasRegisteredDevice === false || hasBackendRegistrationIssue) && (
          <View style={styles.warningBanner}>
            <FontAwesome5 name="exclamation-triangle" size={20} color="#F44336" />
            <View style={styles.warningTextContainer}>
              <Text style={styles.warningTitle}>
                {hasBackendRegistrationIssue ? 'Registration Invalid' : 'Device Not Registered'}
              </Text>
              <Text style={styles.warningMessage}>
                {hasBackendRegistrationIssue 
                  ? 'Your device registration is outdated. Please re-register to continue.'
                  : 'This device needs to complete registration to approve actions.'}
              </Text>
              <TouchableOpacity 
                style={styles.warningButton}
                onPress={() => hasBackendRegistrationIssue ? handleReRegisterDevice() : router.replace('/registration/start')}
              >
                <Text style={styles.warningButtonText}>
                  {hasBackendRegistrationIssue ? 'Re-register Device' : 'Register Now'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Show authorization details if available */}
        {authDetails ? (
          <ScrollView style={styles.detailsScrollView} contentContainerStyle={styles.detailsContainer}>
            <View style={styles.headerContainer}>
              <FontAwesome5 name="shield-alt" size={48} color={PurbankColors.accentDark} />
              <Text style={styles.headerTitle}>{t('authorizationRequest')}</Text>
            </View>

            <View style={styles.detailsCard}>
              <Text style={styles.detailLabel}>{t('actionType')}:</Text>
              <Text style={styles.detailValue}>{authDetails.actionType || authDetails.type || 'LOGIN'}</Text>

              {(authDetails.ipAddress || authDetails['ip-address']) && (
                <>
                  <Text style={styles.detailLabel}>{t('ipAddress')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.ipAddress || authDetails['ip-address']}</Text>
                </>
              )}

              {(authDetails.ipLocation || authDetails['ip-location']) && (
                <>
                  <Text style={styles.detailLabel}>{t('ipLocation')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.ipLocation || authDetails['ip-location']}</Text>
                </>
              )}

              {authDetails.deviceId && (
                <>
                  <Text style={styles.detailLabel}>{t('deviceId')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.deviceId}</Text>
                </>
              )}

              {authDetails.contractNumber && (
                <>
                  <Text style={styles.detailLabel}>{t('contractNumber')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.contractNumber}</Text>
                </>
              )}

              {authDetails.memberContractNumber && (
                <>
                  <Text style={styles.detailLabel}>{t('memberContractNumber')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.memberContractNumber}</Text>
                </>
              )}

              {(authDetails.role || authDetails.memberRole) && (
                <>
                  <Text style={styles.detailLabel}>{t('role')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.role || authDetails.memberRole}</Text>
                </>
              )}

              {authDetails.timestamp && (
                <>
                  <Text style={styles.detailLabel}>{t('requestedAt')}:</Text>
                  <Text style={styles.detailValue}>{new Date(authDetails.timestamp).toLocaleString()}</Text>
                </>
              )}

              {authDetails.amount && (
                <>
                  <Text style={styles.detailLabel}>{t('amount')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.amount} {authDetails.currency}</Text>
                </>
              )}

              {authDetails.to && (
                <>
                  <Text style={styles.detailLabel}>{t('recipient')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.to}</Text>
                </>
              )}

              {authDetails.message && (
                <>
                  <Text style={styles.detailLabel}>{t('message')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.message}</Text>
                </>
              )}

              {authDetails.note && (
                <>
                  <Text style={styles.detailLabel}>{t('note')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.note}</Text>
                </>
              )}

              {authDetails.executionDate && (
                <>
                  <Text style={styles.detailLabel}>{t('executionDate')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.executionDate}</Text>
                </>
              )}

              {authDetails.description && (
                <>
                  <Text style={styles.detailLabel}>{t('description')}:</Text>
                  <Text style={styles.detailValue}>{authDetails.description}</Text>
                </>
              )}
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={handleApprove}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color={PurbankColors.white} />
                ) : (
                  <>
                    <FontAwesome5 name="check" size={20} color={PurbankColors.white} />
                    <Text style={styles.approveButtonText}>{t('approve')}</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={handleReject}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color={PurbankColors.black} />
                ) : (
                  <>
                    <FontAwesome5 name="times" size={20} color={PurbankColors.black} />
                    <Text style={styles.rejectButtonText}>{t('reject')}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.scanAgainButton}
              onPress={handleScanAgain}
              disabled={isProcessing}
            >
              <Text style={styles.scanAgainButtonText}>Scan Again</Text>
            </TouchableOpacity>
          </ScrollView>
        ) : (
          <>
            <View style={styles.headerContainer}>
              <Text style={styles.headerTitle} accessibilityRole="header">{t('scanQRCode')}</Text>
            </View>

            <View style={styles.contentContainer}>
              {isProcessing ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={PurbankColors.accentDark} />
                  <Text style={styles.loadingText}>Processing...</Text>
                </View>
              ) : (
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
              )}
            </View>
          </>
        )}

        <TouchableOpacity 
          style={styles.footerIcon} 
          onPress={() => Linking.openURL('https://purbank.ch/support').catch(() => {})}
          accessibilityLabel="Support button" 
          accessibilityRole="button"
        >
          <FontAwesome5 name="headset" size={24} color={PurbankColors.accentDark} />
        </TouchableOpacity>

        <CustomAlert 
          visible={alertVisible}
          title={alertTitle}
          message={alertMessage}
          buttons={alertButtons}
          type={alertType}
          onDismiss={() => setAlertVisible(false)}
        />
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
    justifyContent: 'space-between',
  },
  backButton: {
    position: 'absolute',
    top: 59, // Adjusted to match new padding/layout
    left: 28,
    zIndex: 10,
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 0,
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
  detailsScrollView: {
    flex: 1,
    width: '100%',
  },
  detailsContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  detailsCard: {
    backgroundColor: PurbankColors.accentLight,
    borderRadius: 0,
    padding: 20,
    width: '100%',
    marginVertical: 20,
  },
  detailLabel: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 14,
    color: PurbankColors.accentDark,
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 16,
    color: PurbankColors.black,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 0,
    minHeight: 56,
  },
  approveButton: {
    backgroundColor: PurbankColors.accentDark,
  },
  rejectButton: {
    backgroundColor: PurbankColors.gray,
  },
  approveButtonText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 16,
    color: PurbankColors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.05 * 16, // 0.05em equivalent
  },
  rejectButtonText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 16,
    color: PurbankColors.black,
    textTransform: 'uppercase',
    letterSpacing: 0.05 * 16, // 0.05em equivalent
  },
  scanAgainButton: {
    marginTop: 16,
    paddingVertical: 12,
  },
  scanAgainButtonText: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: PurbankColors.accentDark,
    textDecorationLine: 'underline',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  warningBanner: {
    backgroundColor: '#FFF3E0',
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  warningTextContainer: {
    flex: 1,
  },
  warningTitle: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 16,
    color: '#D32F2F',
    marginBottom: 4,
  },
  warningMessage: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: '#5D4037',
    marginBottom: 8,
  },
  warningButton: {
    backgroundColor: '#F44336',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 0,
    alignSelf: 'flex-start',
  },
  warningButtonText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 14,
    color: PurbankColors.white,
  },
});
