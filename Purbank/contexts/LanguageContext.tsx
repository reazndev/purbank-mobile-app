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
      console.error('Error loading language preference:', error);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      setLanguageState(lang);
    } catch (error) {
      console.error('Error saving language preference:', error);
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
    loginFromDevice: 'Von einem anderen Gerät anmelden',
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
    loginFromDevice: 'Log in from another device',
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
  }
};
