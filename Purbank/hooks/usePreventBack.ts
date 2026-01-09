import { useEffect } from 'react';
import { BackHandler } from 'react-native';

export function usePreventBack() {
  useEffect(() => {
    const onBackPress = () => {
      // Return true to stop default back navigation
      return true;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );

    return () => subscription.remove();
  }, []);
}
