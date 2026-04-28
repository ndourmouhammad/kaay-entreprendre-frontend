import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BACKEND_BASE_URL } from '../utils/files';

export interface UserProfileDTO {
  id: number;
  name: string;
  email: string;
  photo?: string;
  adresse?: string;
  telephone?: string;
  cv?: string;
  statut: string;
  roles: string[];
  createdAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly http = inject(HttpClient);
  // URL de l'API (à adapter selon les environnements)
  private readonly apiUrl = `${BACKEND_BASE_URL}/api/admin/users`;

  getAllUsers(): Observable<UserProfileDTO[]> {
    return this.http.get<UserProfileDTO[]>(this.apiUrl);
  }

  updateUserStatus(id: number, statut: string): Observable<UserProfileDTO> {
    return this.http.patch<UserProfileDTO>(`${this.apiUrl}/${id}/status`, { statut });
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
