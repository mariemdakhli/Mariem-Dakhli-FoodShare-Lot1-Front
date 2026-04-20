import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { MissionService } from '../../services/mission.service';
import { AssignmentService } from '../../services/assignment.service';
import { Mission } from '../../models/mission.model';
import { Assignment, UserResponse } from '../../models/user.model';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-available-missions',
  templateUrl: './available-missions.component.html',
  styleUrls: ['./available-missions.component.css']
})
export class AvailableMissionsComponent implements OnInit {
  missions: Mission[] = [];
  assignedMissions: Assignment[] = [];
  loadingMissions: boolean = false;
  loadingAssigned: boolean = false;
  userId: number | null = null;
  selectedTab: 'available' | 'assigned' = 'available';
  isAdmin: boolean = false;

  // Modal states
  showDetailsModal: boolean = false;
  showDeleteModal: boolean = false;
  selectedMission: any = null;
  missionToDelete: number | null = null;

  constructor(
    private authService: AuthService,
    private missionService: MissionService,
    private assignmentService: AssignmentService,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.userId = user.id;
      this.isAdmin = this.authService.isAdmin();
    }
    console.log('AvailableMissionsComponent: userId =', this.userId, 'isAdmin =', this.isAdmin);
    this.loadPendingMissions();
    this.loadAssignedMissions();
  }

  loadPendingMissions(): void {
    this.loadingMissions = true;
    const status = 'PENDING';
    
    this.missionService.getMissionsByStatus(status).subscribe({
      next: (data) => {
        console.log('Pending missions received:', data);
        this.missions = data;
        this.loadingMissions = false;
      },
      error: (err: any) => {
        console.error('Error loading pending missions:', err);
        this.loadingMissions = false;
      }
    });
  }

  loadAssignedMissions(): void {
    if (!this.userId) {
      console.warn('Cannot load assignments: No userId found');
      return;
    }

    this.loadingAssigned = true;
    console.log('Loading assigned missions for user:', this.userId);
    this.assignmentService.getUserAssignments(this.userId).subscribe({
      next: (data) => {
        console.log('Assigned missions received:', data);
        this.assignedMissions = data;
        this.loadingAssigned = false;
      },
      error: (err: any) => {
        console.error('Error loading assigned missions:', err);
        this.loadingAssigned = false;
      }
    });
  }

  applyToMission(missionId: number): void {
    if (!this.userId || !missionId) return;

    if (confirm('Voulez-vous postuler pour cette mission ?')) {
      this.assignmentService.assignUserToMission(this.userId, missionId).subscribe({
        next: () => {
          alert('Candidature envoyée avec succès !');
          this.loadPendingMissions(); // Refresh list (it will disappear as status becomes ASSIGNED)
          this.loadAssignedMissions();
        },
        error: (err: any) => {
          console.error('Error applying to mission', err);
          alert('Erreur lors de la candidature. Veuillez réessayer.');
        }
      });
    }
  }

  markAsCompleted(assignmentId: number): void {
    if (!this.userId || !assignmentId) return;

    this.assignmentService.volunteerCompleteMission(assignmentId).subscribe({
      next: () => {
        alert('Mission marquée comme complétée !');
        this.loadAssignedMissions();
        if (this.userId) {
          this.refreshUserData(this.userId);
        }
      },
      error: (err: any) => {
        console.error('Error marking mission as completed', err);
      }
    });
  }

  deleteMission(assignmentId: number): void {
    if (!assignmentId) return;

    this.missionToDelete = assignmentId;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.missionToDelete = null;
  }

  confirmDelete(): void {
    if (!this.missionToDelete) return;

    this.assignmentService.deleteAssignment(this.missionToDelete).subscribe({
      next: () => {
        this.closeDeleteModal();
        this.loadAssignedMissions();
      },
      error: (err: any) => {
        console.error('Error deleting mission', err);
        alert('Erreur lors de la suppression de la mission.');
      }
    });
  }

  refreshUserData(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (updatedUser) => {
        this.authService.setCurrentUser(updatedUser);
        console.log('User data refreshed after mission completion:', updatedUser);
      },
      error: (err) => console.error('Error refreshing user data:', err)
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
    if (status === 'COMPLETED') return '✅ Terminée';
    if (status === 'ASSIGNED') return '⏳ En cours';
    return '📋 En attente';
  }

  getAssignmentStatusClass(assignment: Assignment): string {
    const status = this.normalizeStatus(assignment.status);
    if (status === 'COMPLETED') return 'status-completed';
    if (status === 'ASSIGNED') return 'status-assigned';
    return 'status-pending';
  }

  switchTab(tab: 'available' | 'assigned'): void {
    this.selectedTab = tab;
  }

  viewDetails(missionId: number): void {
    const mission = this.missions.find(m => m.id === missionId) ||
                    this.assignedMissions.find(a => a.mission?.id === missionId)?.mission;

    if (mission) {
      this.selectedMission = mission;
      this.showDetailsModal = true;
    }
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedMission = null;
  }
}
