import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserResponse, UserProfile } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  public static readonly BASE_URL = 'http://localhost:8091';
  private apiUrl = `${UserService.BASE_URL}/api/users`;

  constructor(private http: HttpClient) {}

  /**
   * Récupérer les headers avec le token d'authentification
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  /**
   * Récupérer tous les utilisateurs
   */
  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  /**
   * Récupérer un utilisateur par ID
   */
  getUserById(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Récupérer le profil de l'utilisateur connecté
   */
  getCurrentUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/profile`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Mettre à jour un utilisateur
   */
  updateUser(id: number, userData: Partial<UserResponse>): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.apiUrl}/${id}`, userData, {
      headers: this.getHeaders()
    });
  }

  /**
   * Mettre à jour le profil de l'utilisateur connecté
   */
  updateProfile(profileData: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/profile`, profileData, {
      headers: this.getHeaders()
    });
  }

  /**
   * Mettre à jour le profil bénévole (skills + disponibilité)
   */
  updateVolunteerProfile(userId: number, payload: {
    available: boolean;
    skillIds?: number[];
  }): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.apiUrl}/${userId}/volunteer-profile`, payload, {
      headers: this.getHeaders()
    });
  }

  /**
   * Ajouter des compétences à un bénévole
   */
  addSkillsToVolunteer(userId: number, skillIds: number[]): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.apiUrl}/${userId}/skills`, skillIds, {
      headers: this.getHeaders()
    });
  }

  /**
   * Supprimer un utilisateur
   */
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Récupérer les bénévoles disponibles
   */
  getAvailableVolunteers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.apiUrl}/available`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Récupérer le top des bénévoles
   */
  getTopVolunteers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.apiUrl}/top`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Upload de la photo de profil
   */
  uploadProfilePicture(file: File): Observable<{ url: string; message?: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // Ne pas mettre Content-Type, le navigateur le fera automatiquement avec boundary
    });

    return this.http.post<{ url: string; message?: string }>(
      `${this.apiUrl}/profile-picture`,
      formData,
      { headers }
    );
  }

  /**
   * Supprimer la photo de profil
   */
  deleteProfilePicture(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/profile-picture`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Vérifier si l'email existe déjà
   */
  checkEmailExists(email: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/check-email`, {
      params: { email }
    });
  }

  /**
   * Mettre à jour la disponibilité du bénévole
   */
  updateAvailability(available: boolean): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.apiUrl}/availability`, 
      { available },
      { headers: this.getHeaders() }
    );
  }

  /**
   * Récupérer les statistiques de l'utilisateur
   */
  getUserStats(userId: number): Observable<{
    totalHours: number;
    totalMissions: number;
    points: number;
    badge: string;
  }> {
    return this.http.get<any>(`${this.apiUrl}/${userId}/stats`, {
      headers: this.getHeaders()
    });
  }
}