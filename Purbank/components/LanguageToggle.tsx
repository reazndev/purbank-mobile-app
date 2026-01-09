import React from 'react';
import { TouchableOpacity, StyleSheet, View, ViewStyle } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext';
import { PurbankColors } from '../constants/theme';

interface LanguageToggleProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'inline';
  size?: number;
  color?: string;
  style?: ViewStyle;
}

export default function LanguageToggle({ 
  position = 'top-right', 
  size = 24,
  color = PurbankColors.black,
  style
}: LanguageToggleProps) {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'de' : 'en');
  };

  const getPositionStyle = () => {
    if (position === 'inline') return {};
    
    const baseStyle = { position: 'absolute' as const, zIndex: 10 };
    
    switch (position) {
      case 'top-right':
        return { ...baseStyle, top: 10, right: 28 };
      case 'top-left':
        return { ...baseStyle, top: 10, left: 28 };
      case 'bottom-right':
        return { ...baseStyle, bottom: 28, right: 28 };
      case 'bottom-left':
        return { ...baseStyle, bottom: 28, left: 28 };
      default:
        return baseStyle;
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.button, getPositionStyle(), style]} 
      onPress={toggleLanguage}
      accessibilityLabel={`Switch to ${language === 'en' ? 'German' : 'English'}`}
      accessibilityRole="button"
    >
      <View style={styles.iconContainer}>
        <FontAwesome5 name="language" size={size} color={color} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 8,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
