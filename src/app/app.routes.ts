import { Routes } from '@angular/router';
import {Login} from './pages/auth/login/login';
import {authGuard} from './core/guards/auth-guard';
import {Dashboard} from './pages/dashboard/dashboard';
import {Register} from './pages/auth/register/register';
import {MainLayout} from './layout/main-layout/main-layout';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard], // On protège tout le layout
    children: [
      { path: 'dashboard', component: Dashboard },
      // Plus tard, nous ajouterons ici : 'mes-demandes', 'demandes-recues', etc.
    ]
  },

  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
