import { useCallback, useEffect, useRef, useState } from 'react';
import type { Task } from '../types';
import { loadTasks, saveTasks } from '../utils/storage';

type SeedApiTodo = {
  id: number;
  title: string;
  completed: boolean;
};

const SEED_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

function generateTaskId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function fetchSeedTasks(): Promise<Task[]> {
  try {
    const response = await fetch(SEED_URL);
    const data: SeedApiTodo[] = await response.json();
    const now = new Date().toISOString();
    return data.map((item) => ({
      id: String(item.id),
      title: item.title,
      description: 'Imported sample task.',
      completed: item.completed,
      createdAt: now,
    }));
  } catch {
    return [];
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    (async () => {
      const stored = await loadTasks();
      if (stored) {
        setTasks(stored);
      } else {
        const seeded = await fetchSeedTasks();
        setTasks(seeded);
      }
      hasLoadedRef.current = true;
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!hasLoadedRef.current) return;
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback((title: string, description: string) => {
    setTasks((prev) => [
      {
        id: generateTaskId(),
        title: title.trim(),
        description: description.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  return { tasks, loading, addTask, toggleTask, deleteTask };
}
