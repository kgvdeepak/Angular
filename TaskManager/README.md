# Task Manager — Angular & .NET Training Demo

> Full-stack demo app covering all slides in the *Angular & .NET: Building Enterprise-Grade Applications* presentation by **Deepakkumar, 2026**.

---

## Project Structure

```
TaskManager/
├── backend/
│   └── TaskManagerAPI/           ← ASP.NET Core 8 Web API
│       ├── Domain/               ← SLIDE 11: Entities, Interfaces
│       ├── Application/          ← SLIDE 11: Use Cases, DTOs, Services
│       ├── Infrastructure/       ← SLIDE 10/11: EF Core, Repositories, JWT
│       └── API/                  ← SLIDE 9/13/14: Controllers, Middleware
├── frontend/
│   └── task-manager-ng/          ← Angular 18 Standalone App
│       └── src/app/
│           ├── core/             ← SLIDE 5/6/13/14: Services, Guards, Interceptors
│           ├── features/         ← SLIDE 4/7: Components & Reactive Forms
│           └── store/            ← SLIDE 15: NgRx Actions/Reducer/Effects/Selectors
├── docker-compose.yml            ← SLIDE 18: Docker local dev
└── .github/workflows/ci.yml      ← SLIDE 18: GitHub Actions CI/CD
```

---

## Prerequisites

| Tool        | Version  | Download |
|-------------|----------|----------|
| .NET SDK    | 8.0+     | https://dotnet.microsoft.com/download |
| Node.js     | 20+      | https://nodejs.org |
| Angular CLI | 18+      | `npm install -g @angular/cli` |
| Docker      | Optional | https://docker.com |

---

## Option 1 — Run Locally (Recommended for Training)

### Step 1: Start the .NET API

```bash
cd TaskManager/backend/TaskManagerAPI
dotnet run
```

- API runs at: **http://localhost:5000**
- Swagger UI: **http://localhost:5000/swagger**

**Demo login credentials (pre-seeded):**
- Email: `demo@example.com`
- Password: `Demo@123`

---

### Step 2: Start the Angular App

```bash
cd TaskManager/frontend/task-manager-ng
npm install --legacy-peer-deps
npm start
```

- Angular app: **http://localhost:4200**
- All `/api/*` calls are proxied to `http://localhost:5000`

---

## Option 2 — Docker Compose (One command)

```bash
cd TaskManager
docker compose up --build
```

- Frontend: http://localhost:4200
- Backend API: http://localhost:5000

---

## Slide-by-Slide Demo Guide

### SLIDE 4 – Component Architecture
- `task-card.component.ts` — **Presentational Component** (OnPush, @Input/@Output only)
- `task-list.component.ts` — **Smart Component** (injects Store, dispatches actions)
- `app.component.ts` — **Standalone Component** (no NgModule)

### SLIDE 5 – Dependency Injection & Services
- `auth.service.ts` — `providedIn: 'root'` singleton, tree-shakable
- `task.service.ts` — typed HTTP responses

### SLIDE 6 – Advanced Routing
- `app.routes.ts` — Lazy loading with `loadComponent()`, route guards
- `auth.guard.ts` — Functional `CanActivateFn` guards

### SLIDE 7 – Reactive Forms
- `login.component.ts` — FormBuilder + Validators
- `register.component.ts` — **Cross-field validation** (password match)
- `task-form.component.ts` — Create + Edit in one component

### SLIDE 9 – Middleware Pipeline
- `ErrorHandlingMiddleware.cs` — Global exception handler (registered FIRST)
- `CorrelationIdMiddleware.cs` — Adds X-Correlation-ID to every request
- `Program.cs` — See pipeline order comments

### SLIDE 10 – Entity Framework Core
- `AppDbContext.cs` — Code-first with Fluent API configuration + seed data
- `TaskRepository.cs` — `AsNoTracking()` for reads, tracked for writes

### SLIDE 11 – Clean Architecture
```
Domain → no dependencies
Application → depends on Domain
Infrastructure → depends on Application
API → depends on Application
```

### SLIDE 13 – HttpClient & Interceptors
- `auth.interceptor.ts` — Functional interceptor, attaches Bearer token
- `error.interceptor.ts` — Centralized HTTP error handling + auto-logout on 401

### SLIDE 14 – Authentication & Authorization
- `JwtService.cs` — Token generation, refresh token rotation
- `AuthService.cs` — BCrypt password hashing
- `TasksController.cs` — `[Authorize]` attribute, extracts user from claims

### SLIDE 15 – State Management with NgRx
```
Component dispatch → Action → Effect → API
                                     ↓
Component ← Selector ← Store ← Reducer ← Success/Failure Action
```
- `tasks.actions.ts` — `createActionGroup()` for organized type-safe actions
- `tasks.reducer.ts` — Entity adapter for normalized state
- `tasks.effects.ts` — API side effects (switchMap, mergeMap)
- `tasks.selectors.ts` — Memoized derived state (completion stats)

### SLIDE 16 – Performance
- `ChangeDetectionStrategy.OnPush` on TaskCardComponent
- `trackBy: trackById` in *ngFor
- `AsNoTracking()` for read-only EF queries

### SLIDE 18 – CI/CD
- `backend/Dockerfile` — Multi-stage build for .NET
- `frontend/Dockerfile` — Multi-stage build (Node → nginx)
- `.github/workflows/ci.yml` — Build → Test → Docker on every push

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, receive JWT |
| GET | `/api/tasks` | JWT | Get user's tasks |
| POST | `/api/tasks` | JWT | Create task |
| PUT | `/api/tasks/{id}` | JWT | Update task |
| PATCH | `/api/tasks/{id}/toggle` | JWT | Toggle completion |
| DELETE | `/api/tasks/{id}` | JWT | Delete task |

---

## Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend Framework | Angular 18 (Standalone Components) |
| State Management | NgRx 18 (Store, Effects, Entity) |
| HTTP Client | Angular HttpClient + Functional Interceptors |
| Forms | Angular Reactive Forms + Custom Validators |
| Backend Framework | ASP.NET Core 8 |
| ORM | Entity Framework Core 8 (InMemory) |
| Auth | JWT Bearer + BCrypt password hashing |
| Architecture | Clean Architecture (4-layer) |
| Containerization | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

*Training demo by Deepakkumar — ilink-systems.com*
