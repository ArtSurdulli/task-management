import { useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import type { FilterOption } from '../types';
import { AnimatedPressable } from './AnimatedPressable';
import { colors, radius, spacing, typography } from '../utils/theme';

export const FILTERS: FilterOption[] = ['All', 'Active', 'Completed'];

type Props = {
  activeIndex: number;
  progress: SharedValue<number>;
  onTabPress: (index: number) => void;
};

export function FilterTabs({ activeIndex, progress, onTabPress }: Props) {
  const [containerWidth, setContainerWidth] = useState(0);
  const tabWidth = containerWidth / FILTERS.length;

  const onLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    width: tabWidth - spacing.xs * 2,
    transform: [{ translateX: progress.value * tabWidth + spacing.xs }],
  }));

  return (
    <View style={styles.container} onLayout={onLayout}>
      {containerWidth > 0 && <Animated.View style={[styles.indicator, indicatorStyle]} />}
      {FILTERS.map((option, index) => {
        const active = index === activeIndex;
        return (
          <AnimatedPressable
            key={option}
            onPress={() => onTabPress(index)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filter: ${option}`}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{option}</Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: spacing.xs,
  },
  indicator: {
    position: 'absolute',
    top: spacing.xs,
    bottom: spacing.xs,
    left: 0,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.white,
  },
});
