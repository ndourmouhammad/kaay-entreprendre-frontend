import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemandeService } from '../../../core/services/demande';

@Component({
  selector: 'app-trouver-mentor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trouver-mentor.html',
  styleUrl: './trouver-mentor.scss'
})
export class TrouverMentor implements OnInit {
  private demandeService = inject(DemandeService);

  mentors: any[] = [];
  filteredMentors: any[] = [];
  isLoading: boolean = true;
  isMobile: boolean = false;
  searchQuery: string = '';

  // Modal state
  showModal: boolean = false;
  modalStep: 'VIEW' | 'SEND' = 'VIEW';
  selectedMentor: any = null;
  demandeMessage: string = '';
  isSending: boolean = false;
  sendSuccess: boolean = false;
  sendError: string = '';

  ngOnInit() {
    this.checkScreenSize();
    this.chargerMentors();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth < 700;
  }

  chargerMentors() {
    this.demandeService.getMentors().subscribe({
      next: (data) => {
        this.mentors = data;
        this.filteredMentors = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des mentors', err);
        this.mentors = [];
        this.filteredMentors = [];
        this.isLoading = false;
      }
    });
  }

  filterMentors() {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredMentors = this.mentors;
      return;
    }
    this.filteredMentors = this.mentors.filter(m =>
      (m.name && m.name.toLowerCase().includes(query)) ||
      (m.secteurActivite && m.secteurActivite.toLowerCase().includes(query)) ||
      (m.email && m.email.toLowerCase().includes(query))
    );
  }

  // Modal
  openModal(mentor: any) {
    this.selectedMentor = mentor;
    this.modalStep = 'VIEW';
    this.demandeMessage = '';
    this.sendSuccess = false;
    this.sendError = '';
    this.isSending = false;
    this.showModal = true;
    // Empêcher le scroll du body
    document.body.style.overflow = 'hidden';
  }

  goToDemande() {
    this.modalStep = 'SEND';
  }

  closeModal() {
    this.showModal = false;
    this.selectedMentor = null;
    this.demandeMessage = '';
    this.sendSuccess = false;
    this.sendError = '';
    document.body.style.overflow = '';
  }

  envoyerDemande() {
    if (!this.demandeMessage.trim() || !this.selectedMentor) return;

    this.isSending = true;
    this.sendError = '';

    this.demandeService.createDemande({
      mentorId: this.selectedMentor.id,
      message: this.demandeMessage.trim()
    }).subscribe({
      next: () => {
        this.isSending = false;
        this.sendSuccess = true;
      },
      error: (err) => {
        console.error('Erreur lors de l\'envoi de la demande', err);
        this.isSending = false;
        this.sendError = 'Une erreur est survenue lors de l\'envoi. Veuillez réessayer.';
      }
    });
  }

  // Génère des initiales à partir du nom
  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }

  // Génère une couleur déterministe basée sur le nom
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
