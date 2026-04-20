import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AssignmentService } from '../../services/assignment.service';
import { UserService } from '../../services/user.service';
import { UserResponse } from '../../models/user.model';
import { Assignment } from '../../models/user.model';

@Component({
  selector: 'app-volunteer-dashboard',
  templateUrl: './volunteer-dashboard.component.html',
  styleUrls: ['./volunteer-dashboard.component.css']
})
export class VolunteerDashboardComponent implements OnInit {
  user: UserResponse | null = null;
  activeMissions: Assignment[] = [];
  completedMissions: Assignment[] = [];
  loading: boolean = true;

  // Chart data
  missionStatusData: { label: string; value: number; color: string }[] = [];
  badgeProgress: { current: number; next: number; percentage: number } = { current: 0, next: 0, percentage: 0 };

  constructor(
    private authService: AuthService,
    private assignmentService: AssignmentService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData(): void {
    const currentUser = this.authService.getCurrentUser();

    if (currentUser && currentUser.id) {
      // Rafraîchir les données utilisateur depuis le backend
      this.userService.getUserById(currentUser.id).subscribe({
        next: (updatedUser) => {
          this.user = updatedUser;
          this.authService.setCurrentUser(updatedUser);
          this.calculateBadgeProgress();
          this.loadUserAssignments(currentUser.id);
        },
        error: (err) => {
          console.error('Error loading user data', err);
          // Fallback vers localStorage si erreur
          this.user = currentUser;
          this.calculateBadgeProgress();
          this.loadUserAssignments(currentUser.id);
        }
      });
    } else {
      this.loading = false;
    }
  }

  loadUserAssignments(userId: number): void {
    this.assignmentService.getUserAssignments(userId).subscribe({
      next: (assignments) => {
        this.activeMissions = assignments.filter(a => {
          const status = this.normalizeStatus(a.status);
          return status === 'ASSIGNED' || status === 'PENDING';
        });
        this.completedMissions = assignments.filter(a => this.normalizeStatus(a.status) === 'COMPLETED');

        // Calculate mission status distribution
        const total = this.activeMissions.length + this.completedMissions.length;
        this.missionStatusData = [
          { label: 'En cours', value: this.activeMissions.length, color: '#3b82f6' },
          { label: 'Terminées', value: this.completedMissions.length, color: '#10b981' }
        ];

        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading assignments', err);
        this.loading = false;
      }
    });
  }

  calculateBadgeProgress(): void {
    if (!this.user) return;

    const hours = this.user.totalHours || 0;
    let nextThreshold = 0;
    let currentThreshold = 0;

    switch (this.user.badge) {
      case 'GOLD':
        currentThreshold = 30;
        nextThreshold = 50;
        break;
      case 'SILVER':
        currentThreshold = 10;
        nextThreshold = 30;
        break;
      case 'BRONZE':
        currentThreshold = 0;
        nextThreshold = 10;
        break;
      default:
        currentThreshold = 0;
        nextThreshold = 10;
        break;
    }

    const progress = nextThreshold > 0 ? ((hours - currentThreshold) / (nextThreshold - currentThreshold)) * 100 : 100;
    this.badgeProgress = {
      current: hours,
      next: nextThreshold,
      percentage: Math.min(Math.max(progress, 0), 100)
    };
  }

  normalizeStatus(status?: string): string {
    switch (status) {
      case 'ASSIGNED':
        return 'ASSIGNED';
      case 'COMPLETED_BY_VOLUNTEER':
      case 'VERIFIED_BY_ADMIN':
        return 'COMPLETED';
      case 'REJECTED':
        return 'REJECTED';
      default:
        return 'PENDING';
    }
  }

  getBadgeColor(): string {
    if (!this.user) return '#6b7280';
    switch (this.user.badge) {
      case 'GOLD':
        return '#fbbf24';
      case 'SILVER':
        return '#9ca3af';
      case 'BRONZE':
        return '#d97706';
      default:
        return '#6b7280';
    }
  }

  getBadgeIcon(): string {
    if (!this.user) return '🏅';
    switch (this.user.badge) {
      case 'GOLD':
        return '🥇';
      case 'SILVER':
        return '🥈';
      case 'BRONZE':
        return '🥉';
      default:
        return '🏅';
    }
  }

  getBarWidth(value: number, total: number): string {
    if (total === 0) return '0%';
    return `${(value / total) * 100}%`;
  }

  getPercentage(value: number, total: number): string {
    if (total === 0) return '0%';
    return `${Math.round((value / total) * 100)}%`;
  }

  getNextBadgeName(): string {
    if (!this.user) return 'Bronze';
    switch (this.user.badge) {
      case 'GOLD':
        return 'Platine';
      case 'SILVER':
        return 'Or';
      case 'BRONZE':
        return 'Argent';
      default:
        return 'Bronze';
    }
  }

  roundPercentage(value: number): number {
    return Math.round(value);
  }
}
