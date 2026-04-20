import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AssignmentService } from '../../services/assignment.service';
import { UserService } from '../../services/user.service';
import { Assignment } from '../../models/user.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-missions',
  templateUrl: './my-missions.component.html',
  styleUrls: ['./my-missions.component.css']
})
export class MyMissionsComponent implements OnInit {
  activeMissions: Assignment[] = [];
  completedMissions: Assignment[] = [];
  loading: boolean = true;

  constructor(
    private authService: AuthService,
    private assignmentService: AssignmentService,
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.loadMyMissions(user.id);
    }
  }

  loadMyMissions(userId: number): void {
    this.loading = true;
    this.assignmentService.getUserAssignments(userId).subscribe({
      next: (assignments) => {
        // On sépare selon le statut normalisé
        this.activeMissions = assignments.filter(a => this.normalizeStatus(a.status) === 'ASSIGNED');
        this.completedMissions = assignments.filter(a => this.normalizeStatus(a.status) === 'COMPLETED');
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading missions', err);
        this.loading = false;
      }
    });
  }

  markAsComplete(assignmentId: number): void {
    if (!assignmentId) return;

    if (confirm('Confirmez-vous avoir terminé cette mission ?')) {
      this.assignmentService.volunteerCompleteMission(assignmentId).subscribe({
        next: () => {
          const user = this.authService.getCurrentUser();
          if (user && user.id) {
            this.loadMyMissions(user.id);
            // 🔥 Refresh user data to update points
            this.refreshUserData(user.id);
          }
        },
        error: (err) => console.error('Error completing mission', err)
      });
    }
  }

  // 🔥 Method to refresh user data
  refreshUserData(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (updatedUser) => {
        // Update the current user in auth service
        this.authService.setCurrentUser(updatedUser);
        console.log('User data refreshed after mission completion:', updatedUser);
      },
      error: (err) => console.error('Error refreshing user data:', err)
    });
  }

  deleteMission(assignmentId: number): void {
    if (!assignmentId) return;

    if (confirm('Êtes-vous sûr de vouloir supprimer cette mission ?')) {
      this.assignmentService.deleteAssignment(assignmentId).subscribe({
        next: () => {
          const user = this.authService.getCurrentUser();
          if (user && user.id) this.loadMyMissions(user.id);
        },
        error: (err: any) => console.error('Error deleting mission', err)
      });
    }
  }

  viewMission(missionId: number): void {
    if (!missionId) return;
    // Navigate to mission details page
    this.router.navigate(['/volunteer/mission-details', missionId]);
  }

  markAsInProgress(assignmentId: number): void {
    if (!assignmentId) return;

    if (confirm('Voulez-vous remettre cette mission en cours ?')) {
      this.assignmentService.updateAssignmentStatus(assignmentId, 'ASSIGNED').subscribe({
        next: () => {
          const user = this.authService.getCurrentUser();
          if (user && user.id) this.loadMyMissions(user.id);
        },
        error: (err: any) => {
          console.error('Error updating mission status', err);
          const user = this.authService.getCurrentUser();
          if (user && user.id) this.loadMyMissions(user.id);
        }
      });
    }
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

  getAssignmentStatus(assignment: Assignment): string {
    const status = this.normalizeStatus(assignment.status);

    if (status === 'COMPLETED') {
      return '✅ Mission terminée';
    }

    if (status === 'ASSIGNED') {
      return '⏳ En cours';
    }

    return '📋 En attente';
  }

  getAssignmentStatusClass(assignment: Assignment): string {
    const status = this.normalizeStatus(assignment.status);

    if (status === 'COMPLETED') {
      return 'status-completed';
    }

    if (status === 'ASSIGNED') {
      return 'status-assigned';
    }

    return 'status-pending';
  }
}