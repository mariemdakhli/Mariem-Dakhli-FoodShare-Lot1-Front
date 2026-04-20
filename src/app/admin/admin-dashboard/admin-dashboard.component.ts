import { Component, OnInit } from '@angular/core';
import { AssignmentService } from '../../services/assignment.service';
import { MissionService } from '../../services/mission.service';
import { UserService } from '../../services/user.service';
import { Assignment } from '../../models/user.model';
import { Mission } from '../../models/mission.model';
import { UserResponse } from '../../models/user.model';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  totalMissions: number = 0;
  pendingMissions: number = 0;
  completedMissions: number = 0;
  totalVolunteers: number = 0;
  totalAssignments: number = 0;
  pendingVerifications: number = 0;
  loading: boolean = true;
  recentAssignments: Assignment[] = [];

  // Graph data
  missionStatusData: { label: string; value: number; color: string }[] = [];
  assignmentStatusData: { label: string; value: number; color: string }[] = [];
  badgeDistribution: { label: string; value: number; color: string }[] = [];

  constructor(
    private assignmentService: AssignmentService,
    private missionService: MissionService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.assignmentService.getAllAssignments().subscribe({
      next: (assignments) => {
        this.totalAssignments = assignments.length;
        this.pendingVerifications = assignments.filter(a => a.status === 'COMPLETED_BY_VOLUNTEER').length;
        this.recentAssignments = assignments.slice(-5).reverse();

        // Calculate assignment status distribution
        const assignedCount = assignments.filter(a => a.status === 'ASSIGNED').length;
        const completedCount = assignments.filter(a => a.status === 'VERIFIED_BY_ADMIN').length;
        const pendingCount = assignments.filter(a => a.status === 'COMPLETED_BY_VOLUNTEER').length;

        this.assignmentStatusData = [
          { label: 'Assignées', value: assignedCount, color: '#3b82f6' },
          { label: 'En attente', value: pendingCount, color: '#f59e0b' },
          { label: 'Vérifiées', value: completedCount, color: '#10b981' }
        ];

        this.missionService.getAllMissions().subscribe({
          next: (missions) => {
            this.totalMissions = missions.length;
            this.pendingMissions = missions.filter(m => m.status === 'PENDING').length;
            this.completedMissions = missions.filter(m => m.status === 'COMPLETED').length;

            // Calculate mission status distribution
            this.missionStatusData = [
              { label: 'Disponibles', value: this.pendingMissions, color: '#f59e0b' },
              { label: 'Terminées', value: this.completedMissions, color: '#10b981' },
              { label: 'Autres', value: this.totalMissions - this.pendingMissions - this.completedMissions, color: '#6b7280' }
            ];

            this.userService.getAllUsers().subscribe({
              next: (users) => {
                this.totalVolunteers = users.filter(u => u.role === 'VOLUNTEER').length;

                // Calculate badge distribution
                const volunteers = users.filter(u => u.role === 'VOLUNTEER');
                const goldCount = volunteers.filter(u => u.badge === 'GOLD').length;
                const silverCount = volunteers.filter(u => u.badge === 'SILVER').length;
                const bronzeCount = volunteers.filter(u => u.badge === 'BRONZE').length;
                const noneCount = volunteers.filter(u => !u.badge || u.badge === null).length;

                this.badgeDistribution = [
                  { label: 'Or', value: goldCount, color: '#fbbf24' },
                  { label: 'Argent', value: silverCount, color: '#9ca3af' },
                  { label: 'Bronze', value: bronzeCount, color: '#d97706' },
                  { label: 'Aucun', value: noneCount, color: '#6b7280' }
                ];

                this.loading = false;
              },
              error: (err) => {
                console.error('Error loading users', err);
                this.loading = false;
              }
            });
          },
          error: (err) => {
            console.error('Error loading missions', err);
            this.loading = false;
          }
        });
      },
      error: (err) => {
        console.error('Error loading assignments', err);
        this.loading = false;
      }
    });
  }

  getStatusColor(status?: string): string {
    switch (status) {
      case 'COMPLETED_BY_VOLUNTEER':
        return '#f59e0b';
      case 'VERIFIED_BY_ADMIN':
        return '#10b981';
      case 'ASSIGNED':
        return '#3b82f6';
      case 'REJECTED':
        return '#ef4444';
      default:
        return '#6b7280';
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
}
