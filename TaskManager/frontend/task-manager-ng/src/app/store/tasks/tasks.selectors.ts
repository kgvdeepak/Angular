import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TasksState, adapter } from './tasks.reducer';

// ============================================================
// SLIDE 15 – NgRx Selectors: memoized derived state
// Store → Selector → Component (never access store directly)
// ============================================================
export const selectTasksState = createFeatureSelector<TasksState>('tasks');

// Entity adapter built-in selectors
const { selectAll, selectEntities, selectTotal } = adapter.getSelectors();

export const selectAllTasks = createSelector(selectTasksState, selectAll);
export const selectTaskEntities = createSelector(selectTasksState, selectEntities);
export const selectTaskCount = createSelector(selectTasksState, selectTotal);
export const selectTasksLoading = createSelector(selectTasksState, s => s.loading);
export const selectTasksError = createSelector(selectTasksState, s => s.error);
export const selectSelectedTaskId = createSelector(selectTasksState, s => s.selectedId);

// Derived selectors — computed from existing selectors (memoized)
export const selectSelectedTask = createSelector(
  selectTaskEntities,
  selectSelectedTaskId,
  (entities, id) => (id ? entities[id] : null)
);

export const selectPendingTasks = createSelector(
  selectAllTasks,
  tasks => tasks.filter(t => !t.isCompleted)
);

export const selectCompletedTasks = createSelector(
  selectAllTasks,
  tasks => tasks.filter(t => t.isCompleted)
);

export const selectCompletionStats = createSelector(
  selectAllTasks,
  tasks => ({
    total: tasks.length,
    completed: tasks.filter(t => t.isCompleted).length,
    pending: tasks.filter(t => !t.isCompleted).length,
    completionRate: tasks.length
      ? Math.round((tasks.filter(t => t.isCompleted).length / tasks.length) * 100)
      : 0
  })
);
