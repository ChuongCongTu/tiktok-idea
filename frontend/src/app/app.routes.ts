import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },

  // Auth routes
  {
    path: '',
    loadComponent: () =>
      import('./shared/layouts/auth-layout/auth-layout.component').then(
        (m) => m.AuthLayoutComponent
      ),
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(
            (m) => m.LoginComponent
          ),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then(
            (m) => m.RegisterComponent
          ),
      },
    ],
  },

  // App routes
  {
    path: '',
    loadComponent: () =>
      import('./shared/layouts/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
      },
      {
        path: 'ideas',
        loadComponent: () =>
          import('./features/ideas/pages/idea-list/idea-list.component').then(
            (m) => m.IdeaListComponent
          ),
      },
      {
        path: 'ideas/new',
        loadComponent: () =>
          import('./features/ideas/pages/idea-form/idea-form.component').then(
            (m) => m.IdeaFormComponent
          ),
      },
      {
        path: 'ideas/:id',
        loadComponent: () =>
          import(
            './features/ideas/pages/idea-detail/idea-detail.component'
          ).then((m) => m.IdeaDetailComponent),
      },
      {
        path: 'ideas/:id/edit',
        loadComponent: () =>
          import('./features/ideas/pages/idea-form/idea-form.component').then(
            (m) => m.IdeaFormComponent
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import(
            './features/categories/pages/category-list/category-list.component'
          ).then((m) => m.CategoryListComponent),
      },
    ],
  },

  {
    path: '**',
    redirectTo: 'dashboard',
  },
];