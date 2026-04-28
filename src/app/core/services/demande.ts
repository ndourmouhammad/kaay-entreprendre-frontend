import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';

@Injectable({
  providedIn: 'root'
})
export class DemandeService {
  private readonly http = inject(HttpClient);

  //
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/demandes`;

  // Récupérer les demandes du Novice connecté
  getMesDemandes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/mes-envois`);
  }

  // Récupérer les demandes envoyées au Mentor connecté
  getDemandesRecues(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/mes-receptions`);
  }

  // Mettre à jour le statut (Accepter ou Refuser)
  updateStatut(id: number, statut: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/statut`, { statut });
  }

  // Récupérer la liste des mentors disponibles
  getMentors(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/mentors`);
  }

  // Récupérer la liste de mes novices
  getNovices(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/mes-novices`);
  }

  // Créer une demande d'accompagnement
  createDemande(dto: { mentorId: number; message: string }): Observable<any> {
    return this.http.post(this.apiUrl, dto);
  }
}
