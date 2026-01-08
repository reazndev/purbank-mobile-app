import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'de';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = '@purbank_language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('de');

  useEffect(() => {
    loadLanguagePreference();
  }, []);

  const loadLanguagePreference = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLanguage === 'en' || savedLanguage === 'de') {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      // Error loading language preference
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      setLanguageState(lang);
    } catch (error) {
      // Error saving language preference
    }
  };

  const t = (key: string): string => {
    const translation = translations[language][key];
    return translation || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const translations: Record<Language, Record<string, string>> = {
  de: {
    dashboard: 'Dashboard',
    wealth: 'Vermögen',
    transactions: 'Transaktionen',
    analytics: 'Analyse',
    logout: 'Abmelden',
    dark: 'Dunkel',
    light: 'Hell',
    back: 'Zurück',
    close: 'Schließen',
    cancel: 'Abbrechen',
    confirm: 'Bestätigen',
    save: 'Speichern',
    
    setup: 'Einrichten',
    loginFromDevice: 'Anmelden mit Kontonummer',
    createAccount: 'Konto eröffnen',
    
    loginTitle: 'Login',
    contractNumber: 'Vertragsnummer',
    password: 'Passwort',
    loginButton: 'Anmelden',
    newRegistration: 'Neu? Erstanmeldung',
    forgotPassword: 'Passwort vergessen?',
    
    thankYouInterest: 'Vielen Dank für Ihr Interesse an',
    toOpenAccount: 'Zum Konto eröffnen',
    visitNearestBranch: 'bitte die nächste Filiale besuchen.',
    createAccountTitle: 'Konto eröffnen',
    createAccountContent: 'Kontaktieren Sie die nächste Purbank Filiale um ein Konto zu eröffnen!',
    
    supportTitle: 'Support',
    supportContent: 'Benötigen Sie Hilfe? Kontaktieren Sie unser Support-Team für alle Fragen rund um Ihr Purbank Konto. Wir sind gerne für Sie da.',
    phoneLabel: 'Telefon:',
    emailLabel: 'Email:',
    
    viewInEnglish: 'View this page in English',
    viewInGerman: 'Diese Seite auf Deutsch anzeigen',
    selectLanguage: 'Sprache auswählen',
    languageSettings: 'Spracheinstellungen',
    
    welcome: 'Willkommen',
    settings: 'Einstellungen',
    profile: 'Profil',
    account: 'Konto',
    loading: 'Lädt...',
    error: 'Fehler',
    success: 'Erfolg',
    
    scanQRCode: 'QR-Code scannen',
    qrScanned: 'QR-Code gescannt',
    scannedData: 'Gescannte Daten',
    scanAgain: 'Erneut scannen',
    noCameraPermission: 'Keine Kameraberechtigung',
    cameraPermissionRequired: 'Kamerazugriff ist erforderlich, um QR-Codes zu scannen',
    openSettings: 'Einstellungen öffnen',
    qrCodeScanner: 'QR-Code-Scanner',
    pointCameraAtQRCode: 'Richten Sie die Kamera auf einen QR-Code, um ihn zu scannen',
    
    vertragsnummer: 'Vertragsnummer',
    registrationCode: 'Registrierungscode',
    registrationCodeHelper: 'Geben Sie Ihren 10-stelligen Registrierungscode ein',
    continueButton: 'Weiter',
    registrationFailed: 'Registrierung fehlgeschlagen',
    networkError: 'Netzwerkfehler. Bitte versuchen Sie es erneut.',
    
    emailVerification: 'E-Mail-Verifizierung',
    emailVerificationHelper: 'Geben Sie den 8-stelligen Code ein, den wir an Ihre E-Mail gesendet haben',
    emailCode: 'E-Mail-Code',
    emailCodeHelper: 'Geben Sie den 8-stelligen Code ein',
    verify: 'Verifizieren',
    resendEmail: 'E-Mail erneut senden',
    emailResent: 'E-Mail erneut gesendet',
    resendFailed: 'Erneutes Senden fehlgeschlagen',
    attemptsRemaining: 'Versuche übrig',
    tooManyAttempts: 'Zu viele Versuche. Bitte beginnen Sie erneut.',
    startOver: 'Neu starten',
    invalidCode: 'Ungültiger Code',
    cancelRegistration: 'Registrierung abbrechen',
    cancelRegistrationWarning: 'Möchten Sie die Registrierung wirklich abbrechen? Ihr Registrierungscode kann nur einmal verwendet werden.',
    continueRegistration: 'Weiter mit Registrierung',
    
    generatingKeys: 'Schlüssel werden generiert...',
    generatingKeysMessage: 'Bitte warten Sie, während wir Ihre Sicherheitsschlüssel erstellen',
    uploadingKey: 'Öffentlicher Schlüssel wird hochgeladen...',
    uploadingKeyMessage: 'Bitte warten Sie, während wir Ihre Registrierung abschließen',
    registrationComplete: 'Registrierung abgeschlossen',
    registrationCompleteMessage: 'Sie werden zum Dashboard weitergeleitet',
    retry: 'Erneut versuchen',
    pleaseWait: 'Bitte warten...',
    verificationSuccess: 'Verifizierung erfolgreich',
    preparingRegistration: 'Ihre Registrierung wird vorbereitet...',
    
    biometricRequired: 'Biometrische Authentifizierung erforderlich',
    biometricRequiredMessage: 'Um Ihren privaten Schlüssel sicher zu speichern, müssen Sie Face ID, Touch ID oder Ihr Gerätepasswort eingerichtet haben.',
    keyGenerationFailed: 'Schlüsselgenerierung fehlgeschlagen',
    
    loginSubtitle: 'Sicherer Login mit biometrischer Authentifizierung',
    loginWithBiometric: 'Mit Biometrie anmelden',
    authenticateToLogin: 'Authentifizieren Sie sich zum Anmelden',
    biometricNotAvailable: 'Biometrische Authentifizierung ist auf diesem Gerät nicht verfügbar oder nicht eingerichtet.',
    loginSuccessful: 'Anmeldung erfolgreich',
    loginFailed: 'Anmeldung fehlgeschlagen. Bitte überprüfen Sie Ihre Vertragsnummer.',
    contractNumberHelper: 'Geben Sie Ihre 8-stellige Vertragsnummer ein',
    secureEnclave: 'Geschützt durch Secure Enclave',
    
    login: 'Anmelden',
    enterContractNumber: 'Bitte geben Sie Ihre Vertragsnummer ein',
    enterContractNumberToLogin: 'Geben Sie Ihre Vertragsnummer ein, um sich bei Ihrem Konto anzumelden',
    authorize: 'Autorisieren',
    authorizeAction: 'Aktion autorisieren',
    accounts: 'Konten',
    
    // Authorize screen
    contractNumberNotFound: 'Vertragsnummer nicht gefunden. Bitte melden Sie sich erneut an.',
    deviceRegistrationInvalid: 'Geräteregistrierung ungültig',
    deviceRegistrationInvalidMessage: 'Ihre Geräteregistrierung ist veraltet oder ungültig. Bitte registrieren Sie Ihr Gerät erneut, um fortzufahren.',
    reRegisterDevice: 'Gerät erneut registrieren',
    deviceNotRegistered: 'Gerät nicht registriert',
    deviceNotRegisteredMessage: 'Dieses Gerät muss zuerst bei Ihrem Konto registriert werden. Bitte schließen Sie den Geräteregistrierungsprozess vom Startbildschirm aus ab.',
    goToSetup: 'Zum Setup',
    rejected: 'Abgelehnt',
    authorizationRejected: 'Autorisierung abgelehnt',
    failedToReject: 'Fehler beim Ablehnen der Autorisierung',
    approve: 'Genehmigen',
    reject: 'Ablehnen',
    ok: 'OK',
    failedToProcessAuthorization: 'Fehler beim Verarbeiten der Autorisierungsanfrage',
    authorizationApproved: 'Autorisierung erfolgreich genehmigt',
    failedToApprove: 'Fehler beim Genehmigen der Autorisierung',
    missingRequiredData: 'Erforderliche Daten fehlen',
    
    // Authorization details
    actionType: 'Aktionstyp',
    ipAddress: 'IP-Adresse',
    ipLocation: 'Standort',
    amount: 'Betrag',
    currency: 'Währung',
    recipient: 'Empfänger',
    message: 'Nachricht',
    note: 'Notiz',
    executionDate: 'Ausführungsdatum',
    instant: 'Sofort',
    description: 'Beschreibung',
    authorizationRequest: 'Autorisierungsanfrage',
    deviceId: 'Geräte-ID',
    requestedAt: 'Angefordert am',
  },
  en: {
    dashboard: 'Dashboard',
    wealth: 'Wealth',
    transactions: 'Transactions',
    analytics: 'Analytics',
    logout: 'Logout',
    dark: 'Dark',
    light: 'Light',
    back: 'Back',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    
    setup: 'Setup',
    loginFromDevice: 'Login with contract number',
    createAccount: 'Create account',
    
    loginTitle: 'Login',
    contractNumber: 'Account Number',
    password: 'Password',
    loginButton: 'Sign In',
    newRegistration: 'New? Initial Registration',
    forgotPassword: 'Forgot password?',
    
    thankYouInterest: 'Thank you for your interest in',
    toOpenAccount: 'To open an account',
    visitNearestBranch: 'please visit the nearest branch.',
    createAccountTitle: 'Open Account',
    createAccountContent: 'Please contact your nearest Purbank branch to open an account!',
    
    supportTitle: 'Support',
    supportContent: 'Need help? Contact our support team for all questions regarding your Purbank account. We are here to assist you.',
    phoneLabel: 'Phone:',
    emailLabel: 'Email:',
    
    viewInEnglish: 'View this page in English',
    viewInGerman: 'Diese Seite auf Deutsch anzeigen',
    selectLanguage: 'Select Language',
    languageSettings: 'Language Settings',
    
    welcome: 'Welcome',
    settings: 'Settings',
    profile: 'Profile',
    account: 'Account',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    
    scanQRCode: 'Scan QR Code',
    qrScanned: 'QR Code Scanned',
    scannedData: 'Scanned Data',
    scanAgain: 'Scan Again',
    noCameraPermission: 'No Camera Permission',
    cameraPermissionRequired: 'Camera access is required to scan QR codes',
    openSettings: 'Open Settings',
    qrCodeScanner: 'QR Code Scanner',
    pointCameraAtQRCode: 'Point your camera at a QR code to scan it',
    
    vertragsnummer: 'Account Number',
    registrationCode: 'Registration Code',
    registrationCodeHelper: 'Enter your 10-character registration code',
    continueButton: 'Continue',
    registrationFailed: 'Registration failed',
    networkError: 'Network error. Please try again.',
    
    emailVerification: 'Email Verification',
    emailVerificationHelper: 'Enter the 8-digit code we sent to your email',
    emailCode: 'Email Code',
    emailCodeHelper: 'Enter the 8-digit code',
    verify: 'Verify',
    resendEmail: 'Resend Email',
    emailResent: 'Email Resent',
    resendFailed: 'Resend failed',
    attemptsRemaining: 'attempts remaining',
    tooManyAttempts: 'Too many attempts. Please start over.',
    startOver: 'Start Over',
    invalidCode: 'Invalid code',
    cancelRegistration: 'Cancel Registration',
    cancelRegistrationWarning: 'Are you sure you want to cancel registration? Your registration code can only be used once.',
    continueRegistration: 'Continue Registration',
    
    generatingKeys: 'Generating keys...',
    generatingKeysMessage: 'Please wait while we create your security keys',
    uploadingKey: 'Uploading public key...',
    uploadingKeyMessage: 'Please wait while we complete your registration',
    registrationComplete: 'Registration Complete',
    registrationCompleteMessage: 'You will be redirected to the dashboard',
    retry: 'Retry',
    pleaseWait: 'Please wait...',
    verificationSuccess: 'Verification Successful',
    preparingRegistration: 'Preparing your registration...',
    
    biometricRequired: 'Biometric Authentication Required',
    biometricRequiredMessage: 'To securely store your private key, you must have Face ID, Touch ID, or device passcode enabled.',
    keyGenerationFailed: 'Key generation failed',
    
    loginSubtitle: 'Secure login with biometric authentication',
    loginWithBiometric: 'Login with Biometrics',
    authenticateToLogin: 'Authenticate to login',
    biometricNotAvailable: 'Biometric authentication is not available or not set up on this device.',
    loginSuccessful: 'Login successful',
    loginFailed: 'Login failed. Please check your contract number.',
    contractNumberHelper: 'Enter your 8 digit contract number',
    secureEnclave: 'Protected by Secure Enclave',
    
    login: 'Login',
    enterContractNumber: 'Please enter your contract number',
    enterContractNumberToLogin: 'Enter your contract number to log in to your account',
    authorize: 'Authorize',
    authorizeAction: 'Authorize action',
    accounts: 'Accounts',
    
    // Authorize screen
    contractNumberNotFound: 'Contract number not found. Please log in again.',
    deviceRegistrationInvalid: 'Device Registration Invalid',
    deviceRegistrationInvalidMessage: 'Your device registration is outdated or invalid. Please re-register your device to continue.',
    reRegisterDevice: 'Re-register Device',
    deviceNotRegistered: 'Device Not Registered',
    deviceNotRegisteredMessage: 'This device needs to be registered with your account first. Please complete the device registration process from the home screen.',
    goToSetup: 'Go to Setup',
    rejected: 'Rejected',
    authorizationRejected: 'Authorization rejected',
    failedToReject: 'Failed to reject authorization',
    approve: 'Approve',
    reject: 'Reject',
    ok: 'OK',
    failedToProcessAuthorization: 'Failed to process authorization request',
    authorizationApproved: 'Authorization approved successfully',
    failedToApprove: 'Failed to approve authorization',
    missingRequiredData: 'Missing required data',
    
    // Authorization details
    actionType: 'Action Type',
    ipAddress: 'IP Address',
    ipLocation: 'Location',
    amount: 'Amount',
    currency: 'Currency',
    recipient: 'Recipient',
    message: 'Message',
    note: 'Note',
    executionDate: 'Execution Date',
    instant: 'Instant',
    description: 'Description',
    authorizationRequest: 'Authorization Request',
    deviceId: 'Device ID',
    requestedAt: 'Requested At',
  }
};
