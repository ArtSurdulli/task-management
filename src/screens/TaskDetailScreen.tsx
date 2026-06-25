import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { useTasksContext } from '../hooks/TasksContext';
import { Button } from '../components/Button';
import { colors, radius, spacing, typography } from '../utils/theme';
import { confirmDeleteTask } from '../utils/confirmDelete';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

export function TaskDetailScreen({ route, navigation }: Props) {
  const { taskId } = route.params;
  const { tasks, toggleTask, deleteTask } = useTasksContext();
  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Task not found</Text>
      </View>
    );
  }

  const formattedDate = new Date(task.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleTask(task.id);
  };

  const handleDelete = () => {
    confirmDeleteTask(task.title, () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      deleteTask(task.id);
      navigation.goBack();
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.statusBadge, task.completed && styles.statusBadgeDone]}>
          <Text style={[styles.statusText, task.completed && styles.statusTextDone]}>
            {task.completed ? 'Completed' : 'Active'}
          </Text>
        </View>

        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.date}>Created {formattedDate}</Text>

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>
          {task.description || 'No description provided.'}
        </Text>

        <View style={styles.actions}>
          <Button
            label={task.completed ? 'Mark as Active' : 'Mark as Completed'}
            variant="outline"
            onPress={handleToggle}
          />
          <View style={styles.actionGap} />
          <Button label="Delete Task" variant="danger" onPress={handleDelete} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  statusBadgeDone: {
    backgroundColor: colors.success,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
  },
  statusTextDone: {
    color: colors.white,
  },
  title: {
    ...typography.title,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  date: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: spacing.xxl,
  },
  actions: {
    marginTop: spacing.md,
  },
  actionGap: {
    height: spacing.md,
  },
});
