import { useNavigation, usePreventRemove } from 'expo-router';
import { Alert } from 'react-native';

/**
 * While [busy], leaving the screen (Back, the back arrow, a gesture) asks first instead of silently
 * cancelling a transfer that is still running.
 */
export function useConfirmLeave(busy: boolean, title: string, message: string, leaveLabel = 'Stop and leave') {
  const navigation = useNavigation();
  usePreventRemove(busy, ({ data }) => {
    Alert.alert(title, message, [
      { text: 'Keep going', style: 'cancel' },
      { text: leaveLabel, style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });
}
