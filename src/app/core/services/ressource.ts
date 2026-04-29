import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';
import { RessourcePayload, RessourceResponse } from '../models/ressource.model';

@Injectable({
  providedIn: 'root'
})
export class RessourceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/ressources`;

  getAllRessources(): Observable<RessourceResponse[]> {
    return this.http.get<RessourceResponse[]>(this.apiUrl);
  }

  createRessource(payload: RessourcePayload): Observable<RessourceResponse> {
    return this.http.post<RessourceResponse>(this.apiUrl, payload);
  }

  updateRessource(id: number, payload: RessourcePayload): Observable<RessourceResponse> {
    return this.http.put<RessourceResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteRessource(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
