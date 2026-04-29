import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { DemandeService } from '../../core/services/demande';
import { filter } from 'rxjs';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private demandeService = inject(DemandeService);

  userRole = signal<string | null>('');
  userName = signal<string>('Utilisateur');
  pageTitle = signal<string>('Accueil');
  sidebarCollapsed = signal<boolean>(false);
  notificationCount = signal<number>(0);

  // Menu items dynamiques selon le rôle
  noviceMenuItems = [
    { label: 'Accueil', pageTitle: 'Accueil', route: '/dashboard', icon: 'home' },
    { label: 'Trouver un Mentor', pageTitle: 'Trouver un Mentor', route: '/trouver-mentor', icon: 'search' },
    { label: 'Mes Demandes', pageTitle: "Mes Demandes d'Accompagnement", route: '/mes-demandes', icon: 'document' },
    { label: 'Ressources', pageTitle: 'Ressources', route: '/ressources', icon: 'resource' },
    { label: 'Forum', pageTitle: 'Forum', route: '/forum', icon: 'forum' },
    { label: 'Guide', pageTitle: 'Guide', route: '/guide', icon: 'guide' },
  ];

  mentorMenuItems = [
    { label: 'Accueil', pageTitle: 'Accueil', route: '/dashboard', icon: 'home' },
    { label: 'Mes novices', pageTitle: 'Mes novices', route: '/mes-novices', icon: 'users' },
    { label: 'Demandes Reçues', pageTitle: 'Demandes Reçues', route: '/demandes-recues', icon: 'inbox' },
    { label: 'Ressources', pageTitle: 'Mes ressources', route: '/ressources', icon: 'resource' },
    { label: 'Forum', pageTitle: 'Forum', route: '/forum', icon: 'forum' },
    { label: 'Guide', pageTitle: 'Guide', route: '/guide', icon: 'guide' },
  ];

  adminMenuItems = [
    { label: 'Accueil', pageTitle: 'Accueil', route: '/dashboard', icon: 'home' },
    { label: 'Gestion Utilisateurs', pageTitle: 'Administration', route: '/admin-dashboard', icon: 'users' },
  ];

  menuItems = computed(() => {
    const role = this.userRole();
    if (role === 'ADMIN') {
      return this.adminMenuItems;
    } else if (role === 'MENTOR') {
      return this.mentorMenuItems;
    }
    return this.noviceMenuItems;
  });

  ngOnInit() {
    this.userRole.set(this.authService.getUserRole());
    this.userName.set(this.authService.getUserName() || 'Utilisateur');

    // Mettre à jour le titre de la page selon la route active
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updatePageTitle(event.urlAfterRedirects);
      // Rafraîchir les notifications à chaque navigation
      this.loadNotificationCount();
    });

    // Titre initial
    this.updatePageTitle(this.router.url);

    // Charger les notifications
    this.loadNotificationCount();
  }

  private loadNotificationCount() {
    const role = this.userRole();

    if (role === 'ADMIN') {
      this.notificationCount.set(0);
      return;
    }

    if (role === 'MENTOR') {
      // Mentor : nombre de demandes EN_ATTENTE reçues
      this.demandeService.getDemandesRecues().subscribe({
        next: (demandes) => {
          const count = demandes.filter(d => d.statut === 'EN_ATTENTE').length;
          this.notificationCount.set(count);
        },
        error: () => this.notificationCount.set(0)
      });
    } else {
      // Novice : nombre de demandes avec réponse (ACCEPTEE ou REFUSEE)
      this.demandeService.getMesDemandes().subscribe({
        next: (demandes) => {
          const count = demandes.filter(d => d.statut === 'ACCEPTEE' || d.statut === 'REFUSEE').length;
          this.notificationCount.set(count);
        },
        error: () => this.notificationCount.set(0)
      });
    }
  }

  private updatePageTitle(url: string) {
    const menuItem = [...this.noviceMenuItems, ...this.mentorMenuItems, ...this.adminMenuItems]
      .find(item => url.includes(item.route));
    if (menuItem) {
      this.pageTitle.set(menuItem.pageTitle);
    }
  }

  toggleSidebar() {
    this.sidebarCollapsed.update(v => !v);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
