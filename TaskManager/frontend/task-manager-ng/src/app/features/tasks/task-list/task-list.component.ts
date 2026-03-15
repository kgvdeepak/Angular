import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { AsyncPipe, NgIf, NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TasksActions } from '../../../store/tasks/tasks.actions';
import {
  selectAllTasks, selectTasksLoading, selectTasksError,
  selectCompletionStats
} from '../../../store/tasks/tasks.selectors';

// ============================================================
// SLIDE 4 – Smart Component (Container Component)
// Manages state, talks to NgRx store, orchestrates children
// SLIDE 15 – Store dispatch and selector patterns
// ============================================================
@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [AsyncPipe, NgIf, NgFor, RouterLink, TaskCardComponent],
  template: `
    <div class="task-list-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1>My Tasks</h1>
          <p class="subtitle" *ngIf="stats$ | async as stats">
            {{ stats.completed }}/{{ stats.total }} completed
            <span class="rate-badge">{{ stats.completionRate }}%</span>
          </p>
        </div>
        <a routerLink="/tasks/new" class="btn-new">+ New Task</a>
      </div>

      <!-- Progress Bar (SLIDE 16 – Performance indicator) -->
      <div class="progress-wrap" *ngIf="stats$ | async as stats">
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="stats.completionRate"></div>
        </div>
        <div class="stats-row">
          <span class="stat pending">📋 {{ stats.pending }} Pending</span>
          <span class="stat done">✅ {{ stats.completed }} Completed</span>
        </div>
      </div>

      <!-- Loading State -->
      <div class="loading" *ngIf="loading$ | async">
        <div class="spinner"></div>
        <span>Loading tasks...</span>
      </div>

      <!-- Error State -->
      <div class="error-banner" *ngIf="error$ | async as error">
        ⚠️ {{ error }}
        <button (click)="dismissError()">×</button>
      </div>

      <!-- Empty State -->
      <div class="empty-state"
        *ngIf="!(loading$ | async) && (tasks$ | async)?.length === 0">
        <div class="empty-icon">📝</div>
        <h2>No tasks yet!</h2>
        <p>Create your first task to get started.</p>
        <a routerLink="/tasks/new" class="btn-new">Create Task</a>
      </div>

      <!-- Task Cards — SLIDE 4: presentational TaskCardComponent -->
      <div class="tasks-grid" *ngIf="tasks$ | async as tasks">
        <app-task-card
          *ngFor="let task of tasks; trackBy: trackById"
          [task]="task"
          (toggle)="onToggle($event)"
          (delete)="onDelete($event)"
        />
      </div>
    </div>
  `,
  styles: [`
    .task-list-page { padding: 1.5rem 0; }
    .page-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: 1.5rem;
    }
    h1 { margin: 0; color: #1e293b; font-size: 1.75rem; font-weight: 700; }
    .subtitle { margin: 0.25rem 0 0; color: #64748b; font-size: 0.95rem; }
    .rate-badge {
      background: #6366f1; color: white; padding: 0.1rem 0.5rem;
      border-radius: 12px; font-size: 0.8rem; margin-left: 0.25rem; font-weight: 600;
    }
    .btn-new {
      background: #6366f1; color: white; text-decoration: none;
      padding: 0.6rem 1.25rem; border-radius: 8px; font-weight: 600;
      font-size: 0.9rem; transition: background 0.2s; white-space: nowrap;
    }
    .btn-new:hover { background: #4f46e5; }
    .progress-wrap { margin-bottom: 1.5rem; }
    .progress-bar { height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: #22c55e; border-radius: 4px; transition: width 0.5s; }
    .stats-row { display: flex; gap: 1.5rem; margin-top: 0.5rem; }
    .stat { font-size: 0.85rem; font-weight: 500; color: #64748b; }
    .loading {
      display: flex; align-items: center; gap: 0.75rem; justify-content: center;
      padding: 3rem; color: #64748b;
    }
    .spinner {
      width: 24px; height: 24px; border: 3px solid #e2e8f0;
      border-top-color: #6366f1; border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .error-banner {
      background: #fee2e2; color: #dc2626; padding: 0.75rem 1rem;
      border-radius: 8px; margin-bottom: 1rem; display: flex;
      justify-content: space-between; align-items: center;
    }
    .error-banner button { background: none; border: none; cursor: pointer; font-size: 1.25rem; color: #dc2626; }
    .empty-state { text-align: center; padding: 4rem 2rem; color: #64748b; }
    .empty-icon { font-size: 4rem; margin-bottom: 1rem; }
    .empty-state h2 { color: #1e293b; margin: 0 0 0.5rem; }
    .tasks-grid { display: flex; flex-direction: column; gap: 0.75rem; }
  `]
})
export class TaskListComponent implements OnInit {
  private readonly store = inject(Store);

  // SLIDE 15 – Select from NgRx Store using memoized selectors
  tasks$ = this.store.select(selectAllTasks);
  loading$ = this.store.select(selectTasksLoading);
  error$ = this.store.select(selectTasksError);
  stats$ = this.store.select(selectCompletionStats);

  ngOnInit(): void {
    // SLIDE 15 – Dispatch action to trigger Effects → API call
    this.store.dispatch(TasksActions.loadTasks());
  }

  // SLIDE 16 – trackBy prevents unnecessary DOM re-renders
  trackById(_: number, task: { id: number }) { return task.id; }

  onToggle(id: number): void {
    this.store.dispatch(TasksActions.toggleComplete({ id }));
  }

  onDelete(id: number): void {
    if (confirm('Delete this task?')) {
      this.store.dispatch(TasksActions.deleteTask({ id }));
    }
  }

  dismissError(): void {
    this.store.dispatch(TasksActions.clearError());
  }
}
