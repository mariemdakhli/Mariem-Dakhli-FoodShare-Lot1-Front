import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, UserProfile } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { SkillService } from '../../services/skill.service';
import { UserResponse, Skill } from '../../models/user.model';

@Component({
  selector: 'app-volunteer-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class VolunteerProfileComponent implements OnInit {
  currentUser: UserProfile | null = null;
  profileForm!: FormGroup;
  isEditing = false;
  isLoading = false;
  message = '';
  errorMessage = '';
  
  availableSkills: Skill[] = [];
  selectedSkillIds: number[] = [];

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private skillService: SkillService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadProfile();
    this.loadAvailableSkills();
  }

  loadProfile(): void {
    this.authService.getUserProfile().subscribe({
      next: (profile) => {
        this.currentUser = profile;
        // Extract skill IDs from current user skills
        if (profile.skills) {
          this.selectedSkillIds = profile.skills.map((s: Skill) => s.id);
        }
        this.initForm();
      },
      error: (err) => console.error('Erreur chargement profil:', err)
    });
  }

  loadAvailableSkills(): void {
    this.skillService.getAllSkills().subscribe({
      next: (skills) => {
        this.availableSkills = skills;
      },
      error: (err) => console.error('Erreur chargement compétences:', err)
    });
  }

  initForm(): void {
    this.profileForm = this.fb.group({
      firstName: [this.currentUser?.firstName || '', Validators.required],
      lastName: [this.currentUser?.lastName || '', Validators.required],
      phoneNumber: [this.currentUser?.phoneNumber || ''],
      address: [this.currentUser?.address || ''],
      available: [this.currentUser?.available ?? true]
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.initForm();
      this.message = '';
      this.errorMessage = '';
    }
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;

    this.isLoading = true;
    this.message = '';
    this.errorMessage = '';

    const userId = this.currentUser?.id;
    if (!userId) return;

    // Préparer les données pour VolunteerProfileRequest
    const volunteerProfileData: any = {
      available: this.profileForm.get('available')?.value ?? true
    };

    // N'envoyer skillIds que si des compétences sont sélectionnées
    if (this.selectedSkillIds.length > 0) {
      volunteerProfileData.skillIds = this.selectedSkillIds;
    }

    // Mettre à jour le profil bénévole (compétences + disponibilité) SEULEMENT
    this.userService.updateVolunteerProfile(userId, volunteerProfileData).subscribe({
      next: (updatedUser) => {
        this.currentUser = { ...this.currentUser, ...updatedUser } as UserProfile;
        this.isEditing = false;
        this.isLoading = false;
        this.message = 'Profil mis à jour avec succès !';
        this.loadProfile();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors de la mise à jour du profil.';
        console.error('Erreur mise à jour:', err);
        console.error('Status:', err.status);
        console.error('Détails erreur:', err.error);
      }
    });
  }

  toggleSkillSelection(skillId: number): void {
    const index = this.selectedSkillIds.indexOf(skillId);
    if (index > -1) {
      this.selectedSkillIds.splice(index, 1);
    } else {
      this.selectedSkillIds.push(skillId);
    }
  }

  isSkillSelected(skillId: number): boolean {
    return this.selectedSkillIds.includes(skillId);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.authService.uploadProfilePicture(file).subscribe({
        next: () => {
          this.loadProfile();
          this.message = 'Photo de profil mise à jour !';
        },
        error: (err) => {
          this.errorMessage = 'Erreur lors de l\'upload de la photo.';
          console.error('Erreur upload:', err);
        }
      });
    }
  }
}