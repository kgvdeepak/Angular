// ============================================================
// SLIDE 4 – Component Architecture: shared models
// Used across smart & presentational components
// ============================================================
export enum Priority { Low = 1, Medium = 2, High = 3 }

export interface Task {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  priority: Priority;
  dueDate: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string;
}

export interface UpdateTaskRequest extends CreateTaskRequest {
  isCompleted: boolean;
}
