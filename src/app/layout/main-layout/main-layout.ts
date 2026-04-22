import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth';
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

  userRole = signal<string | null>('');
  userName = signal<string>('Utilisateur');
  pageTitle = signal<string>('Accueil');
  sidebarCollapsed = signal<boolean>(false);

  // Menu items dynamiques selon le rôle
  noviceMenuItems = [
    { label: 'Accueil', pageTitle: 'Accueil', route: '/dashboard', icon: 'home' },
    { label: 'Trouver un Mentor', pageTitle: 'Trouver un Mentor', route: '/trouver-mentor', icon: 'search' },
    { label: 'Mes Demandes', pageTitle: "Mes Demandes d'Accompagnement", route: '/mes-demandes', icon: 'document' },
    { label: 'Forum', pageTitle: 'Forum', route: '/forum', icon: 'forum' },
    { label: 'Guide', pageTitle: 'Guide', route: '/guide', icon: 'guide' },
  ];

  mentorMenuItems = [
    { label: 'Accueil', pageTitle: 'Accueil', route: '/dashboard', icon: 'home' },
    { label: 'Mes novices', pageTitle: 'Mes novices', route: '/mes-novices', icon: 'users' },
    { label: 'Demandes Reçues', pageTitle: 'Demandes Reçues', route: '/demandes-recues', icon: 'inbox' },
    { label: 'Forum', pageTitle: 'Forum', route: '/forum', icon: 'forum' },
    { label: 'Guide', pageTitle: 'Guide', route: '/guide', icon: 'guide' },
  ];

  menuItems = computed(() => {
    return this.userRole() === 'MENTOR' ? this.mentorMenuItems : this.noviceMenuItems;
  });

  ngOnInit() {
    this.userRole.set(this.authService.getUserRole());
    this.userName.set(this.authService.getUserName() || 'Utilisateur');

    // Mettre à jour le titre de la page selon la route active
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updatePageTitle(event.urlAfterRedirects);
    });

    // Titre initial
    this.updatePageTitle(this.router.url);
  }

  private updatePageTitle(url: string) {
    const menuItem = [...this.noviceMenuItems, ...this.mentorMenuItems]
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
