import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  // L'IP de ton serveur AWS !
  // private apiUrl = 'http://16.170.251.147:8085/api/auth';
  // private apiUrlRegister = 'http://16.170.251.147:8085/api/users';
  private readonly apiUrlLogin = `${BACKEND_BASE_URL}/api/auth`;
  private readonly apiUrlRegister = `${BACKEND_BASE_URL}/api/users`;

  // Méthode pour se connecter
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrlLogin}/login`, credentials).pipe(
      tap((response: any) => {
        if (response.token) {
          this.saveToken(response.token);
        }
      })
    );
  }

  // Stocker le token dans le navigateur
  saveToken(token: string): void {
    localStorage.setItem('jwt_token', token);
  }

  // Récupérer le token
  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  // Vérifier si l'utilisateur est connecté
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // Se déconnecter
  logout(): void {
    localStorage.removeItem('jwt_token');
  }

  // Méthode pour s'inscrire
  register(userData: any): Observable<any> {
    // Assure-toi que cette URL correspond bien à ton @PostMapping d'inscription côté Spring Boot !
    return this.http.post(`${this.apiUrlRegister}/register`, userData);
  }

  // Méthode pour décoder le JWT sans bibliothèque externe
  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedJson = atob(payload); // 'atob' décode le Base64
      return JSON.parse(decodedJson);
    } catch (error) {
      console.error('Token JWT invalide', error);
      return null;
    }
  }

  // Obtenir le rôle de l'utilisateur actuel
  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    const decodedToken = this.decodeToken(token);

    if (decodedToken?.roles && Array.isArray(decodedToken.roles) && decodedToken.roles.length > 0) {

      const authority = decodedToken.roles[0].authority;
      return authority.replace('ROLE_', '');
    }

    return null; // Si on ne trouve rien
  }

  // Obtenir le nom de l'utilisateur depuis le token JWT
  getUserName(): string | null {
    const token = this.getToken();
    if (!token) return null;

    const decodedToken = this.decodeToken(token);
    if (!decodedToken) return null;

    return decodedToken.name
      || null;
  }
  
  // Obtenir le profil complet de l'utilisateur connecté
  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrlRegister}/me`);
  }

  // Mettre à jour le profil avec upload
  updateProfileWithUpload(name: string, adresse: string, telephone: string, formData: FormData): Observable<any> {
    let url = `${this.apiUrlRegister}/me/upload?name=${encodeURIComponent(name)}`;
    if (adresse) url += `&adresse=${encodeURIComponent(adresse)}`;
    if (telephone) url += `&telephone=${encodeURIComponent(telephone)}`;
    return this.http.post(url, formData);
  }
}
