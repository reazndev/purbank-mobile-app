import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { PurbankColors } from '../../constants/theme';
import LanguageToggle from '../LanguageToggle';
import { useLanguage } from '../../contexts/LanguageContext';

interface ScreenHeaderProps {
  title?: string;
  subtitle?: string;
  onBackPress?: () => void;
  onCancelPress?: () => void;
  showLanguageToggle?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

export default function ScreenHeader({
  title,
  subtitle,
  onBackPress,
  onCancelPress,
  showLanguageToggle = true,
  style,
  children
}: ScreenHeaderProps) {
  const { t } = useLanguage();

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftContainer}>
        {onBackPress && (
          <TouchableOpacity 
            onPress={onBackPress} 
            style={styles.iconButton}
            accessibilityLabel={t('back')}
            accessibilityRole="button"
          >
            <FontAwesome5 name="chevron-left" size={24} color={PurbankColors.black} />
          </TouchableOpacity>
        )}
        {onCancelPress && (
          <TouchableOpacity 
            onPress={onCancelPress} 
            style={styles.iconButton}
            accessibilityLabel={t('cancel')}
            accessibilityRole="button"
          >
            <FontAwesome5 name="times" size={24} color={PurbankColors.black} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.centerContainer}>
        {children ? (
          children
        ) : (
          <View style={styles.titleContainer}>
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
        )}
      </View>

      <View style={styles.rightContainer}>
        {showLanguageToggle && (
          <LanguageToggle position="inline" />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    minHeight: 60,
    position: 'relative',
    zIndex: 10,
  },
  leftContainer: {
    width: 60,
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 20,
    paddingTop: 5,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  rightContainer: {
    width: 60,
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 20,
    paddingTop: 5,
  },
  iconButton: {
    padding: 8,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 26,
    color: PurbankColors.black,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: PurbankColors.accentDark,
    textAlign: 'center',
    marginTop: 4,
  },
});
