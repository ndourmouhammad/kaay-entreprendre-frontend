import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemandeService } from '../../../core/services/demande';

@Component({
  selector: 'app-mes-novices',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mes-novices.html',
  styleUrl: './mes-novices.scss'
})
export class MesNovices implements OnInit {
  private demandeService = inject(DemandeService);

  novices: any[] = [];
  filteredNovices: any[] = [];
  isLoading: boolean = true;
  isMobile: boolean = false;
  searchQuery: string = '';

  // Pagination
  currentPage: number = 1;
  pageSize: number = 6; // Affichage sous forme de cartes

  ngOnInit() {
    this.checkScreenSize();
    this.chargerNovices();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth < 700;
  }

  chargerNovices() {
    this.demandeService.getNovices().subscribe({
      next: (data) => {
        this.novices = data;
        this.filteredNovices = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des novices', err);
        this.novices = [];
        this.filteredNovices = [];
        this.isLoading = false;
      }
    });
  }

  filterNovices() {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredNovices = this.novices;
      this.currentPage = 1;
      return;
    }
    this.filteredNovices = this.novices.filter(n =>
      (n.name && n.name.toLowerCase().includes(query)) ||
      (n.email && n.email.toLowerCase().includes(query)) ||
      (n.secteurActivite && n.secteurActivite.toLowerCase().includes(query))
    );
    this.currentPage = 1;
  }

  // ─── Pagination ───
  get totalPages(): number {
    return Math.ceil(this.filteredNovices.length / this.pageSize);
  }

  get paginatedNovices(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredNovices.slice(start, start + this.pageSize);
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

  // Helpers pour l'avatar
  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getAvatarColor(name: string): string {
    if (!name) return '#1B3A5C';
    const colors = [
      '#1B3A5C', '#E8942E', '#2E8547', '#8E44AD',
      '#2C3E50', '#E74C3C', '#16A085', '#D35400'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }
}
