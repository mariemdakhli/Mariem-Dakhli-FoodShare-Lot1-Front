// Role enum - correspond exactement au backend
export enum Role {
  ADMIN = 'ADMIN',
  VOLUNTEER = 'VOLUNTEER'
  // Note: COMMERCANT et ASSOCIATION ne sont pas dans ton backend actuel
  // Tu peux les ajouter si nécessaire
}

// Badge enum - correspond au backend
export enum Badge {
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD'
}

// Skill interface - correspond à l'entité Skill du backend
export interface Skill {
  id: number;
  name: string;
}




// User interface - correspond exactement à l'entité User du backend
export interface User {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phoneNumber?: string;
  address?: string;
  role: Role;
  available?: boolean;
  totalHours?: number;
  enabled?: boolean;
  emailVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  profileImage?: string;
  skills?: Skill[];
  badge?: Badge;
  // ⭐ AJOUTER CECI
  points?: number;
}

// AuthResponse - correspond au DTO du backend
export interface AuthResponse {
  token: string;
  firstName: string;
  lastName: string;
  role: Role;
}

// LoginRequest - correspond au DTO du backend
export interface LoginRequest {
  email: string;
  password: string;
}

// RegisterVolunteerRequest - correspond exactement au DTO du backend
export interface RegisterVolunteerRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  address?: string;
  skillIds?: number[];  // Liste des IDs des compétences
}

// UserResponse - correspond au DTO du backend
export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  // ⭐ AJOUT OBLIGATOIRE
  points?: number;
}



export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  role: string;
  available?: boolean;
  totalHours?: number;
  enabled?: boolean;
  emailVerified?: boolean;
  createdAt?: Date;
  profileImage?: string;
  skills?: Skill[];
  badge?: string;
  points?: number;
  
  

    profilePicture?: string;  // ✅ Ajouté

}

export interface Skill {
  id: number;
  name: string;
}

export interface Mission {
  id?: number;
  title: string;
  location: string;
  date: string;
  duration: number;
  status: string;
  requiredSkills?: Skill[];
}

export interface Assignment {
  id: number;
  user: UserResponse;
  mission: Mission;
  role: string;
  status?: string;
  assignedAt?: Date;
}



export interface Skill {
  id: number;
  name: string;
  description?: string;
  category?: string;
}



export interface UserProfile extends UserResponse {
  fullName?: string;
  initials?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

export interface RegisterVolunteerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
}

export interface SetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}