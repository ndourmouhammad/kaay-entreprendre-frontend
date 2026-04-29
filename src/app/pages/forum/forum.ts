import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ForumService } from '../../core/services/forum';
import { CommentaireResponse, SujetResponse } from '../../core/models/forum.model';

@Component({
  selector: 'app-forum',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forum.html',
  styleUrl: './forum.scss'
})
export class Forum implements OnInit {
  private readonly forumService = inject(ForumService);

  sujets: SujetResponse[] = [];
  selectedSujet: SujetResponse | null = null;
  selectedSujetId: number | null = null;
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  sujetForm = { titre: '', contenu: '' };
  commentaireForm = { contenu: '' };

  editingSujetId: number | null = null;
  editingCommentaireId: number | null = null;
  editingCommentaireContent = '';

  ngOnInit(): void {
    this.loadSujets();
  }

  loadSujets(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.forumService.getAllSujets().subscribe({
      next: (items) => {
        this.sujets = (items ?? []).map((item) => this.mapSujet(item));
        this.isLoading = false;
        if (this.selectedSujetId !== null) {
          this.openSujet(this.selectedSujetId);
        }
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les sujets.';
        this.sujets = [];
        this.isLoading = false;
      }
    });
  }

  submitSujet(): void {
    if (this.isSaving) return;
    const payload = {
      titre: this.sujetForm.titre.trim(),
      contenu: this.sujetForm.contenu.trim()
    };
    if (!payload.titre || !payload.contenu) {
      this.errorMessage = 'Le titre et le contenu du sujet sont obligatoires.';
      this.successMessage = '';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request$ = this.editingSujetId
      ? this.forumService.updateSujet(this.editingSujetId, payload)
      : this.forumService.createSujet(payload);

    request$.subscribe({
      next: () => {
        this.successMessage = this.editingSujetId ? 'Sujet mis a jour.' : 'Sujet cree.';
        this.resetSujetForm();
        this.loadSujets();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Operation impossible sur le sujet.';
        this.isSaving = false;
      }
    });
  }

  openSujet(id: number): void {
    this.selectedSujetId = id;
    this.commentaireForm.contenu = '';
    this.editingCommentaireId = null;
    this.editingCommentaireContent = '';
    this.forumService.getSujetById(id).subscribe({
      next: (item) => {
        this.selectedSujet = this.mapSujet(item);
      },
      error: () => {
        this.errorMessage = 'Impossible de charger le detail du sujet.';
      }
    });
  }

  startEditSujet(sujet: SujetResponse): void {
    this.editingSujetId = sujet.id;
    this.sujetForm = { titre: sujet.titre, contenu: sujet.contenu };
  }

  cancelEditSujet(): void {
    this.resetSujetForm();
  }

  deleteSujet(id: number): void {
    if (!globalThis.confirm('Supprimer ce sujet et ses commentaires ?')) return;
    this.forumService.deleteSujet(id).subscribe({
      next: () => {
        this.successMessage = 'Sujet supprime.';
        if (this.selectedSujetId === id) {
          this.selectedSujetId = null;
          this.selectedSujet = null;
        }
        this.loadSujets();
      },
      error: () => {
        this.errorMessage = 'Suppression du sujet impossible.';
      }
    });
  }

  submitCommentaire(): void {
    if (!this.selectedSujetId) return;
    const sujetId = this.selectedSujetId;
    const contenu = this.commentaireForm.contenu.trim();
    if (!contenu) return;

    this.forumService.createCommentaire(sujetId, { contenu }).subscribe({
      next: () => {
        this.commentaireForm.contenu = '';
        this.openSujet(sujetId);
      },
      error: () => {
        this.errorMessage = 'Ajout du commentaire impossible.';
      }
    });
  }

  startEditCommentaire(commentaire: CommentaireResponse): void {
    this.editingCommentaireId = commentaire.id;
    this.editingCommentaireContent = commentaire.contenu;
  }

  cancelEditCommentaire(): void {
    this.editingCommentaireId = null;
    this.editingCommentaireContent = '';
  }

  saveCommentaire(commentaireId: number): void {
    if (!this.selectedSujetId) return;
    const sujetId = this.selectedSujetId;
    const contenu = this.editingCommentaireContent.trim();
    if (!contenu) return;
    this.forumService.updateCommentaire(commentaireId, { contenu }).subscribe({
      next: () => {
        this.cancelEditCommentaire();
        this.openSujet(sujetId);
      },
      error: () => {
        this.errorMessage = 'Mise a jour du commentaire impossible.';
      }
    });
  }

  deleteCommentaire(commentaireId: number): void {
    if (!this.selectedSujetId) return;
    const sujetId = this.selectedSujetId;
    if (!globalThis.confirm('Supprimer ce commentaire ?')) return;
    this.forumService.deleteCommentaire(commentaireId).subscribe({
      next: () => {
        this.openSujet(sujetId);
      },
      error: () => {
        this.errorMessage = 'Suppression du commentaire impossible.';
      }
    });
  }

  trackSujet(_: number, item: SujetResponse): number {
    return item.id;
  }

  trackCommentaire(_: number, item: CommentaireResponse): number {
    return item.id;
  }

  private resetSujetForm(): void {
    this.editingSujetId = null;
    this.sujetForm = { titre: '', contenu: '' };
  }

  private mapSujet(item: SujetResponse): SujetResponse {
    return {
      id: Number(item?.id ?? 0),
      titre: item?.titre ?? 'Sujet',
      contenu: item?.contenu ?? '',
      auteurName: item?.auteurName ?? item?.mentorName ?? null,
      createdAt: item?.createdAt ?? null,
      commentaires: (item?.commentaires ?? []).map((commentaire: CommentaireResponse) => ({
        id: Number(commentaire?.id ?? 0),
        contenu: commentaire?.contenu ?? commentaire?.message ?? '',
        auteurName: commentaire?.auteurName ?? null,
        createdAt: commentaire?.createdAt ?? null
      }))
    };
  }
}
