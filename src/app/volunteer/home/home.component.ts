import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { MissionService } from '../../services/mission.service';
import { AssignmentService } from '../../services/assignment.service';
import { UserService } from '../../services/user.service';
import { MissionMatchDTO } from '../../models/mission.model';
import { UserResponse } from '../../models/user.model';

@Component({
  selector: 'app-volunteer-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class VolunteerHomeComponent implements OnInit {

  currentUser!: UserResponse;

  recommendedMissions: MissionMatchDTO[] = [];
  loading = true;

  isAvailable = true;

  activeMissionsCount = 0;
  completedMissionsCount = 0;
  averageMatchingScore = 0;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private missionService: MissionService,
    private assignmentService: AssignmentService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();

    if (user?.id) {
      this.loadUser(user.id);
      this.loadRecommended(user.id);
      this.loadStats(user.id);
    }
  }

  // 🔥 IMPORTANT : USER LIVE FROM BACKEND
  loadUser(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (data) => {
        this.currentUser = data;
this.isAvailable = data.available ?? false;      }
    });
  }

  loadRecommended(userId: number): void {
    this.loading = true;

    this.missionService.getRecommendedMissions(userId).subscribe({
      next: (res) => {
        this.recommendedMissions = res;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }



  toggleAvailability(): void {
    this.isAvailable = !this.isAvailable;

    // TODO backend update
  }


  loadStats(userId: number): void {
  this.assignmentService.getUserAssignments(userId).subscribe({
    next: (assignments) => {

      this.activeMissionsCount =
        assignments.filter(a => a.status === 'ASSIGNED').length;

      this.completedMissionsCount =
        assignments.filter(a =>
          a.status === 'COMPLETED_BY_VOLUNTEER' ||
          a.status === 'VERIFIED_BY_ADMIN'
        ).length;

      // Points are now calculated by backend when missions are completed

      const scores = this.recommendedMissions.map(m => m.score || 0);

      this.averageMatchingScore = scores.length
        ? Math.round(scores.reduce((a, b) => a + b) / scores.length * 100)
        : 0;

      // 🔥 IMPORTANT : reload user AFTER stats
      this.refreshUser(userId);
    }
  });
}

refreshUser(userId: number): void {
  this.userService.getUserById(userId).subscribe({
    next: (data) => {
      console.log('User data from backend:', data);
      console.log('Points from backend:', data.points);
      this.currentUser = data;
      // Ensure points are initialized if not provided by backend
      if (this.currentUser && this.currentUser.points === undefined) {
        this.currentUser.points = 0;
        console.log('Points initialized to 0');
      }
    }
  });
}
}