import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Mission, MissionDTO, VolunteerMatchDTO, MissionMatchDTO } from '../models/mission.model';

@Injectable({
  providedIn: 'root'
})
export class MissionService {
  private apiUrl = 'http://localhost:8091/api/missions';

  constructor(private http: HttpClient) {}

  // GET all missions
  getAllMissions(): Observable<Mission[]> {
    return this.http.get<Mission[]>(this.apiUrl);
  }

  // GET mission by ID
  getMissionById(id: number): Observable<Mission> {
    return this.http.get<Mission>(`${this.apiUrl}/${id}`);
  }

  // GET missions by status
  getMissionsByStatus(status: string): Observable<Mission[]> {
    return this.http.get<Mission[]>(`${this.apiUrl}/status/${status}`);
  }

  // POST create mission
  createMission(missionDTO: MissionDTO): Observable<Mission> {
    return this.http.post<Mission>(this.apiUrl, missionDTO);
  }

  // PUT update mission
  updateMission(id: number, missionDTO: MissionDTO): Observable<Mission> {
    return this.http.put<Mission>(`${this.apiUrl}/${id}`, missionDTO);
  }

  // DELETE mission
  deleteMission(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // PUT complete mission
  completeMission(id: number): Observable<Mission> {
    return this.http.put<Mission>(`${this.apiUrl}/${id}/complete`, {});
  }

  // GET ranking volunteers for a mission
  getMissionRanking(id: number): Observable<VolunteerMatchDTO[]> {
    return this.http.get<VolunteerMatchDTO[]>(`${this.apiUrl}/${id}/ranking`);
  }

  // GET recommended missions for a volunteer
  getRecommendedMissions(userId: number): Observable<MissionMatchDTO[]> {
    return this.http.get<MissionMatchDTO[]>(`${this.apiUrl}/ranking/volunteer/${userId}`);
  }
}