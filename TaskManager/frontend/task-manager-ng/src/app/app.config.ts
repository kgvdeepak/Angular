import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';
import { tasksReducer } from './store/tasks/tasks.reducer';
import { TasksEffects } from './store/tasks/tasks.effects';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

// ============================================================
// SLIDE 3 – Angular Architecture: appConfig (Angular 17+)
// Single point of configuration — no AppModule needed
// ============================================================
export const appConfig: ApplicationConfig = {
  providers: [
    // Zone-based change detection
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Router with component input binding
    provideRouter(routes, withComponentInputBinding()),

    // HttpClient with functional interceptors (SLIDE 13)
    provideHttpClient(
      withInterceptors([authInterceptor, errorInterceptor])
    ),

    // NgRx Store (SLIDE 15)
    provideStore({ tasks: tasksReducer }),
    provideEffects([TasksEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: false,   // Set true in production
      autoPause: true
    })
  ]
};
