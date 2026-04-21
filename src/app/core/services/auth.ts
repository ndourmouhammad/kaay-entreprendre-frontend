import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  // L'IP de ton serveur AWS !
  // private apiUrl = 'http://16.170.251.147:8085/api/auth';
  private apiUrlLogin = 'http://localhost:8080/api/auth';
  private apiUrlRegister = 'http://localhost:8080/api/users';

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
}
