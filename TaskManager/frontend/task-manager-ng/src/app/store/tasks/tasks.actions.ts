import { createAction, createActionGroup, emptyProps, props } from '@ngrx/store';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../../core/models/task.model';

// ============================================================
// SLIDE 15 – NgRx: createActionGroup() for organized,
// type-safe action creators (avoids repetitive boilerplate)
// ============================================================
export const TasksActions = createActionGroup({
  source: 'Tasks',
  events: {
    // Load all tasks
    'Load Tasks': emptyProps(),
    'Load Tasks Success': props<{ tasks: Task[] }>(),
    'Load Tasks Failure': props<{ error: string }>(),

    // Create
    'Create Task': props<{ task: CreateTaskRequest }>(),
    'Create Task Success': props<{ task: Task }>(),
    'Create Task Failure': props<{ error: string }>(),

    // Update
    'Update Task': props<{ id: number; task: UpdateTaskRequest }>(),
    'Update Task Success': props<{ task: Task }>(),
    'Update Task Failure': props<{ error: string }>(),

    // Toggle completion
    'Toggle Complete': props<{ id: number }>(),
    'Toggle Complete Success': props<{ task: Task }>(),
    'Toggle Complete Failure': props<{ error: string }>(),

    // Delete
    'Delete Task': props<{ id: number }>(),
    'Delete Task Success': props<{ id: number }>(),
    'Delete Task Failure': props<{ error: string }>(),

    // UI state
    'Select Task': props<{ id: number | null }>(),
    'Clear Error': emptyProps(),
  }
});
