import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';
import { GuidePayload, GuideResponse } from '../models/guide.model';

@Injectable({
  providedIn: 'root'
})
export class GuideService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/guides`;

  getAllGuides(): Observable<GuideResponse[]> {
    return this.http.get<GuideResponse[]>(this.apiUrl);
  }

  createGuide(payload: GuidePayload): Observable<GuideResponse> {
    return this.http.post<GuideResponse>(this.apiUrl, payload);
  }
}
