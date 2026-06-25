import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Task } from '../types';

const STORAGE_KEY = 'pritech_tasks';

export async function loadTasks(): Promise<Task[] | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Task[];
  } catch (error) {
    console.warn('Failed to load tasks from storage', error);
    return null;
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('Failed to save tasks to storage', error);
  }
}