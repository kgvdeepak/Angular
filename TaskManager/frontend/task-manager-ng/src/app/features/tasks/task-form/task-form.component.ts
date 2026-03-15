import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf, NgFor } from '@angular/common';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { TasksActions } from '../../../store/tasks/tasks.actions';
import { selectTaskEntities } from '../../../store/tasks/tasks.selectors';
import { Priority } from '../../../core/models/task.model';

// ============================================================
// SLIDE 7 – Reactive Forms (Create + Edit in one component)
// FormBuilder, cross-field validation, error handling
// SLIDE 15 – Dispatches NgRx Create/Update actions
// ============================================================
@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf, NgFor],
  template: `
    <div class="form-page">
      <div class="form-card">
        <div class="form-header">
          <h1>{{ isEditMode ? 'Edit Task' : 'New Task' }}</h1>
          <a routerLink="/tasks" class="back-link">← Back</a>
        </div>

        <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" novalidate>

          <!-- Title -->
          <div class="form-group">
            <label>Title <span class="required">*</span></label>
            <input type="text" formControlName="title"
              placeholder="What needs to be done?"
              [class.invalid]="isInvalid('title')" />
            <div class="error-msg" *ngIf="isInvalid('title')">
              <span *ngIf="f['title'].errors?.['required']">Title is required</span>
              <span *ngIf="f['title'].errors?.['minlength']">Minimum 3 characters</span>
              <span *ngIf="f['title'].errors?.['maxlength']">Maximum 200 characters</span>
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label>Description</label>
            <textarea formControlName="description"
              rows="3" placeholder="Add details (optional)"
              [class.invalid]="isInvalid('description')"></textarea>
            <div class="char-count">
              {{ taskForm.get('description')?.value?.length || 0 }}/1000
            </div>
          </div>

          <!-- Priority & Due Date in a row -->
          <div class="form-row">
            <div class="form-group">
              <label>Priority <span class="required">*</span></label>
              <select formControlName="priority" [class.invalid]="isInvalid('priority')">
                <option *ngFor="let p of priorities" [value]="p.value">{{ p.label }}</option>
              </select>
            </div>

            <div class="form-group">
              <label>Due Date <span class="required">*</span></label>
              <input type="date" formControlName="dueDate"
                [class.invalid]="isInvalid('dueDate')" />
              <div class="error-msg" *ngIf="isInvalid('dueDate')">Due date is required</div>
            </div>
          </div>

          <!-- Completed toggle (edit mode only) -->
          <div class="form-group checkbox-group" *ngIf="isEditMode">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="isCompleted" />
              <span>Mark as completed</span>
            </label>
          </div>

          <div class="server-error" *ngIf="serverError">{{ serverError }}</div>

          <div class="form-actions">
            <a routerLink="/tasks" class="btn-cancel">Cancel</a>
            <button type="submit" class="btn-submit" [disabled]="loading">
              {{ loading ? 'Saving...' : (isEditMode ? 'Update Task' : 'Create Task') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-page { display: flex; justify-content: center; padding: 2rem 0; }
    .form-card {
      background: white; border-radius: 16px; padding: 2rem;
      width: 100%; max-width: 600px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .form-header {
      display: flex; justify-content: space-between;
      align-items: center; margin-bottom: 2rem;
    }
    h1 { margin: 0; color: #1e293b; font-size: 1.5rem; }
    .back-link { color: #6366f1; text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    .form-group { margin-bottom: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    label { display: block; margin-bottom: 0.4rem; font-size: 0.875rem; font-weight: 600; color: #374151; }
    .required { color: #ef4444; }
    input[type=text], input[type=date], textarea, select {
      width: 100%; padding: 0.75rem 1rem; border: 2px solid #e5e7eb;
      border-radius: 8px; font-size: 0.95rem; transition: border-color 0.2s;
      box-sizing: border-box; outline: none; font-family: inherit;
    }
    input:focus, textarea:focus, select:focus { border-color: #6366f1; }
    input.invalid, textarea.invalid, select.invalid { border-color: #ef4444; }
    textarea { resize: vertical; min-height: 80px; }
    .char-count { text-align: right; font-size: 0.75rem; color: #94a3b8; margin-top: 0.25rem; }
    .error-msg { color: #ef4444; font-size: 0.8rem; margin-top: 0.3rem; }
    .checkbox-group { display: flex; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.95rem; }
    .checkbox-label input { width: auto; }
    .server-error {
      background: #fee2e2; color: #dc2626; padding: 0.75rem;
      border-radius: 8px; margin-bottom: 1rem; font-size: 0.875rem;
    }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1.5rem; }
    .btn-cancel {
      padding: 0.75rem 1.5rem; background: #f1f5f9; color: #64748b;
      border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 0.9rem;
    }
    .btn-submit {
      padding: 0.75rem 1.5rem; background: #6366f1; color: white;
      border: none; border-radius: 8px; font-weight: 600; font-size: 0.9rem;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-submit:hover:not(:disabled) { background: #4f46e5; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class TaskFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  taskForm!: FormGroup;
  isEditMode = false;
  loading = false;
  serverError = '';
  taskId?: number;

  readonly priorities = [
    { value: Priority.Low, label: '🟢 Low' },
    { value: Priority.Medium, label: '🟡 Medium' },
    { value: Priority.High, label: '🔴 High' }
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!id;
    this.taskId = id ? +id : undefined;

    // SLIDE 7 – FormBuilder with validators
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      description: ['', Validators.maxLength(1000)],
      priority: [Priority.Medium, Validators.required],
      dueDate: [this.defaultDueDate(), Validators.required],
      isCompleted: [false]
    });

    // Populate form in edit mode using NgRx store
    if (this.isEditMode && this.taskId) {
      this.store.select(selectTaskEntities).pipe(take(1)).subscribe(entities => {
        const task = entities[this.taskId!];
        if (task) {
          this.taskForm.patchValue({
            title: task.title,
            description: task.description,
            priority: task.priority,
            dueDate: task.dueDate.substring(0, 10),
            isCompleted: task.isCompleted
          });
        }
      });
    }
  }

  get f() { return this.taskForm.controls; }

  isInvalid(field: string): boolean {
    const c = this.taskForm.get(field)!;
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { isCompleted, ...taskData } = this.taskForm.value;

    if (this.isEditMode && this.taskId) {
      // SLIDE 15 – Dispatch update action to NgRx store
      this.store.dispatch(TasksActions.updateTask({
        id: this.taskId,
        task: { ...taskData, isCompleted }
      }));
    } else {
      // SLIDE 15 – Dispatch create action
      this.store.dispatch(TasksActions.createTask({ task: taskData }));
    }

    // Navigate back after a small delay (Effect handles the async work)
    setTimeout(() => this.router.navigate(['/tasks']), 500);
  }

  private defaultDueDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().substring(0, 10);
  }
}
