import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';
import {
  CommentairePayload,
  CommentaireResponse,
  SujetPayload,
  SujetResponse
} from '../models/forum.model';

@Injectable({
  providedIn: 'root'
})
export class ForumService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/forum`;

  getAllSujets(): Observable<SujetResponse[]> {
    return this.http.get<SujetResponse[]>(`${this.apiUrl}/sujets`);
  }

  getSujetById(id: number): Observable<SujetResponse> {
    return this.http.get<SujetResponse>(`${this.apiUrl}/sujets/${id}`);
  }

  createSujet(payload: SujetPayload): Observable<SujetResponse> {
    return this.http.post<SujetResponse>(`${this.apiUrl}/sujets`, payload);
  }

  updateSujet(id: number, payload: SujetPayload): Observable<SujetResponse> {
    return this.http.put<SujetResponse>(`${this.apiUrl}/sujets/${id}`, payload);
  }

  deleteSujet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/sujets/${id}`);
  }

  createCommentaire(sujetId: number, payload: CommentairePayload): Observable<CommentaireResponse> {
    return this.http.post<CommentaireResponse>(`${this.apiUrl}/sujets/${sujetId}/commentaires`, payload);
  }

  updateCommentaire(commentaireId: number, payload: CommentairePayload): Observable<CommentaireResponse> {
    return this.http.put<CommentaireResponse>(`${this.apiUrl}/commentaires/${commentaireId}`, payload);
  }

  deleteCommentaire(commentaireId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/commentaires/${commentaireId}`);
  }
}
