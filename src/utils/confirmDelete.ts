import { Alert } from 'react-native';

export function confirmDeleteTask(taskTitle: string, onConfirm: () => void): void {
  Alert.alert('Delete task', `Delete "${taskTitle}"?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
