import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth';

interface DashboardAction {
  title: string;
  description: string;
  route: string;
  cta: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly authService = inject(AuthService);

  readonly userRole = this.authService.getUserRole() ?? 'UTILISATEUR';
  readonly userName = this.authService.getUserName() ?? 'Utilisateur';

  readonly noviceActions: DashboardAction[] = [
    {
      title: 'Trouver un mentor',
      description: 'Parcourez les mentors disponibles et envoyez votre demande d accompagnement.',
      route: '/trouver-mentor',
      cta: 'Voir les mentors'
    },
    {
      title: 'Suivre mes demandes',
      description: 'Consultez rapidement le statut de vos demandes envoyees.',
      route: '/mes-demandes',
      cta: 'Ouvrir mes demandes'
    },
    {
      title: 'Explorer les ressources',
      description: 'Lisez les ressources partagees par votre mentor pour progresser.',
      route: '/ressources',
      cta: 'Voir les ressources'
    }
  ];

  readonly mentorActions: DashboardAction[] = [
    {
      title: 'Demandes recues',
      description: 'Traitez les nouvelles demandes d accompagnement en attente.',
      route: '/demandes-recues',
      cta: 'Gerer les demandes'
    },
    {
      title: 'Mes novices',
      description: 'Retrouvez vos novices et suivez leur evolution.',
      route: '/mes-novices',
      cta: 'Voir mes novices'
    },
    {
      title: 'Publier du contenu',
      description: 'Ajoutez des ressources et des guides utiles pour votre communaute.',
      route: '/ressources',
      cta: 'Ajouter des ressources'
    }
  ];

  readonly adminActions: DashboardAction[] = [
    {
      title: 'Gestion des utilisateurs',
      description: 'Supervisez les comptes et le bon fonctionnement global de la plateforme.',
      route: '/admin-dashboard',
      cta: 'Ouvrir administration'
    }
  ];

  get roleLabel(): string {
    if (this.userRole === 'MENTOR') return 'Mentor';
    if (this.userRole === 'NOVICE') return 'Novice';
    if (this.userRole === 'ADMIN') return 'Administrateur';
    return this.userRole;
  }

  get roleActions(): DashboardAction[] {
    if (this.userRole === 'MENTOR') return this.mentorActions;
    if (this.userRole === 'ADMIN') return this.adminActions;
    return this.noviceActions;
  }
}
