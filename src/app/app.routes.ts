import { Routes } from '@angular/router';
import { Login } from './pages/auth/login/login';
import { authGuard } from './core/guards/auth-guard';
import { Dashboard } from './pages/dashboard/dashboard';
import { Register } from './pages/auth/register/register';
import { MainLayout } from './layout/main-layout/main-layout';
import { MesDemandes } from './pages/novice/mes-demandes/mes-demandes';
import { TrouverMentor } from './pages/novice/trouver-mentor/trouver-mentor';
import { DemandesRecues } from './pages/mentor/demandes-recues/demandes-recues';
import { MesNovices } from './pages/mentor/mes-novices/mes-novices';
import { Profil } from './pages/profil/profil';
import { Home } from './pages/home/home';
import { AdminDashboard } from './pages/admin/admin-dashboard/admin-dashboard';
import { Ressources } from './pages/ressources/ressources';
import { Guide } from './pages/guide/guide';
import { Forum } from './pages/forum/forum';

export const routes: Routes = [
  // Page d'accueil publique (portail SaaS)
  { path: '', component: Home, pathMatch: 'full' },

  // Authentification
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  // Espace protégé (dashboard)
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'trouver-mentor', component: TrouverMentor },
      { path: 'mes-demandes', component: MesDemandes },
      { path: 'demandes-recues', component: DemandesRecues },
      { path: 'mes-novices', component: MesNovices },
      { path: 'ressources', component: Ressources },
      { path: 'guide', component: Guide },
      { path: 'forum', component: Forum },
      { path: 'profil', component: Profil },
      { path: 'admin-dashboard', component: AdminDashboard }
    ]
  }
];
