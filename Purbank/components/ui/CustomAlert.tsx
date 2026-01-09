import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, View, Text, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { PurbankColors } from '../../constants/theme';

export interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  onDismiss?: () => void;
  type?: 'alert' | 'notification';
}

export default function CustomAlert({ 
  visible, 
  title, 
  message, 
  buttons = [{ text: 'OK', style: 'default' }],
  onDismiss,
  type = 'alert'
}: CustomAlertProps) {
  const [show, setShow] = useState(visible);
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(type === 'notification' ? -50 : 0)).current;
  const scale = React.useRef(new Animated.Value(type === 'notification' ? 1 : 0.9)).current;

  useEffect(() => {
    if (visible) {
      setShow(true);
      
      const animations: Animated.CompositeAnimation[] = [
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ];

      if (type === 'notification') {
        animations.push(
          Animated.spring(translateY, {
            toValue: 0,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
          })
        );
      } else {
        animations.push(
          Animated.spring(scale, {
            toValue: 1,
            friction: 7,
            tension: 40,
            useNativeDriver: true,
          })
        );
      }

      Animated.parallel(animations).start();

      if (type === 'notification') {
        const timer = setTimeout(() => {
          handleDismiss();
        }, 2000); // Auto dismiss after 2 seconds
        return () => clearTimeout(timer);
      }
    } else {
      handleDismiss();
    }
  }, [visible]);

  const handleDismiss = () => {
    const animations: Animated.CompositeAnimation[] = [
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      })
    ];

    if (type === 'notification') {
      animations.push(
        Animated.timing(translateY, {
          toValue: -50,
          duration: 200,
          useNativeDriver: true,
        })
      );
    }

    Animated.parallel(animations).start(() => {
      setShow(false);
      onDismiss?.();
    });
  };

  if (!show) return null;

  const isNotification = type === 'notification';

  return (
    <Modal
      transparent
      visible={show}
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <View style={[
        styles.overlay, 
        isNotification && styles.notificationOverlay
      ]} pointerEvents={isNotification ? "none" : "auto"}>
        
        {isNotification ? (
          <Animated.View style={[
            styles.notificationContainer, 
            { opacity, transform: [{ translateY }] }
          ]}>
            <Text style={styles.notificationTitle}>{title}</Text>
            {message && <Text style={styles.notificationMessage}>{message}</Text>}
          </Animated.View>
        ) : (
          <Animated.View style={[styles.container, { opacity, transform: [{ scale }] }]}>
            <View style={styles.content}>
              <Text style={styles.title}>{title}</Text>
              {message && <Text style={styles.message}>{message}</Text>}
            </View>
            
            <View style={styles.buttonContainer}>
              {buttons.map((btn, index) => {
                const isCancel = btn.style === 'cancel';
                const isDestructive = btn.style === 'destructive';
                
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.button, 
                      isCancel && styles.buttonCancel,
                      isDestructive && styles.buttonDestructive,
                      index > 0 && styles.buttonBorder
                    ]}
                    onPress={() => {
                      btn.onPress?.();
                      handleDismiss();
                    }}
                  >
                    <Text style={[
                      styles.buttonText,
                      isCancel && styles.textCancel,
                      isDestructive && styles.textDestructive
                    ]}>
                      {btn.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notificationOverlay: {
    backgroundColor: 'transparent',
    justifyContent: 'flex-start',
    paddingTop: 60, // Top offset for toast
  },
  container: {
    backgroundColor: PurbankColors.white,
    width: '100%',
    maxWidth: 320,
    borderRadius: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PurbankColors.black,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 20,
    color: PurbankColors.black,
    textAlign: 'center',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  message: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 16,
    color: PurbankColors.accentDark,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: PurbankColors.gray,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PurbankColors.black,
  },
  buttonBorder: {
    borderLeftWidth: 1,
    borderLeftColor: PurbankColors.white,
  },
  buttonCancel: {
    backgroundColor: PurbankColors.white,
  },
  buttonDestructive: {
    backgroundColor: '#D32F2F',
  },
  buttonText: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 16,
    color: PurbankColors.white,
    textTransform: 'uppercase',
  },
  textCancel: {
    color: PurbankColors.black,
  },
  textDestructive: {
    color: PurbankColors.white,
  },
  notificationContainer: {
    backgroundColor: PurbankColors.black,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30, // Pill shape
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationTitle: {
    fontFamily: 'SpecialGothic-Medium',
    fontSize: 14,
    color: PurbankColors.white,
    textTransform: 'uppercase',
  },
  notificationMessage: {
    fontFamily: 'SpecialGothic-Regular',
    fontSize: 14,
    color: PurbankColors.gray,
  },
});
