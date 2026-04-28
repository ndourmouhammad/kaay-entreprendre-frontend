import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DemandeService } from '../../../core/services/demande';
import { toBackendFileUrl } from '../../../core/utils/files';

@Component({
  selector: 'app-demandes-recues',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './demandes-recues.html',
  styleUrl: './demandes-recues.scss'
})
export class DemandesRecues implements OnInit {
  private readonly demandeService = inject(DemandeService);
  private readonly http = inject(HttpClient);

  demandes: any[] = [];
  isLoading: boolean = true;
  isMobile: boolean = false;

  // Pagination
  currentPage: number = 1;
  pageSize: number = 4;

  stats = {
    enCours: 0,
    nouvelles: 0,
    traitees: 0
  };

  ngOnInit() {
    this.checkScreenSize();
    this.chargerDemandes();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth < 700;
  }

  selectedDemande: any = null;

  openDetails(demande: any) {
    this.selectedDemande = demande;
    if (demande.novicePhoto) {
      this.loadSecurePhoto(demande.novicePhoto);
    } else {
      this.secureNovicePhotoUrl = null;
    }
  }

  closeDetails() {
    this.selectedDemande = null;
  }

  chargerDemandes() {
    this.demandeService.getDemandesRecues().subscribe({
      next: (data: any[]) => {
        this.demandes = data;
        this.calculerStats();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Erreur lors du chargement', err);
        this.demandes = [];
        this.calculerStats();
        this.isLoading = false;
      }
    });
  }

  calculerStats() {
    this.stats.enCours = this.demandes.filter(d => d.statut === 'ACCEPTEE').length;
    this.stats.nouvelles = this.demandes.filter(d => d.statut === 'EN_ATTENTE').length;
    this.stats.traitees = this.demandes.filter(d =>
      d.statut === 'ACCEPTEE' || d.statut === 'REFUSEE' || d.statut === 'ANNULEE'
    ).length;
  }

  // ─── Pagination ───
  get totalPages(): number {
    return Math.ceil(this.demandes.length / this.pageSize);
  }

  get paginatedDemandes(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.demandes.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  prevPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const jours = date.getDate().toString().padStart(2, '0');
    const moisNoms = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    const mois = moisNoms[date.getMonth()];
    const annee = date.getFullYear();
    return `${jours} ${mois} ${annee}`;
  }

  getStatutLabel(statut: string): string {
    const labels: Record<string, string> = {
      'ACCEPTEE': 'Acceptée',
      'EN_ATTENTE': 'En attente',
      'REFUSEE': 'Refusée',
      'ANNULEE': 'Annulée'
    };
    return labels[statut] || statut;
  }

  changerStatut(id: number, nouveauStatut: string) {
    this.demandeService.updateStatut(id, nouveauStatut).subscribe({
      next: () => {
        const demande = this.demandes.find(d => d.id === id);
        if (demande) {
          demande.statut = nouveauStatut;
          this.calculerStats();
          if (this.selectedDemande?.id === id) {
            this.selectedDemande.statut = nouveauStatut;
          }
        }
      },
      error: (err: any) => console.error('Erreur lors de la mise à jour', err)
    });
  }

  // Helper pour construire l'URL complète des fichiers
  getFileUrl(path: string): string {
    return toBackendFileUrl(path);
  }

  secureNovicePhotoUrl: string | null = null;

  loadSecurePhoto(path: string) {
    if (!path) return;
    const url = this.getFileUrl(path);
    this.http.get(url, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        if (this.secureNovicePhotoUrl) {
          URL.revokeObjectURL(this.secureNovicePhotoUrl);
        }
        this.secureNovicePhotoUrl = URL.createObjectURL(blob);
      },
      error: (err) => console.error('Impossible de charger la photo sécurisée', err)
    });
  }

  downloadSecureCv(e: Event, path: string) {
    e.preventDefault();
    if (!path) return;
    const url = this.getFileUrl(path);
    this.http.get(url, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        const filename = path.split('/').pop() || 'cv_novice.pdf';
        a.download = filename;
        a.click();
        URL.revokeObjectURL(objectUrl);
      },
      error: (err) => console.error('Impossible de télécharger le CV', err)
    });
  }
}
