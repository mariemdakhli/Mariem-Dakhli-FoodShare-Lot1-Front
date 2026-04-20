import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MissionService } from '../../../services/mission.service';
import { Mission, MissionStatus, Skill, MissionDTO } from '../../../models/mission.model';
import { SkillService } from '../../../services/skill.service';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponent implements OnInit {
  missions: Mission[] = [];
  filteredMissions: Mission[] = [];
  isLoading = false;
  selectedStatus: string = 'ALL';
  
  // Modal & Form state
  isModalOpen = false;
  isEditMode = false;
  currentMissionId?: number;
  missionForm: FormGroup;

  // Delete confirmation modal
  showDeleteConfirmModal = false;
  missionToDelete?: Mission;

  // Success message
  successMessage: string = '';
  showSuccessMessage: boolean = false;
  
  statusOptions = [
    { value: 'ALL', label: 'Toutes' },
    { value: 'PENDING', label: 'En attente' },
    { value: 'ASSIGNED', label: 'Assignées' },
    { value: 'COMPLETED', label: 'Terminées' }
  ];

  // Static skills for the demo (ideally fetched from an API)
 availableSkills: Skill[] = [];
  constructor(
    private missionService: MissionService,
    private router: Router,
    private fb: FormBuilder,
    private skillService: SkillService
  ) {
    this.missionForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      location: ['', Validators.required],
      date: ['', Validators.required],
      duration: [1, [Validators.required, Validators.min(1)]],
      status: [MissionStatus.PENDING, Validators.required],
      requiredSkillIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadMissions();
      this.loadSkills();

  }

  loadMissions(): void {
    this.isLoading = true;
    this.missionService.getAllMissions().subscribe({
      next: (data: Mission[]) => {
        this.missions = data;
        this.filterMissions();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Erreur chargement missions:', err);
        this.isLoading = false;
      }
    });
  }

  loadSkills(): void {
  this.skillService.getAllSkills().subscribe({
    next: (data) => {
      this.availableSkills = data;
    },
    error: (err) => {
      console.error('Erreur chargement skills:', err);
    }
  });
}

  filterMissions(): void {
    if (this.selectedStatus === 'ALL') {
      this.filteredMissions = this.missions;
    } else {
      this.filteredMissions = this.missions.filter(
        m => m.status === this.selectedStatus
      );
    }
  }

  onStatusChange(): void {
    this.filterMissions();
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'PENDING': return 'badge-pending';
      case 'ASSIGNED': return 'badge-assigned';
      case 'COMPLETED': return 'badge-completed';
      default: return '';
    }
  }

  getStatusLabel(status: string): string {
    switch(status) {
      case 'PENDING': return 'En attente';
      case 'ASSIGNED': return 'Assignée';
      case 'COMPLETED': return 'Terminée';
      default: return status;
    }
  }

  // Modal Handlers
  openAddModal(): void {
    this.isEditMode = false;
    this.currentMissionId = undefined;
    this.missionForm.reset({
      status: MissionStatus.PENDING,
      duration: 1,
      requiredSkillIds: []
    });
    this.isModalOpen = true;
  }

  openEditModal(mission: Mission): void {
    this.isEditMode = true;
    this.currentMissionId = mission.id;
    
    // Extract IDs from skills
    const skillIds = mission.requiredSkills?.map(s => s.id) || [];
    
    this.missionForm.patchValue({
      title: mission.title,
      location: mission.location,
      date: mission.date,
      duration: mission.duration,
      status: mission.status,
      requiredSkillIds: skillIds
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveMission(): void {
    if (this.missionForm.invalid) {
      this.missionForm.markAllAsTouched();
      return;
    }

    const missionData: MissionDTO = this.missionForm.value;

    if (this.isEditMode && this.currentMissionId) {
      this.missionService.updateMission(this.currentMissionId, missionData).subscribe({
        next: () => {
          this.closeModal();
          this.loadMissions();
          this.showSuccess('Mission modifiée avec succès !');
        },
        error: (err) => console.error('Erreur modification:', err)
      });
    } else {
      this.missionService.createMission(missionData).subscribe({
        next: () => {
          this.closeModal();
          this.loadMissions();
          this.showSuccess('Mission créée avec succès !');
        },
        error: (err) => console.error('Erreur création:', err)
      });
    }
  }

  deleteMission(id: number | undefined): void {
    if (!id) {
      console.error('❌ ID mission manquant ou invalide');
      return;
    }

    const mission = this.missions.find(m => m.id === id);
    if (mission) {
      this.missionToDelete = mission;
      this.showDeleteConfirmModal = true;
    }
  }

  confirmDelete(): void {
    if (this.missionToDelete?.id) {
      this.missionService.deleteMission(this.missionToDelete.id).subscribe({
        next: () => {
          this.showDeleteConfirmModal = false;
          this.missionToDelete = undefined;
          this.loadMissions();
          this.showSuccess('Mission supprimée avec succès !');
        },
        error: (err: any) => {
          console.error('❌ Erreur détaillée:', err);
          this.showDeleteConfirmModal = false;
          this.missionToDelete = undefined;
        }
      });
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirmModal = false;
    this.missionToDelete = undefined;
  }

  showSuccess(message: string): void {
    this.successMessage = message;
    this.showSuccessMessage = true;
    setTimeout(() => {
      this.showSuccessMessage = false;
    }, 3000);
  }

  completeMission(id: number): void {
    this.missionService.completeMission(id).subscribe({
      next: () => this.loadMissions(),
      error: (err: any) => console.error('Erreur complétion:', err)
    });
  }

  viewMission(id: number): void {
    this.router.navigate(['/admin/missions', id]);
  }

  // Helper for multi-select skills
  toggleSkill(skillId: number): void {
    const currentSkills = this.missionForm.get('requiredSkillIds')?.value as number[];
    if (currentSkills.includes(skillId)) {
      this.missionForm.patchValue({
        requiredSkillIds: currentSkills.filter(id => id !== skillId)
      });
    } else {
      this.missionForm.patchValue({
        requiredSkillIds: [...currentSkills, skillId]
      });
    }
  }

  isSkillSelected(skillId: number): boolean {
    return (this.missionForm.get('requiredSkillIds')?.value as number[]).includes(skillId);
  }
}