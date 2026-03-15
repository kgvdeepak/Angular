import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { TaskService } from '../../core/services/task.service';
import { TasksActions } from './tasks.actions';

// ============================================================
// SLIDE 15 – NgRx Effects: handle side effects (API calls)
// Action → Effect → API → Success/Failure Action → Reducer
// ============================================================
@Injectable()
export class TasksEffects {
  private readonly actions$ = inject(Actions);
  private readonly taskService = inject(TaskService);

  // Load all tasks
  loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.loadTasks),
      switchMap(() =>  // switchMap cancels in-flight requests on re-trigger
        this.taskService.getAll().pipe(
          map(tasks => TasksActions.loadTasksSuccess({ tasks })),
          catchError(err => of(TasksActions.loadTasksFailure({ error: err.message })))
        )
      )
    )
  );

  // Create task
  createTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.createTask),
      mergeMap(({ task }) =>  // mergeMap allows parallel creates
        this.taskService.create(task).pipe(
          map(created => TasksActions.createTaskSuccess({ task: created })),
          catchError(err => of(TasksActions.createTaskFailure({ error: err.message })))
        )
      )
    )
  );

  // Update task
  updateTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.updateTask),
      mergeMap(({ id, task }) =>
        this.taskService.update(id, task).pipe(
          map(updated => TasksActions.updateTaskSuccess({ task: updated })),
          catchError(err => of(TasksActions.updateTaskFailure({ error: err.message })))
        )
      )
    )
  );

  // Toggle completion
  toggleComplete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.toggleComplete),
      mergeMap(({ id }) =>
        this.taskService.toggleComplete(id).pipe(
          map(task => TasksActions.toggleCompleteSuccess({ task })),
          catchError(err => of(TasksActions.toggleCompleteFailure({ error: err.message })))
        )
      )
    )
  );

  // Delete task
  deleteTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.deleteTask),
      mergeMap(({ id }) =>
        this.taskService.delete(id).pipe(
          map(() => TasksActions.deleteTaskSuccess({ id })),
          catchError(err => of(TasksActions.deleteTaskFailure({ error: err.message })))
        )
      )
    )
  );
}
