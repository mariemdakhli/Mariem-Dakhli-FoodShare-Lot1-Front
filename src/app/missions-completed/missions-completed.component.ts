import { Component, OnInit } from '@angular/core';
import { MissionService } from '../services/mission.service';
import { Mission } from '../models/mission.model';

@Component({
  selector: 'app-missions-completed',
  templateUrl: './missions-completed.component.html',
  styleUrls: ['./missions-completed.component.css']
})
export class MissionsCompletedComponent implements OnInit {
  missions: Mission[] = [];
  isLoading = false;

  constructor(private missionService: MissionService) {}

  ngOnInit(): void {
    this.loadCompletedMissions();
  }

  loadCompletedMissions(): void {
    this.isLoading = true;
    this.missionService.getMissionsByStatus('COMPLETED').subscribe({
      next: (data) => {
        this.missions = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.isLoading = false;
      }
    });
  }
}