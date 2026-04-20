import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { MissionService } from '../../services/mission.service';
import { AssignmentService } from '../../services/assignment.service';
import { Mission } from '../../models/mission.model';

@Component({
  selector: 'app-available-missions',
  templateUrl: './available-missions.component.html',
  styleUrls: ['./available-missions.component.css']
})
export class AvailableMissionsComponent implements OnInit {
  missions: Mission[] = [];
  loading: boolean = true;
  userId: number | null = null;

  constructor(
    private authService: AuthService,
    private missionService: MissionService,
    private assignmentService: AssignmentService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.userId = user.id;
    }
    this.loadPendingMissions();
  }

  loadPendingMissions(): void {
    this.loading = true;
    this.missionService.getMissionsByStatus('PENDING').subscribe({
      next: (data) => {
        this.missions = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading available missions', err);
        this.loading = false;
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
        },
        error: (err: any) => {
          console.error('Error applying to mission', err);
          alert('Erreur lors de la candidature. Veuillez réessayer.');
        }
      });
    }
  }
}
