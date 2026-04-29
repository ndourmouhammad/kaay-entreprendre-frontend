import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';

export interface EtapePayload {
  titre: string;
  description: string;
}

export interface GuidePayload {
  titre: string;
  contenu: string;
  etapes: EtapePayload[];
}

@Injectable({
  providedIn: 'root'
})
export class GuideService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/guides`;

  getAllGuides(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  createGuide(payload: GuidePayload): Observable<any> {
    return this.http.post<any>(this.apiUrl, payload);
  }
}
