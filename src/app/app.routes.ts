import { Routes } from '@angular/router';
import {Login} from './pages/auth/login/login';
import {authGuard} from './core/guards/auth-guard';
import {Dashboard} from './pages/dashboard/dashboard';
import {Register} from './pages/auth/register/register';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
