import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

// ==================== INTERFACES ====================

export interface Skill {
  id: number;
  name: string;
  description?: string;
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  role: 'VOLUNTEER' | 'ADMIN';
  available: boolean;
  totalHours: number;
  enabled: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  profilePicture: string;
  profileImage: string;
  points: number;
  badge: string;
  skills: Skill[];
  fullName: string;
  initials: string;
}

export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  profilePicture?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

export interface RegisterVolunteerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
}

export interface SetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  error?: string;
}

// ==================== SERVICE ====================

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8091/api/auth';
  private currentUserSubject = new BehaviorSubject<UserResponse | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadStoredUser();
  }

  private loadStoredUser(): void {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        console.log('📦 Chargement utilisateur depuis localStorage:', user);
        this.currentUserSubject.next(user);
      } catch (e) {
        console.error('❌ Erreur chargement utilisateur:', e);
      }
    }
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // ==================== MÉTHODES D'AUTHENTIFICATION ====================

  /**
   * ✅ Connexion
   */
  login(loginData: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, loginData)
      .pipe(
        tap((response) => {
          console.log('📦 Réponse brute du backend:', response);
          
          if (response && response.token) {
            localStorage.setItem('token', response.token);
            
            const decodedToken = this.decodeToken(response.token);
            console.log('🔓 Token décodé:', decodedToken);
            
            let userRole = response.user?.role || 'VOLUNTEER';
            
            const user: UserResponse = {
              id: response.user?.id || 0,
              firstName: response.user?.firstName || '',
              lastName: response.user?.lastName || '',
              email: response.user?.email || loginData.email,
              role: userRole,
              profilePicture: (response.user as any)?.profilePicture
            };
            
            console.log('👤 Utilisateur sauvegardé:', user);
            
            localStorage.setItem('user', JSON.stringify(user));
            this.currentUserSubject.next(user);
          }
        })
      );
  }

  /**
   * ✅ Inscription classique (Admin)
   */
  register(userData: any): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/register`, userData);
  }

  /**
   * ✅ Inscription bénévole (SANS mot de passe)
   * Un email est envoyé pour créer le mot de passe
   */
  registerVolunteer(volunteerData: RegisterVolunteerRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/register/volunteer`, volunteerData);
  }

  /**
   * ✅ Définir le mot de passe avec le token reçu par email
   */
  setPassword(data: SetPasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/set-password`, data);
  }

  /**
   * ✅ Vérifier si le token de réinitialisation est valide
   */
  validateResetToken(token: string): Observable<{ valid: boolean }> {
    return this.http.get<{ valid: boolean }>(`${this.apiUrl}/validate-reset-token`, {
      params: { token }
    });
  }

  /**
   * ✅ Renvoyer l'email de création de mot de passe
   */
  resendSetPasswordEmail(email: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/resend-set-password`, { email });
  }

  /**
   * ✅ Récupérer l'utilisateur connecté
   */
  getCurrentUserFromServer(): Observable<UserResponse> {
    const token = localStorage.getItem('token');
    return this.http.get<UserResponse>(`${this.apiUrl}/me`, {
      headers: { 'Authorization': `${token}` }
    }).pipe(
      tap(user => {
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  /**
   * ✅ Déconnexion
   */
  logout(): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.currentUserSubject.next(null);
        console.log('🚪 Déconnexion effectuée');
      })
    );
  }

  // ==================== MÉTHODES UTILITAIRES ====================

  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch (e) {
      console.error('❌ Erreur décodage token:', e);
      return {};
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): UserResponse | null {
    let user = this.currentUserSubject.value;
    
    if (!user) {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          user = JSON.parse(storedUser);
          this.currentUserSubject.next(user);
        } catch (e) {}
      }
    }
    
    return user;
  }

  getUserRole(): string | null {
    return this.getCurrentUser()?.role || null;
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'ADMIN';
  }

  isVolunteer(): boolean {
    return this.getUserRole() === 'VOLUNTEER';
  }

  getUserFullName(): string {
    const user = this.getCurrentUser();
    if (user?.firstName) {
      return `${user.firstName} ${user.lastName || ''}`.trim();
    }
    return 'Utilisateur';
  }

  getUserInitials(): string {
    const user = this.getCurrentUser();
    if (user?.firstName) {
      const first = user.firstName.charAt(0);
      const last = user.lastName?.charAt(0) || '';
      return (first + last).toUpperCase();
    }
    return '👤';
  }

  setCurrentUser(user: UserResponse): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUserSubject.next(user);
    console.log('✅ User data updated:', user);
  }

  updateUserProfile(user: UserResponse): void {
    this.setCurrentUser(user);
  }

  // ==================== MÉTHODES PROFIL ====================

  /**
   * Récupérer le profil complet de l'utilisateur connecté
   */
  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`http://localhost:8091/api/users/profile`, {
      headers: this.getHeaders()
    }).pipe(
      tap(user => {
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          currentUser.firstName = user.firstName;
          currentUser.lastName = user.lastName;
          currentUser.email = user.email;
          (currentUser as any).profilePicture = user.profilePicture;
          this.updateUserProfile(currentUser);
        }
      })
    );
  }

  /**
   * Mettre à jour le profil
   */
  updateProfile(profileData: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`http://localhost:8091/api/users/profile`, profileData, {
      headers: this.getHeaders()
    });
  }

  /**
   * Upload photo de profil
   */
  uploadProfilePicture(file: File): Observable<{ url: string; message?: string }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<{ url: string; message?: string }>(
      `http://localhost:8091/api/users/profile-picture`,
      formData,
      { headers }
    ).pipe(
      tap(response => {
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          (currentUser as any).profilePicture = response.url;
          this.updateUserProfile(currentUser);
        }
      })
    );
  }
}