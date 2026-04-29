import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth';
import { RessourceService, RessourcePayload } from '../../core/services/ressource';

interface RessourceItem {
  id: number;
  titre: string;
  description: string;
  type: string;
  url: string;
  createdAt?: string | null;
  auteur?: string | null;
}

@Component({
  selector: 'app-ressources',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ressources.html',
  styleUrl: './ressources.scss'
})
export class Ressources implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly ressourceService = inject(RessourceService);

  ressources: RessourceItem[] = [];
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  editingId: number | null = null;

  formModel: RessourcePayload = {
    titre: '',
    description: '',
    type: '',
    url: ''
  };

  ngOnInit(): void {
    this.loadRessources();
  }

  get isMentor(): boolean {
    return this.authService.getUserRole() === 'MENTOR';
  }

  loadRessources(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.ressourceService.getAllRessources().subscribe({
      next: (items) => {
        this.ressources = (items ?? []).map((item: any) => this.mapRessource(item));
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les ressources pour le moment.';
        this.ressources = [];
        this.isLoading = false;
      }
    });
  }

  submitForm(): void {
    if (!this.isMentor || this.isSaving) return;

    const payload: RessourcePayload = {
      titre: this.formModel.titre.trim(),
      description: this.formModel.description.trim(),
      type: this.formModel.type.trim(),
      url: this.formModel.url.trim()
    };

    if (!payload.titre || !payload.description || !payload.type || !payload.url) {
      this.errorMessage = 'Tous les champs sont obligatoires.';
      this.successMessage = '';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request$ = this.editingId
      ? this.ressourceService.updateRessource(this.editingId, payload)
      : this.ressourceService.createRessource(payload);

    request$.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Ressource mise a jour.' : 'Ressource creee avec succes.';
        this.resetForm();
        this.loadRessources();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Operation impossible. Verifiez les donnees et reessayez.';
        this.isSaving = false;
      }
    });
  }

  startEdit(ressource: RessourceItem): void {
    if (!this.isMentor) return;
    this.editingId = ressource.id;
    this.formModel = {
      titre: ressource.titre,
      description: ressource.description,
      type: ressource.type,
      url: ressource.url
    };
    this.successMessage = '';
    this.errorMessage = '';
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteRessource(id: number): void {
    if (!this.isMentor || this.isSaving) return;
    const confirmed = globalThis.confirm('Supprimer cette ressource ?');
    if (!confirmed) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.ressourceService.deleteRessource(id).subscribe({
      next: () => {
        this.successMessage = 'Ressource supprimee.';
        if (this.editingId === id) {
          this.resetForm();
        }
        this.loadRessources();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Suppression impossible.';
        this.isSaving = false;
      }
    });
  }

  trackById(_: number, item: RessourceItem): number {
    return item.id;
  }

  private resetForm(): void {
    this.editingId = null;
    this.formModel = { titre: '', description: '', type: '', url: '' };
  }

  private mapRessource(item: any): RessourceItem {
    return {
      id: Number(item?.id ?? 0),
      titre: item?.titre ?? item?.title ?? 'Ressource sans titre',
      description: item?.description ?? item?.contenu ?? '',
      type: item?.type ?? 'Autre',
      url: item?.url ?? item?.lien ?? '',
      createdAt: item?.createdAt ?? item?.dateCreation ?? null,
      auteur: item?.mentorName ?? item?.auteur ?? null
    };
  }
}
