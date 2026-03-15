import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Task } from '../../core/models/task.model';
import { TasksActions } from './tasks.actions';

// ============================================================
// SLIDE 15 – NgRx Entity Adapter for normalized collection
// Provides CRUD operations without manual array manipulation
// ============================================================
export interface TasksState extends EntityState<Task> {
  loading: boolean;
  error: string | null;
  selectedId: number | null;
}

export const adapter: EntityAdapter<Task> = createEntityAdapter<Task>({
  sortComparer: (a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
});

export const initialState: TasksState = adapter.getInitialState({
  loading: false,
  error: null,
  selectedId: null
});

// ============================================================
// SLIDE 15 – Pure reducer function: Action → New State
// No side effects — same input always produces same output
// ============================================================
export const tasksReducer = createReducer(
  initialState,

  // Load
  on(TasksActions.loadTasks, state => ({ ...state, loading: true, error: null })),
  on(TasksActions.loadTasksSuccess, (state, { tasks }) =>
    adapter.setAll(tasks, { ...state, loading: false })),
  on(TasksActions.loadTasksFailure, (state, { error }) =>
    ({ ...state, loading: false, error })),

  // Create
  on(TasksActions.createTask, state => ({ ...state, loading: true })),
  on(TasksActions.createTaskSuccess, (state, { task }) =>
    adapter.addOne(task, { ...state, loading: false })),
  on(TasksActions.createTaskFailure, (state, { error }) =>
    ({ ...state, loading: false, error })),

  // Update
  on(TasksActions.updateTask, state => ({ ...state, loading: true })),
  on(TasksActions.updateTaskSuccess, (state, { task }) =>
    adapter.upsertOne(task, { ...state, loading: false })),
  on(TasksActions.updateTaskFailure, (state, { error }) =>
    ({ ...state, loading: false, error })),

  // Toggle
  on(TasksActions.toggleCompleteSuccess, (state, { task }) =>
    adapter.upsertOne(task, state)),
  on(TasksActions.toggleCompleteFailure, (state, { error }) =>
    ({ ...state, error })),

  // Delete
  on(TasksActions.deleteTaskSuccess, (state, { id }) =>
    adapter.removeOne(id, state)),
  on(TasksActions.deleteTaskFailure, (state, { error }) =>
    ({ ...state, error })),

  // UI
  on(TasksActions.selectTask, (state, { id }) => ({ ...state, selectedId: id })),
  on(TasksActions.clearError, state => ({ ...state, error: null }))
);
