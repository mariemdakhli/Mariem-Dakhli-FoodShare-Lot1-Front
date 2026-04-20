import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Assignment, UserResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AssignmentService {
  private apiUrl = 'http://localhost:8091/api/assignments';

  constructor(private http: HttpClient) {}

  assignUserToMission(userId: number, missionId: number, role: string = 'VOLUNTEER'): Observable<Assignment> {
    return this.http.post<Assignment>(`${this.apiUrl}/assign?userId=${userId}&missionId=${missionId}&role=${role}`, {});
  }

  autoAssignMission(missionId: number): Observable<Assignment[]> {
    return this.http.post<Assignment[]>(`${this.apiUrl}/auto-assign/${missionId}`, {});
  }

  getAssignmentsByMission(missionId: number): Observable<Assignment[]> {
    return this.http.get<Assignment[]>(`${this.apiUrl}/mission/${missionId}`);
  }

  getUserAssignments(userId: number): Observable<Assignment[]> {
    return this.http.get<Assignment[]>(`${this.apiUrl}/user/${userId}`);
  }
  
  getMatchingVolunteers(missionId: number): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.apiUrl}/mission/${missionId}/matches`);
  }

  volunteerCompleteMission(assignmentId: number): Observable<Assignment> {
    return this.http.put<Assignment>(`${this.apiUrl}/${assignmentId}/complete`, {});
  }

  verifyAssignment(assignmentId: number): Observable<Assignment> {
    return this.http.put<Assignment>(`${this.apiUrl}/${assignmentId}/verify`, {});
  }

  // GET all assignments
getAllAssignments(): Observable<Assignment[]> {
  return this.http.get<Assignment[]>(this.apiUrl);
}

// DELETE assignment
deleteAssignment(assignmentId: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${assignmentId}`);
}

// UPDATE assignment status
updateAssignmentStatus(assignmentId: number, status: string): Observable<Assignment> {
  return this.http.put<Assignment>(`${this.apiUrl}/${assignmentId}/status`, { status });
}


}