import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  isMobileMenu = false;
  isMobile = false;
  scrolled = false;
  deferredPrompt: any;
  showInstallButton = false;

  ngOnInit() {
    this.checkScreen();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreen();
    if (!this.isMobile) this.isMobileMenu = false;
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 50;
  }

  private checkScreen() {
    this.isMobile = window.innerWidth < 768;
  }

  toggleMobileMenu() {
    this.isMobileMenu = !this.isMobileMenu;
  }

  @HostListener('window:beforeinstallprompt', ['$event'])
  onbeforeinstallprompt(e: Event) {
    // Empêche l'affichage automatique du bandeau natif
    e.preventDefault();
    // Sauvegarde l'événement pour le déclencher plus tard
    this.deferredPrompt = e;
    // Affiche notre bouton personnalisé
    this.showInstallButton = true;
  }

  installPwa() {
    // Cache le bouton
    this.showInstallButton = false;
    // Affiche la boîte de dialogue d'installation
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      this.deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log("L'utilisateur a accepté l'installation de la PWA");
        } else {
          console.log("L'utilisateur a refusé l'installation de la PWA");
        }
        this.deferredPrompt = null;
      });
    }
  }

  features = [
    {
      icon: 'mentor',
      title: 'Mentorat personnalisé',
      desc: 'Trouvez un mentor expérimenté dans votre domaine et bénéficiez d\'un accompagnement sur mesure.'
    },
    {
      icon: 'match',
      title: 'Mise en relation intelligente',
      desc: 'Notre plateforme connecte les novices aux mentors les plus adaptés à leur projet entrepreneurial.'
    },
    {
      icon: 'forum',
      title: 'Communauté active',
      desc: 'Échangez avec d\'autres entrepreneurs, partagez vos expériences et apprenez ensemble sur le forum.'
    },
    {
      icon: 'guide',
      title: 'Guides pratiques',
      desc: 'Accédez à des ressources et guides détaillés pour chaque étape de la création d\'entreprise.'
    }
  ];

  steps = [
    { num: '01', title: 'Inscrivez-vous', desc: 'Créez votre compte gratuitement en tant que novice ou mentor.' },
    { num: '02', title: 'Trouvez votre mentor', desc: 'Parcourez les profils et envoyez une demande d\'accompagnement.' },
    { num: '03', title: 'Développez votre projet', desc: 'Bénéficiez de conseils personnalisés et faites décoller votre entreprise.' }
  ];

  stats = [
    { value: '150+', label: 'Mentors disponibles' },
    { value: '500+', label: 'Entrepreneurs accompagnés' },
    { value: '95%', label: 'Taux de satisfaction' },
    { value: '200+', label: 'Projets lancés' }
  ];
}
