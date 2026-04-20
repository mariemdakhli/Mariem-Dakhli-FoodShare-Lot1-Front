import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { SkillService } from '../../services/skill.service';
import { MissionService } from '../../services/mission.service';
import { AssignmentService } from '../../services/assignment.service';
import { UserResponse, Skill, Mission, Assignment } from '../../models/user.model';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css']
})
export class AdminUsersComponent implements OnInit {

    showVolunteers = true;  // ✅ Ajouter cette ligne

  // Volunteers
  volunteers: UserResponse[] = [];
  filteredVolunteers: UserResponse[] = [];
  isLoading = false;
  searchTerm = '';
  
  // Skills
  skills: Skill[] = [];
  isSkillModalOpen = false;
  isEditingSkill = false;
  currentSkillId: number | null = null;
  skillForm: FormGroup;
  
  // Assignments
  isAssignmentModalOpen = false;
  missions: Mission[] = [];
  selectedVolunteerId: number | null = null;
  selectedVolunteerName = '';
  assignmentForm: FormGroup;
  
  // Auto-assign
  isAutoAssignModalOpen = false;
  autoAssignMissions: Mission[] = [];
  
  // View assignments
  selectedVolunteerAssignments: Assignment[] = [];
  isAssignmentsModalOpen = false;

  // Success message
  successMessage: string = '';
  showSuccessMessage: boolean = false;

  // Delete confirmation modals
  showDeleteUserModal = false;
  userToDelete?: UserResponse;

  showDeleteSkillModal = false;
  skillToDelete?: Skill;

  showToggleStatusModal = false;
  userToToggle?: UserResponse;

