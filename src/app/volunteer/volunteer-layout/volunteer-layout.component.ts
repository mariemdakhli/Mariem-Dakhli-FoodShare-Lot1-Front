import { Component, OnInit } from '@angular/core';
import { AuthService, UserProfile } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-volunteer-layout',
  templateUrl: './volunteer-layout.component.html',
  styleUrls: ['./volunteer-layout.component.css']
})
export class VolunteerLayoutComponent implements OnInit {
  userName: string = '';
  userInitials: string = '';
  userRole: string = '';
  currentUser: UserProfile | null = null;
  showProfilePopup = false;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.userName = this.authService.getUserFullName();
    this.userInitials = this.authService.getUserInitials();
    this.userRole = this.authService.getUserRole() || 'VOLUNTEER';
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.authService.getUserProfile().subscribe({
      next: (profile) => {
        this.currentUser = profile;
      },
      error: (err) => console.error('Erreur chargement profil:', err)
    });
  }

  getUserName(): string {
    return this.authService.getUserFullName();
  }

  openProfilePopup(): void {
    this.showProfilePopup = true;
  }

  closeProfilePopup(): void {
    this.showProfilePopup = false;
  }

  goToFullProfile(): void {
    this.showProfilePopup = false;
    this.router.navigate(['/volunteer/profile']);
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        // Even if the API call fails, clear local data and redirect
        this.router.navigate(['/login']);
      }
    });
  }
}
