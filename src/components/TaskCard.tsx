import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  interpolateColor,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { Task } from '../types';
import { AnimatedPressable } from './AnimatedPressable';
import { colors, radius, shadows, spacing, typography } from '../utils/theme';

type Props = {
  task: Task;
  onPress: () => void;
  onToggle: () => void;
  onDelete: () => void;
};

export function TaskCard({ task, onPress, onToggle, onDelete }: Props) {
  const doneProgress = useSharedValue(task.completed ? 1 : 0);
  const checkScale = useSharedValue(1);

  useEffect(() => {
    doneProgress.value = withTiming(task.completed ? 1 : 0, { duration: 220 });
  }, [task.completed, doneProgress]);

  const titleStyle = useAnimatedStyle(() => ({
    color: interpolateColor(doneProgress.value, [0, 1], [colors.text, colors.textMuted]),
    opacity: 1 - doneProgress.value * 0.2,
  }));

  const checkboxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    backgroundColor: interpolateColor(
      doneProgress.value,
      [0, 1],
      ['transparent', colors.success]
    ),
    borderColor: interpolateColor(doneProgress.value, [0, 1], [colors.border, colors.success]),
  }));

  const dotStyle = useAnimatedStyle(() => ({
    opacity: doneProgress.value,
  }));

  const handleToggle = () => {
    checkScale.value = withSequence(
      withTiming(1.25, { duration: 100 }),
      withTiming(1, { duration: 120 })
    );
    onToggle();
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutUp.duration(180)}
      layout={Layout.duration(200)}
      style={styles.card}
    >
      <AnimatedPressable
        onPress={handleToggle}
        hitSlop={8}
        style={styles.checkboxHit}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`}
      >
        <Animated.View style={[styles.checkbox, checkboxStyle]}>
          <Animated.View style={[styles.checkboxDot, dotStyle]} />
        </Animated.View>
      </AnimatedPressable>

      <AnimatedPressable
        onPress={onPress}
        style={styles.content}
        accessibilityRole="button"
        accessibilityLabel={`Open details for "${task.title}"`}
      >
        <Animated.Text
          style={[styles.title, titleStyle, task.completed && styles.titleCompleted]}
          numberOfLines={1}
        >
          {task.title}
        </Animated.Text>
        {!!task.description && (
          <Text style={styles.description} numberOfLines={1}>
            {task.description}
          </Text>
        )}
      </AnimatedPressable>

      <AnimatedPressable
        onPress={onDelete}
        hitSlop={8}
        style={styles.deleteButton}
        accessibilityRole="button"
        accessibilityLabel={`Delete "${task.title}"`}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  checkboxHit: {
    padding: spacing.xs,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDot: {
    width: 10,
    height: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    ...typography.subtitle,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  description: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  deleteButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '600',
  },
});
