export type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string; // ISO
};

export type FilterOption = 'All' | 'Active' | 'Completed';

export type RootStackParamList = {
  TaskList: undefined;
  AddTask: undefined;
  TaskDetail: { taskId: string };
};