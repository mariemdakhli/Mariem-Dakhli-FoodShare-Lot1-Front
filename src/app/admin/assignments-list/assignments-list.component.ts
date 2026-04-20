import { Component, OnInit } from '@angular/core';
import { AssignmentService } from '../../services/assignment.service';
import { MissionService } from '../../services/mission.service';
import { UserService } from '../../services/user.service';
import { Assignment, UserResponse, Mission } from '../../models/user.model';

@Component({
  selector: 'app-assignments-list',
  templateUrl: './assignments-list.component.html',
  styleUrls: ['./assignments-list.component.css']
})
export class AssignmentsListComponent implements OnInit {
  assignments: Assignment[] = [];
  filteredAssignments: Assignment[] = [];
  volunteers: UserResponse[] = [];
  missions: Mission[] = [];
  isLoading = false;
  searchTerm = '';
  selectedStatus: string = 'ALL';
  
  statusOptions = [
    { value: 'ALL', label: 'Tous' },
    { value: 'PENDING', label: 'En attente' },
    { value: 'ASSIGNED', label: 'Assignée' },
    { value: 'COMPLETED', label: 'Terminée' }
  ];

  constructor(
    private assignmentService: AssignmentService,
    private userService: UserService,
    private missionService: MissionService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    
    // Charger tous les assignments
    this.assignmentService.getAllAssignments().subscribe({
      next: (data: Assignment[]) => {
        this.assignments = data;
        this.filterAssignments();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Erreur:', err);
        this.isLoading = false;
      }
    });
    
    // Charger les volontaires
    this.userService.getAllUsers().subscribe({
      next: (data: UserResponse[]) => {
        this.volunteers = data.filter(u => u.role === 'VOLUNTEER');
      },
      error: (err: any) => console.error('Erreur:', err)
    });
    
    // Charger les missions
    this.missionService.getAllMissions().subscribe({
      next: (data: Mission[]) => {
        this.missions = data;
      },
      error: (err: any) => console.error('Erreur:', err)
    });
  }

  filterAssignments(): void {
    let filtered = this.assignments;
    
    // Filtre par statut
    if (this.selectedStatus !== 'ALL') {
      filtered = filtered.filter(a => a.status === this.selectedStatus);
    }
    
    // Filtre par recherche (volontaire ou mission)
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(a => 
        a.user?.firstName.toLowerCase().includes(term) ||
        a.user?.lastName.toLowerCase().includes(term) ||
        a.mission?.title.toLowerCase().includes(term)
      );
    }
    
    this.filteredAssignments = filtered;
  }

  onStatusChange(): void {
    this.filterAssignments();
  }

  onSearch(): void {
    this.filterAssignments();
  }

  getVolunteerName(user: UserResponse): string {
    return `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Inconnu';
  }

  getMissionStatusClass(status: string): string {
    switch(status) {
      case 'PENDING': return 'badge-pending';
      case 'ASSIGNED': return 'badge-assigned';
      case 'COMPLETED': return 'badge-completed';
      default: return '';
    }
  }

  getMissionStatusLabel(status: string): string {
    switch(status) {
      case 'PENDING': return 'En attente';
      case 'ASSIGNED': return 'Assignée';
      case 'COMPLETED': return 'Terminée';
      default: return status;
    }
  }

  getAssignmentStatus(assignment: Assignment): string {

  if (assignment.status === 'VERIFIED_BY_ADMIN') {
    return '✅ Validée par admin';
  }

  if (assignment.status === 'COMPLETED_BY_VOLUNTEER') {
    return '📋 En attente validation';
  }

  if (assignment.status === 'ASSIGNED') {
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

  getCompletedCount(): number {
  return this.assignments.filter(a => a.status === 'COMPLETED').length;
}

getAssignedCount(): number {
  return this.assignments.filter(a => a.status === 'ASSIGNED').length;
}

getPendingCount(): number {
  return this.assignments.filter(a => a.status === 'PENDING').length;
}


// Dynamic counting method
getStatusCount(status: string): number {
  return this.assignments.filter(a =>
    this.normalizeStatus(a.status) === status
  ).length;
}

// Get unique status values from assignments
getUniqueStatuses(): string[] {
  const uniqueStatuses = [...new Set(this.assignments.map(a => a.status).filter((s): s is string => s !== undefined))];
  return uniqueStatuses.filter(s => !['COMPLETED', 'ASSIGNED', 'PENDING'].includes(s));
}

// Get status label in French
getStatusLabel(status: string): string {
  switch(status) {
    case 'PENDING': return 'En attente';
    case 'ASSIGNED': return 'Assignée';
    case 'COMPLETED': return 'Terminée';
    case 'REJECTED': return 'Rejetée';
    case 'CANCELLED': return 'Annulée';
    default: return status || 'Inconnu';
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

verifyAssignment(assignmentId: number): void {
  this.assignmentService.verifyAssignment(assignmentId).subscribe({
    next: () => {
      console.log('Mission vérifiée');

      // 🔥 reload data
      this.loadData();
    },
    error: (err) => {
      console.error('Erreur verify:', err);
    }
  });
}


getVerifiedCount(): number {
  return this.assignments.filter(a => a.status === 'VERIFIED_BY_ADMIN').length;
}


}