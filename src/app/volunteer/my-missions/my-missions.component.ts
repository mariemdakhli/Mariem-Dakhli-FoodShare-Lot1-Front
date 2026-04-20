import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { AssignmentService } from '../../services/assignment.service';
import { UserService } from '../../services/user.service';
import { Assignment } from '../../models/user.model';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-missions',
  templateUrl: './my-missions.component.html',
  styleUrls: ['./my-missions.component.css']
})
export class MyMissionsComponent implements OnInit {
  activeMissions: Assignment[] = [];
  completedMissions: Assignment[] = [];
  loading: boolean = true;
  isAdmin: boolean = false;
  userId: number | null = null;

  // Modal states
  showDetailsModal: boolean = false;
  showStatusModal: boolean = false;
  showDeleteModal: boolean = false;
  selectedAssignment: Assignment | null = null;
  newStatus: string = '';
  assignmentToDelete: number | null = null;

  constructor(
    private authService: AuthService,
    private assignmentService: AssignmentService,
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.userId = user.id;
      this.isAdmin = this.authService.isAdmin();
      console.log('User ID:', this.userId, 'Is Admin:', this.isAdmin);
      if (this.isAdmin) {
        this.loadAllAssignments();
      } else {
        this.loadMyMissions(user.id);
      }
    }
  }

  loadMyMissions(userId: number): void {
    this.loading = true;
    console.log('Loading missions for user:', userId);
    this.assignmentService.getUserAssignments(userId).subscribe({
      next: (assignments) => {
        console.log('Assignments received:', assignments);
        // On sépare selon le statut normalisé
        // Les assignments avec statut null ou PENDING sont considérés comme actifs
        this.activeMissions = assignments.filter(a => {
          const status = this.normalizeStatus(a.status);
          return status === 'ASSIGNED' || status === 'PENDING';
        });
        this.completedMissions = assignments.filter(a => this.normalizeStatus(a.status) === 'COMPLETED');
        console.log('Active missions:', this.activeMissions.length);
        console.log('Completed missions:', this.completedMissions.length);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading missions', err);
        this.loading = false;
      }
    });
  }

  loadAllAssignments(): void {
    this.loading = true;
    console.log('Loading all assignments (admin view)');
    this.assignmentService.getAllAssignments().subscribe({
      next: (assignments) => {
        console.log('All assignments received:', assignments);
        // On sépare selon le statut normalisé
        // Les assignments avec statut null ou PENDING sont considérés comme actifs
        this.activeMissions = assignments.filter(a => {
          const status = this.normalizeStatus(a.status);
          return status === 'ASSIGNED' || status === 'PENDING';
        });
        this.completedMissions = assignments.filter(a => this.normalizeStatus(a.status) === 'COMPLETED');
        console.log('Active missions:', this.activeMissions.length);
        console.log('Completed missions:', this.completedMissions.length);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading all assignments', err);
        this.loading = false;
      }
    });
  }

  markAsComplete(assignmentId: number): void {
    if (!assignmentId) return;

    if (confirm('Confirmez-vous avoir terminé cette mission ?')) {
      this.assignmentService.volunteerCompleteMission(assignmentId).subscribe({
        next: () => {
          if (this.isAdmin) {
            this.loadAllAssignments();
          } else {
            const user = this.authService.getCurrentUser();
            if (user && user.id) {
              this.loadMyMissions(user.id);
              // 🔥 Refresh user data to update points
              this.refreshUserData(user.id);
            }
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

    this.assignmentToDelete = assignmentId;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.assignmentToDelete = null;
  }

  confirmDelete(): void {
    if (!this.assignmentToDelete) return;

    this.assignmentService.deleteAssignment(this.assignmentToDelete).subscribe({
      next: () => {
        this.closeDeleteModal();
        if (this.isAdmin) {
          this.loadAllAssignments();
        } else {
          const user = this.authService.getCurrentUser();
          if (user && user.id) this.loadMyMissions(user.id);
        }
      },
      error: (err: any) => {
        console.error('Error deleting mission', err);
        alert('Erreur lors de la suppression de la mission.');
      }
    });
  }

  viewMission(missionId: number): void {
    if (!missionId) return;

    const assignment = this.activeMissions.find(a => a.mission.id === missionId) ||
                     this.completedMissions.find(a => a.mission.id === missionId);

    if (assignment) {
      this.selectedAssignment = assignment;
      this.showDetailsModal = true;
    } else {
      alert('Détails de la mission non disponibles');
    }
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedAssignment = null;
  }

  markAsInProgress(assignmentId: number): void {
    if (!assignmentId) return;

    if (confirm('Voulez-vous remettre cette mission en cours ?')) {
      this.assignmentService.updateAssignmentStatus(assignmentId, 'ASSIGNED').subscribe({
        next: () => {
          if (this.isAdmin) {
            this.loadAllAssignments();
          } else {
            const user = this.authService.getCurrentUser();
            if (user && user.id) this.loadMyMissions(user.id);
          }
        },
        error: (err: any) => {
          console.error('Error updating mission status', err);
          if (this.isAdmin) {
            this.loadAllAssignments();
          } else {
            const user = this.authService.getCurrentUser();
            if (user && user.id) this.loadMyMissions(user.id);
          }
        }
      });
    }
  }

  changeAssignmentStatus(assignmentId: number): void {
    if (!assignmentId) return;

    const assignment = this.activeMissions.find(a => a.id === assignmentId) ||
                     this.completedMissions.find(a => a.id === assignmentId);

    if (assignment) {
      this.selectedAssignment = assignment;
      this.newStatus = assignment.status || 'PENDING';
      this.showStatusModal = true;
    }
  }

  closeStatusModal(): void {
    this.showStatusModal = false;
    this.selectedAssignment = null;
    this.newStatus = '';
  }

  saveStatusChange(): void {
    if (!this.selectedAssignment || !this.newStatus) return;

    this.assignmentService.updateAssignmentStatus(this.selectedAssignment.id, this.newStatus).subscribe({
      next: () => {
        this.closeStatusModal();
        if (this.isAdmin) {
          this.loadAllAssignments();
        } else {
          const user = this.authService.getCurrentUser();
          if (user && user.id) this.loadMyMissions(user.id);
        }
      },
      error: (err: any) => {
        console.error('Error updating assignment status', err);
        alert('Erreur lors de la mise à jour du statut.');
      }
    });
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