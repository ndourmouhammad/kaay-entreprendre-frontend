import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profil.html',
  styleUrl: './profil.scss'
})
export class Profil implements OnInit {
  private authService = inject(AuthService);
  
  profil: any = null;
  isLoading: boolean = true;
  error: string = '';

  ngOnInit() {
    this.chargerProfil();
  }

  chargerProfil() {
    this.authService.getProfile().subscribe({
      next: (data) => {
        this.profil = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de chargement du profil', err);
        this.error = 'Impossible de charger les informations du profil.';
        this.isLoading = false;
      }
    });
  }

  getRoleLabel(roles: any[]): string {
    if (!roles || roles.length === 0) return 'Utilisateur';
    const role = typeof roles[0] === 'string' ? roles[0] : roles[0].authority || roles[0].name;
    if (role.includes('MENTOR')) return 'Mentor';
    if (role.includes('NOVICE')) return 'Novice';
    if (role.includes('ADMIN')) return 'Administrateur';
    return role.replace('ROLE_', '');
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getAvatarColor(name: string): string {
    if (!name) return '#1B3A5C';
    const colors = ['#1B3A5C', '#E8942E', '#2E8547', '#8E44AD', '#2C3E50', '#E74C3C', '#16A085', '#D35400'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }
}
