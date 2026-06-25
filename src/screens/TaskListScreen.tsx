import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PagerView from 'react-native-pager-view';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, FilterOption, Task } from '../types';
import { useTasksContext } from '../hooks/TasksContext';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';
import { SearchBar } from '../components/SearchBar';
import { FilterTabs, FILTERS } from '../components/FilterTabs';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { colors, spacing, typography } from '../utils/theme';
import { confirmDeleteTask } from '../utils/confirmDelete';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskList'>;

// keep a toggled task in its current tab briefly so the checkbox fill
// animation actually plays before the item gets filtered out
const TOGGLE_HOLD_MS = 350;

function filterTasks(
  tasks: Task[],
  filter: FilterOption,
  query: string,
  pendingOverrides: Map<string, boolean>
): Task[] {
  let result = tasks;
  if (filter === 'Active') {
    result = result.filter((t) => !(pendingOverrides.get(t.id) ?? t.completed));
  }
  if (filter === 'Completed') {
    result = result.filter((t) => pendingOverrides.get(t.id) ?? t.completed);
  }
  const trimmedQuery = query.trim().toLowerCase();
  if (trimmedQuery) {
    result = result.filter((t) => t.title.toLowerCase().includes(trimmedQuery));
  }
  return result;
}

function getEmptyState(filter: FilterOption, query: string, totalTasks: number) {
  const trimmedQuery = query.trim();
  if (trimmedQuery) {
    return {
      title: 'No matching tasks',
      subtitle: `No tasks found matching "${trimmedQuery}".`,
    };
  }
  if (totalTasks === 0) {
    return {
      title: 'No tasks yet',
      subtitle: 'Tap the + button to add your first task.',
    };
  }
  if (filter === 'Active') {
    return {
      title: 'All caught up!',
      subtitle: 'You have no active tasks right now.',
    };
  }
  if (filter === 'Completed') {
    return {
      title: 'Nothing completed yet',
      subtitle: 'Complete a task to see it here.',
    };
  }
  return {
    title: 'No tasks yet',
    subtitle: 'Tap the + button to add your first task.',
  };
}

export function TaskListScreen({ navigation }: Props) {
  const { tasks, loading, toggleTask, deleteTask } = useTasksContext();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [pendingOverrides, setPendingOverrides] = useState<Map<string, boolean>>(new Map());
  const pendingTimeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const progress = useSharedValue(0);
  const pagerRef = useRef<PagerView>(null);

  useEffect(() => {
    return () => {
      pendingTimeouts.current.forEach((timeout) => clearTimeout(timeout));
    };
  }, []);

  const pages = useMemo(
    () => FILTERS.map((filter) => filterTasks(tasks, filter, query, pendingOverrides)),
    [tasks, query, pendingOverrides]
  );

  const handleToggle = (task: Task) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const originCompleted = task.completed;
    toggleTask(task.id);

    const existingTimeout = pendingTimeouts.current.get(task.id);
    if (existingTimeout) clearTimeout(existingTimeout);

    setPendingOverrides((prev) => {
      const next = new Map(prev);
      next.set(task.id, originCompleted);
      return next;
    });

    const timeout = setTimeout(() => {
      setPendingOverrides((prev) => {
        const next = new Map(prev);
        next.delete(task.id);
        return next;
      });
      pendingTimeouts.current.delete(task.id);
    }, TOGGLE_HOLD_MS);
    pendingTimeouts.current.set(task.id, timeout);
  };

  const handleDelete = (task: Task) => {
    confirmDeleteTask(task.title, () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      deleteTask(task.id);
    });
  };

  const goToPage = (index: number) => {
    pagerRef.current?.setPage(index);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your tasks...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={styles.heading}>My Tasks</Text>
      <SearchBar value={query} onChangeText={setQuery} />
      <FilterTabs activeIndex={activeIndex} progress={progress} onTabPress={goToPage} />
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageScroll={(e) => {
          progress.value = e.nativeEvent.position + e.nativeEvent.offset;
        }}
        onPageSelected={(e) => setActiveIndex(e.nativeEvent.position)}
      >
        {FILTERS.map((filter, index) => (
          <View key={filter} style={styles.page}>
            <FlatList
              data={pages[index]}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <TaskCard
                  task={item}
                  onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
                  onToggle={() => handleToggle(item)}
                  onDelete={() => handleDelete(item)}
                />
              )}
              ListEmptyComponent={
                <EmptyState {...getEmptyState(filter, query, tasks.length)} />
              }
            />
          </View>
        ))}
      </PagerView>
      <AnimatedPressable
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
        accessibilityRole="button"
        accessibilityLabel="Add new task"
      >
        <Text style={styles.fabLabel}>+</Text>
      </AnimatedPressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: spacing.lg,
  },
  heading: {
    ...typography.heading,
    color: colors.text,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.body,
    color: colors.textMuted,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.xxl * 2,
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.text,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fabLabel: {
    ...typography.title,
    color: colors.white,
    fontSize: 28,
    lineHeight: 28,
  },
});
