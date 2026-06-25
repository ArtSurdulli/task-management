import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { useTasksContext } from '../hooks/TasksContext';
import { useToast } from '../hooks/ToastContext';
import { Button } from '../components/Button';
import { colors, radius, spacing, typography } from '../utils/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddTask'>;

export function AddTaskScreen({ navigation }: Props) {
  const { addTask } = useTasksContext();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const shakeX = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const handleSave = () => {
    if (!title.trim()) {
      setError('Give your task a title before saving.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      shakeX.value = withSequence(
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      return;
    }
    addTask(title, description);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    showToast('Task added');
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Title</Text>
        <Animated.View style={shakeStyle}>
          <TextInput
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (error) setError('');
            }}
            placeholder="What needs to be done?"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, !!error && styles.inputError]}
            accessibilityLabel="Task title"
          />
        </Animated.View>
        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <Text style={styles.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Add more details (optional)"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, styles.textArea]}
          multiline
          textAlignVertical="top"
          accessibilityLabel="Task description"
        />

        <View style={styles.footer}>
          <Button label="Save Task" onPress={handleSave} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  label: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  inputError: {
    borderColor: colors.danger,
  },
  textArea: {
    minHeight: 120,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: -spacing.md,
    marginBottom: spacing.md,
  },
  footer: {
    marginTop: spacing.lg,
  },
});