  constructor(
    private userService: UserService,
    private skillService: SkillService,
    private missionService: MissionService,
    private assignmentService: AssignmentService,
    private fb: FormBuilder
  ) {
    this.skillForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
    
    this.assignmentForm = this.fb.group({
      missionId: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadVolunteers();
    this.loadSkills();
    this.loadMissions();
  }

  // ==================== VOLUNTEERS ====================
  
  loadVolunteers(): void {
    this.isLoading = true;
    this.userService.getAllUsers().subscribe({
      next: (data: UserResponse[]) => {
        this.volunteers = data.filter(u => u.role === 'VOLUNTEER');
        this.filteredVolunteers = this.volunteers;
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Erreur:', err);
        this.isLoading = false;
      }
    });
  }

  filterVolunteers(): void {
    if (!this.searchTerm) {
      this.filteredVolunteers = this.volunteers;
    } else {
      this.filteredVolunteers = this.volunteers.filter(v =>
        v.firstName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        v.lastName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        v.email.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  toggleUserStatus(user: UserResponse): void {
    this.userToToggle = user;
    this.showToggleStatusModal = true;
  }

  confirmToggleStatus(): void {
    if (this.userToToggle) {
      const newStatus = !this.userToToggle.enabled;
      this.userService.updateUser(this.userToToggle.id, { ...this.userToToggle, enabled: newStatus }).subscribe({
        next: () => {
          this.showToggleStatusModal = false;
          this.userToToggle = undefined;
          this.loadVolunteers();
          this.showSuccess(`Compte ${newStatus ? 'activé' : 'désactivé'} avec succès !`);
        },
        error: (err: any) => console.error('Erreur:', err)
      });
    }
  }

  cancelToggleStatus(): void {
    this.showToggleStatusModal = false;
    this.userToToggle = undefined;
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    this.showSuccessMessage = true;
    setTimeout(() => {
      this.showSuccessMessage = false;
    }, 3000);
  }

  deleteUser(id: number, name: string): void {
    const user = this.volunteers.find(u => u.id === id);
    if (user) {
      this.userToDelete = user;
      this.showDeleteUserModal = true;
    }
  }

  confirmDeleteUser(): void {
    if (this.userToDelete?.id) {
      this.userService.deleteUser(this.userToDelete.id).subscribe({
        next: () => {
          this.showDeleteUserModal = false;
          this.userToDelete = undefined;
          this.loadVolunteers();
          this.showSuccess('Utilisateur supprimé avec succès !');
        },
        error: (err: any) => console.error('Erreur:', err)
      });
    }
  }

  cancelDeleteUser(): void {
    this.showDeleteUserModal = false;
    this.userToDelete = undefined;
  }

  // ==================== SKILLS MANAGEMENT ====================
  
  loadSkills(): void {
    this.skillService.getAllSkills().subscribe({
      next: (data: Skill[]) => {
        this.skills = data;
      },
      error: (err: any) => console.error('Erreur chargement skills:', err)
    });
  }

  openAddSkillModal(): void {
    this.isEditingSkill = false;
    this.currentSkillId = null;
    this.skillForm.reset({ name: '' });
    this.isSkillModalOpen = true;
  }

  openEditSkillModal(skill: Skill): void {
    this.isEditingSkill = true;
    this.currentSkillId = skill.id;
    this.skillForm.patchValue({ name: skill.name });
    this.isSkillModalOpen = true;
  }

  saveSkill(): void {
    if (this.skillForm.invalid) return;

    const skillData = { name: this.skillForm.value.name };

    if (this.isEditingSkill && this.currentSkillId) {
      this.skillService.updateSkill(this.currentSkillId, skillData).subscribe({
        next: () => {
          this.closeSkillModal();
          this.loadSkills();
          this.showSuccess('Compétence modifiée avec succès !');
        },
        error: (err: any) => console.error('Erreur:', err)
      });
    } else {
      this.skillService.createSkill(skillData).subscribe({
        next: () => {
          this.closeSkillModal();
          this.loadSkills();
          this.showSuccess('Compétence ajoutée avec succès !');
        },
        error: (err: any) => console.error('Erreur:', err)
      });
    }
  }

  deleteSkill(id: number, name: string): void {
    const skill = this.skills.find(s => s.id === id);
    if (skill) {
      this.skillToDelete = skill;
      this.showDeleteSkillModal = true;
    }
  }

  confirmDeleteSkill(): void {
    if (this.skillToDelete?.id) {
      this.skillService.deleteSkill(this.skillToDelete.id).subscribe({
        next: () => {
          this.showDeleteSkillModal = false;
          this.skillToDelete = undefined;
          this.loadSkills();
          this.showSuccess('Compétence supprimée avec succès !');
        },
        error: (err: any) => console.error('Erreur:', err)
      });
    }
  }

  cancelDeleteSkill(): void {
    this.showDeleteSkillModal = false;
    this.skillToDelete = undefined;
  }

  closeSkillModal(): void {
    this.isSkillModalOpen = false;
  }

  // ==================== MISSIONS ====================
  
  loadMissions(): void {
    this.missionService.getAllMissions().subscribe({
      next: (data: Mission[]) => {
        this.missions = data;
      },
      error: (err: any) => console.error('Erreur:', err)
    });
  }

  // ==================== MANUAL ASSIGNMENT ====================
  
  openAssignmentModal(volunteer: UserResponse): void {
    this.selectedVolunteerId = volunteer.id;
    this.selectedVolunteerName = `${volunteer.firstName} ${volunteer.lastName}`;
    this.assignmentForm.reset({ missionId: '' });
    this.isAssignmentModalOpen = true;
  }

  assignMission(): void {
    if (this.assignmentForm.invalid || !this.selectedVolunteerId) return;

    const missionId = this.assignmentForm.value.missionId;

    this.assignmentService.assignUserToMission(this.selectedVolunteerId, missionId, 'VOLUNTEER').subscribe({
      next: () => {
        this.closeAssignmentModal();
        this.loadVolunteers();
        this.showSuccess('Mission assignée avec succès !');
      },
      error: (err: any) => {
        console.error('Erreur:', err);
      }
    });
  }

  closeAssignmentModal(): void {
    this.isAssignmentModalOpen = false;
    this.selectedVolunteerId = null;
  }

  // ==================== AUTO ASSIGN ====================
  
  openAutoAssignModal(): void {
    this.isAutoAssignModalOpen = true;
    this.loadAutoAssignMissions();
  }

  loadAutoAssignMissions(): void {
    this.missionService.getAllMissions().subscribe({
      next: (missions: Mission[]) => {
        this.autoAssignMissions = missions.filter(m => m.status === 'PENDING');
      },
      error: (err: any) => console.error('Erreur:', err)
    });
  }

  runAutoAssign(missionId: number | undefined): void {
    if (!missionId) {
      console.error('ID de mission invalide');
      return;
    }

    if (confirm('Lancer l\'assignation automatique pour cette mission ?')) {
      this.assignmentService.autoAssignMission(missionId).subscribe({
        next: () => {
          this.loadAutoAssignMissions();
          this.loadVolunteers();
          this.showSuccess('Assignation automatique terminée avec succès !');
        },
        error: (err: any) => console.error('Erreur:', err)
      });
    }
  }

  closeAutoAssignModal(): void {
    this.isAutoAssignModalOpen = false;
  }

  // ==================== VIEW VOLUNTEER ASSIGNMENTS ====================
  
  viewVolunteerAssignments(volunteer: UserResponse): void {
    this.assignmentService.getUserAssignments(volunteer.id).subscribe({
      next: (assignments: Assignment[]) => {
        this.selectedVolunteerAssignments = assignments;
        this.selectedVolunteerName = `${volunteer.firstName} ${volunteer.lastName}`;
        this.isAssignmentsModalOpen = true;
      },
      error: (err: any) => console.error('Erreur:', err)
    });
  }

  closeAssignmentsModal(): void {
    this.isAssignmentsModalOpen = false;
    this.selectedVolunteerAssignments = [];
  }

  getMissionStatusLabel(status: string): string {
    switch(status) {
      case 'PENDING': return 'En attente';
      case 'ASSIGNED': return 'Assignée';
      case 'COMPLETED': return 'Terminée';
      default: return status;
    }
  }

  getMissionStatusClass(status: string): string {
    switch(status) {
      case 'PENDING': return 'badge-pending';
      case 'ASSIGNED': return 'badge-assigned';
      case 'COMPLETED': return 'badge-completed';
      default: return '';
    }
  }

  getBadgeClass(badge: string): string {
    switch(badge) {
      case 'BRONZE': return 'badge-bronze';
      case 'SILVER': return 'badge-silver';
      case 'GOLD': return 'badge-gold';
      default: return 'badge-bronze';
    }
  }
}