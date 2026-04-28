import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService, UserProfileDTO } from '../../../core/services/admin';
import { FormsModule } from '@angular/forms';
import { getPrimaryRole } from '../../../core/utils/roles';
import { toBackendFileUrl } from '../../../core/utils/files';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss'
})
export class AdminDashboard implements OnInit {
  private readonly adminService = inject(AdminService);
  
  users: UserProfileDTO[] = [];

  get activeUsersCount(): number {
    return this.users.filter(u => u.statut === 'ACTIF').length;
  }

  get suspendedUsersCount(): number {
    return this.users.filter(u => u.statut === 'SUSPENDU').length;
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des utilisateurs', err);
      }
    });
  }

  getPrimaryRole(roles?: string[]): string {
    return getPrimaryRole(roles);
  }

  getRoleClass(roles?: string[]): string {
    const role = this.getPrimaryRole(roles);
    switch (role) {
      case 'MENTOR': return 'role-mentor';
      case 'NOVICE': return 'role-novice';
      case 'ADMIN': return 'role-admin';
      default: return 'role-default';
    }
  }

  getStatusClass(statut: string): string {
    switch (statut) {
      case 'ACTIF': return 'status-active';
      case 'SUSPENDU': 
      case 'DESACTIVE': return 'status-suspended';
      case 'EN_ATTENTE': return 'status-pending';
      default: return 'status-suspended';
    }
  }

  toggleStatus(user: UserProfileDTO): void {
    const nouveauStatut = user.statut === 'ACTIF' ? 'SUSPENDU' : 'ACTIF';
    
    if (confirm(`Êtes-vous sûr de vouloir ${nouveauStatut === 'SUSPENDU' ? 'suspendre' : 'réactiver'} l'utilisateur ${user.name} ?`)) {
      this.adminService.updateUserStatus(user.id, nouveauStatut).subscribe({
        next: (updatedUser) => {
          // Mettre à jour l'utilisateur dans la liste locale
          const index = this.users.findIndex(u => u.id === updatedUser.id);
          if (index !== -1) {
            this.users[index] = updatedUser;
          }
        },
        error: (err) => {
          console.error('Erreur lors de la mise à jour du statut', err);
          alert('Une erreur est survenue lors de la mise à jour du statut.');
        }
      });
    }
  }

  deleteUser(id: number): void {
    if (confirm('ATTENTION: Cette action est irréversible. Êtes-vous sûr de vouloir supprimer définitivement cet utilisateur ?')) {
      this.adminService.deleteUser(id).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== id);
        },
        error: (err) => {
          console.error('Erreur lors de la suppression', err);
          alert("Une erreur est survenue lors de la suppression de l'utilisateur.");
        }
      });
    }
  }

  getPhotoUrl(photoPath: string): string {
    return toBackendFileUrl(photoPath, 'assets/default-avatar.png');
  }
}

