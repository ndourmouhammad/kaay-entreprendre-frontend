import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';

export interface RessourcePayload {
  titre: string;
  description: string;
  type: string;
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class RessourceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/ressources`;

  getAllRessources(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  createRessource(payload: RessourcePayload): Observable<any> {
    return this.http.post<any>(this.apiUrl, payload);
  }

  updateRessource(id: number, payload: RessourcePayload): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, payload);
  }

  deleteRessource(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
