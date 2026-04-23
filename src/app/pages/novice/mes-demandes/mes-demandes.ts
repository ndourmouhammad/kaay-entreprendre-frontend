import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DemandeService } from '../../../core/services/demande';

@Component({
  selector: 'app-mes-demandes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mes-demandes.html',
  styleUrl: './mes-demandes.scss'
})
export class MesDemandes implements OnInit {
  private demandeService = inject(DemandeService);

  demandes: any[] = [];
  isLoading: boolean = true;
  isMobile: boolean = false;

  // Pagination
  currentPage: number = 1;
  pageSize: number = 4;

  stats = {
    totales: 0,
    enAttente: 0,
    acceptees: 0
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

  chargerDemandes() {
    this.demandeService.getMesDemandes().subscribe({
      next: (data) => {
        this.demandes = data;
        this.calculerStats();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des demandes', err);
        this.demandes = [];
        this.calculerStats();
        this.isLoading = false;
      }
    });
  }

  calculerStats() {
    this.stats.totales = this.demandes.length;
    this.stats.enAttente = this.demandes.filter(d => d.statut === 'EN_ATTENTE').length;
    this.stats.acceptees = this.demandes.filter(d => d.statut === 'ACCEPTEE').length;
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
}
