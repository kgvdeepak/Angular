import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Task, Priority } from '../../../core/models/task.model';

// ============================================================
// SLIDE 4 – Presentational Component (Dumb Component)
// Pure UI rendering via @Input/@Output
// No services, no store — easily testable
// SLIDE 4 – OnPush change detection for performance
// ============================================================
@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [NgClass, DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,  // SLIDE 16 – Performance
  template: `
    <div class="task-card" [ngClass]="{
      'completed': task.isCompleted,
      'priority-high': task.priority === Priority.High,
      'priority-medium': task.priority === Priority.Medium,
      'priority-low': task.priority === Priority.Low
    }">
      <div class="card-left">
        <button class="toggle-btn" (click)="toggle.emit(task.id)"
          [title]="task.isCompleted ? 'Mark incomplete' : 'Mark complete'">
          {{ task.isCompleted ? '✅' : '⬜' }}
        </button>
      </div>

      <div class="card-body">
        <h3 [class.strikethrough]="task.isCompleted">{{ task.title }}</h3>
        <p class="description" *ngIf="task.description">{{ task.description }}</p>
        <div class="meta">
          <span class="priority-badge" [ngClass]="'p-' + task.priority">
            {{ priorityLabel }}
          </span>
          <span class="due-date" [class.overdue]="isOverdue">
            📅 {{ task.dueDate | date:'mediumDate' }}
            <span *ngIf="isOverdue" class="overdue-tag">OVERDUE</span>
          </span>
        </div>
      </div>

      <div class="card-actions">
        <a [routerLink]="['/tasks', task.id, 'edit']" class="btn-edit" title="Edit">✏️</a>
        <button class="btn-delete" (click)="delete.emit(task.id)" title="Delete">🗑️</button>
      </div>
    </div>
  `,
  styles: [`
    .task-card {
      display: flex; align-items: flex-start; gap: 1rem;
      background: white; border-radius: 12px; padding: 1.25rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08);
      border-left: 4px solid #e2e8f0;
      transition: transform 0.15s, box-shadow 0.15s;
    }
    .task-card:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
    .task-card.completed { opacity: 0.65; background: #f8fafc; }
    .task-card.priority-high { border-left-color: #ef4444; }
    .task-card.priority-medium { border-left-color: #f59e0b; }
    .task-card.priority-low { border-left-color: #22c55e; }
    .card-left { padding-top: 2px; }
    .toggle-btn { background: none; border: none; cursor: pointer; font-size: 1.3rem; padding: 0; }
    .card-body { flex: 1; min-width: 0; }
    h3 { margin: 0 0 0.25rem; font-size: 1rem; color: #1e293b; font-weight: 600; }
    h3.strikethrough { text-decoration: line-through; color: #94a3b8; }
    .description { margin: 0 0 0.5rem; font-size: 0.875rem; color: #64748b;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .meta { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; }
    .priority-badge {
      font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.6rem;
      border-radius: 20px; text-transform: uppercase; letter-spacing: 0.05em;
    }
    .p-3 { background: #fee2e2; color: #dc2626; }   /* High */
    .p-2 { background: #fef3c7; color: #d97706; }   /* Medium */
    .p-1 { background: #dcfce7; color: #16a34a; }   /* Low */
    .due-date { font-size: 0.8rem; color: #64748b; display: flex; align-items: center; gap: 0.3rem; }
    .overdue { color: #ef4444; }
    .overdue-tag {
      background: #fee2e2; color: #dc2626; font-size: 0.7rem;
      padding: 0.1rem 0.4rem; border-radius: 4px; font-weight: 700;
    }
    .card-actions { display: flex; flex-direction: column; gap: 0.3rem; }
    .btn-edit, .btn-delete {
      background: none; border: none; cursor: pointer; font-size: 1rem;
      padding: 0.25rem; border-radius: 4px; opacity: 0.5;
      transition: opacity 0.2s; text-decoration: none;
    }
    .btn-edit:hover, .btn-delete:hover { opacity: 1; }
  `]
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;

  // Event emitters for parent (smart component) to handle
  @Output() toggle = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  readonly Priority = Priority;

  get priorityLabel(): string {
    return Priority[this.task.priority];
  }

  get isOverdue(): boolean {
    return !this.task.isCompleted && new Date(this.task.dueDate) < new Date();
  }
}
