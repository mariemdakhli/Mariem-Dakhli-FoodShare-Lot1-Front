export enum MissionStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  COMPLETED = 'COMPLETED'
}

export interface Skill {
  id: number;
  name: string;
}

export interface Mission {
  id?: number;
  title: string;
  location: string;
  date: string; // LocalDate
  duration: number;
  status: MissionStatus;
  requiredSkills: Skill[];
}

export interface MissionDTO {
  title: string;
  location: string;
  date: string;
  duration: number;
  status: string;
  requiredSkillIds: number[];
}

export interface VolunteerMatchDTO {
  userId: number;
  userName: string;
  score: number;
}

export interface MissionMatchDTO {
  id: number;
  title: string;
  location: string;
  date: string;
  duration: number;
  score: number;
}