import { Component, HostListener, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserResponse } from '../models/user.model';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  showUserMenu = false;
  mobileMenuOpen = false;
  userRole: string | null = null;
  userPoints = 250;
  currentUser: UserResponse | null = null;

  constructor(
    public authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Chargement immédiat depuis localStorage
    this.loadFromLocalStorage();
    
    // S'abonner aux changements
    this.authService.currentUser$.subscribe((user: UserResponse | null) => {
      if (user) {
        this.currentUser = user;
        this.userRole = user.role;
      } else {
        this.loadFromLocalStorage();
      }
      this.cdr.detectChanges();
    });
    
    // Mise à jour après navigation
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.loadFromLocalStorage();
        this.cdr.detectChanges();
      }
    });
  }

  // Charger depuis localStorage directement
  private loadFromLocalStorage(): void {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
        this.userRole = this.currentUser?.role || null;
        console.log('✅ Rôle chargé depuis localStorage:', this.userRole);
      } catch(e) {
        console.error('Erreur:', e);
      }
    } else {
      console.log('⚠️ Aucun utilisateur dans localStorage');
      this.currentUser = null;
      this.userRole = null;
    }
  }

  getUserName(): string {
    if (this.currentUser?.firstName && this.currentUser.firstName !== '') {
      return `${this.currentUser.firstName} ${this.currentUser.lastName || ''}`.trim();
    }
    return 'Utilisateur';
  }

  getUserInitials(): string {
    if (this.currentUser?.firstName && this.currentUser.firstName !== '') {
      const first = this.currentUser.firstName.charAt(0);
      const last = this.currentUser.lastName?.charAt(0) || '';
      return (first + last).toUpperCase();
    }
    return '👤';
  }

  getUserEmail(): string {
    return this.currentUser?.email || '';
  }

  isAdmin(): boolean {
    return this.userRole === 'ADMIN';
  }

  isVolunteer(): boolean {
    return this.userRole === 'VOLUNTEER';
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.showUserMenu = false;
        this.router.navigate(['/login']);
      },
      error: () => {
        // Even if the API call fails, clear local data and redirect
        this.showUserMenu = false;
        this.router.navigate(['/login']);
      }
    });
  }

  scrollToSection(sectionId: string): void {
    if (this.router.url !== '/') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => {
          this.scrollTo(sectionId);
        }, 100);
      });
    } else {
      this.scrollTo(sectionId);
    }
    this.closeMobileMenu();
  }

  private scrollTo(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu') && !target.closest('.dropdown-menu')) {
      this.showUserMenu = false;
    }
  }
}