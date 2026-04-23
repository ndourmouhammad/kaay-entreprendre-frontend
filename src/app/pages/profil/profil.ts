import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profil.html',
  styleUrl: './profil.scss'
})
export class Profil implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  
  profil: any = null;
  isLoading: boolean = true;
  error: string = '';

  isEditing: boolean = false;
  isSaving: boolean = false;
  
  // Fichiers pour l'upload
  selectedPhoto: File | null = null;
  selectedCv: File | null = null;
  photoPreview: string | null = null;
  
  // URL sécurisée pour l'affichage
  securePhotoUrl: string | null = null;

  editData: any = {
    name: '',
    adresse: '',
    telephone: ''
  };

  ngOnInit() {
    this.chargerProfil();
  }

  ngOnDestroy() {
    if (this.securePhotoUrl) {
      URL.revokeObjectURL(this.securePhotoUrl);
    }
    if (this.photoPreview) {
      URL.revokeObjectURL(this.photoPreview);
    }
  }

  chargerProfil() {
    this.authService.getProfile().subscribe({
      next: (data) => {
        this.profil = data;
        this.isLoading = false;
        if (data.photo) {
          this.loadSecurePhoto(data.photo);
        }
      },
      error: (err) => {
        console.error('Erreur de chargement du profil', err);
        this.error = 'Impossible de charger les informations du profil.';
        this.isLoading = false;
      }
    });
  }

  loadSecurePhoto(path: string) {
    if (!path) return;
    const url = this.getFileUrl(path);
    // On requête l'image en tant que blob pour que l'intercepteur ajoute le token
    this.http.get(url, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        if (this.securePhotoUrl) {
          URL.revokeObjectURL(this.securePhotoUrl);
        }
        this.securePhotoUrl = URL.createObjectURL(blob);
      },
      error: (err) => console.error('Impossible de charger la photo sécurisée', err)
    });
  }

  downloadSecureCv(e: Event) {
    e.preventDefault();
    if (!this.profil || !this.profil.cv) return;
    const url = this.getFileUrl(this.profil.cv);
    // On télécharge le CV avec le token via HttpClient
    this.http.get(url, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        const filename = this.profil.cv.split('/').pop() || 'mon_cv.pdf';
        a.download = filename;
        a.click();
        URL.revokeObjectURL(objectUrl);
      },
      error: (err) => console.error('Impossible de télécharger le CV', err)
    });
  }

  startEdit() {
    this.editData = {
      name: this.profil.name || '',
      adresse: this.profil.adresse || '',
      telephone: this.profil.telephone || ''
    };
    this.selectedPhoto = null;
    this.selectedCv = null;
    this.photoPreview = null;
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    this.selectedPhoto = null;
    this.selectedCv = null;
    this.photoPreview = null;
  }

  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedPhoto = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.photoPreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  onCvSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedCv = file;
    }
  }

  saveProfile() {
    this.isSaving = true;
    
    const formData = new FormData();
    if (this.selectedPhoto) {
      formData.append('photo', this.selectedPhoto);
    }
    if (this.selectedCv) {
      formData.append('cv', this.selectedCv);
    }

    this.authService.updateProfileWithUpload(
      this.editData.name, 
      this.editData.adresse, 
      this.editData.telephone, 
      formData
    ).subscribe({
      next: (updatedProfile) => {
        // Recharge le profil ou met à jour localement
        this.profil = { ...this.profil, ...this.editData };
        if (updatedProfile && updatedProfile.name) {
          this.profil = updatedProfile;
        }
        // Si on a choisi une nouvelle photo/CV on peut recharger complètement la page ou le profil 
        // pour être sûr d'avoir les bonnes URL S3/Locales.
        if (this.selectedPhoto || this.selectedCv) {
          this.chargerProfil();
        }
        
        this.isEditing = false;
        this.isSaving = false;
        this.selectedPhoto = null;
        this.selectedCv = null;
        this.photoPreview = null;
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour du profil', err);
        this.isSaving = false;
      }
    });
  }

  // Helper pour construire l'URL complète des fichiers (photo, cv)
  getFileUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
      return path;
    }
    const baseUrl = 'http://localhost:8080';
    return path.startsWith('/') ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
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
