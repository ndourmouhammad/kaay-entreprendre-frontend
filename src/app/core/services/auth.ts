import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  // L'IP de ton serveur AWS !
  private apiUrl = 'http://16.170.251.147:8085/api/auth';

  // Méthode pour se connecter
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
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
}
