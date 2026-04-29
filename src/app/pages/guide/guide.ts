import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth';
import { EtapePayload, GuidePayload, GuideService } from '../../core/services/guide';

interface EtapeItem {
  id?: number;
  titre: string;
  description: string;
}

interface GuideItem {
  id: number;
  titre: string;
  contenu: string;
  mentorName?: string | null;
  createdAt?: string | null;
  etapes: EtapeItem[];
}

@Component({
  selector: 'app-guide',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './guide.html',
  styleUrl: './guide.scss'
})
export class Guide implements OnInit {
  private readonly expandedGuideStorageKey = 'guide_expanded_id';
  private readonly authService = inject(AuthService);
  private readonly guideService = inject(GuideService);

  guides: GuideItem[] = [];
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  expandedGuideId: number | null = null;

  formModel: GuidePayload = {
    titre: '',
    contenu: '',
    etapes: [{ titre: '', description: '' }]
  };

  ngOnInit(): void {
    this.restoreExpandedGuide();
    this.loadGuides();
  }

  get isMentor(): boolean {
    return this.authService.getUserRole() === 'MENTOR';
  }

  loadGuides(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.guideService.getAllGuides().subscribe({
      next: (items) => {
        this.guides = (items ?? []).map((item: any) => this.mapGuide(item));
        if (this.expandedGuideId !== null) {
          const exists = this.guides.some((guide) => guide.id === this.expandedGuideId);
          if (!exists) {
            this.expandedGuideId = null;
            this.clearExpandedGuide();
          }
        }
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les guides pour le moment.';
        this.guides = [];
        this.isLoading = false;
      }
    });
  }

  addEtape(): void {
    this.formModel.etapes.push({ titre: '', description: '' });
  }

  addEtapeAfter(index: number): void {
    this.formModel.etapes.splice(index + 1, 0, { titre: '', description: '' });
  }

  removeEtape(index: number): void {
    if (this.formModel.etapes.length <= 1) return;
    this.formModel.etapes.splice(index, 1);
  }

  submitGuide(): void {
    if (!this.isMentor || this.isSaving) return;

    const cleanedEtapes: EtapePayload[] = this.formModel.etapes
      .map((e) => ({
        titre: (e.titre ?? '').trim(),
        description: (e.description ?? '').trim()
      }))
      .filter((e) => e.titre && e.description);

    const payload: GuidePayload = {
      titre: this.formModel.titre.trim(),
      contenu: this.formModel.contenu.trim(),
      etapes: cleanedEtapes
    };

    if (!payload.titre || !payload.contenu || payload.etapes.length === 0) {
      this.errorMessage = 'Le titre, le contenu et au moins une etape sont obligatoires.';
      this.successMessage = '';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.guideService.createGuide(payload).subscribe({
      next: () => {
        this.successMessage = 'Guide cree avec succes.';
        this.formModel = { titre: '', contenu: '', etapes: [{ titre: '', description: '' }] };
        this.loadGuides();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Creation du guide impossible.';
        this.isSaving = false;
      }
    });
  }

  trackGuide(_: number, item: GuideItem): number {
    return item.id;
  }

  trackEtape(index: number): number {
    return index;
  }

  toggleDetails(guideId: number): void {
    this.expandedGuideId = this.expandedGuideId === guideId ? null : guideId;
    if (this.expandedGuideId === null) {
      this.clearExpandedGuide();
    } else {
      this.saveExpandedGuide(this.expandedGuideId);
    }
  }

  isExpanded(guideId: number): boolean {
    return this.expandedGuideId === guideId;
  }

  private saveExpandedGuide(guideId: number): void {
    globalThis.localStorage.setItem(this.expandedGuideStorageKey, String(guideId));
  }

  private restoreExpandedGuide(): void {
    const storedId = globalThis.localStorage.getItem(this.expandedGuideStorageKey);
    if (!storedId) return;
    const parsedId = Number(storedId);
    this.expandedGuideId = Number.isFinite(parsedId) ? parsedId : null;
  }

  private clearExpandedGuide(): void {
    globalThis.localStorage.removeItem(this.expandedGuideStorageKey);
  }

  private mapGuide(item: any): GuideItem {
    return {
      id: Number(item?.id ?? 0),
      titre: item?.titre ?? 'Guide',
      contenu: item?.contenu ?? '',
      mentorName: item?.mentorName ?? null,
      createdAt: item?.createdAt ?? null,
      etapes: (item?.etapes ?? []).map((etape: any) => ({
        id: etape?.id,
        titre: etape?.titre ?? 'Etape',
        description: etape?.description ?? ''
      }))
    };
  }
}
