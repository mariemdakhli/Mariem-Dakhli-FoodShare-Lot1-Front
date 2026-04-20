import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { SkillService } from '../services/skill.service';
import { UserService } from '../services/user.service';
import { UserResponse, Skill } from '../models/user.model';


@Component({
  selector: 'app-profile',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css']
})
export class ProfilComponent implements OnInit {  // ✅ Changé de VolunteerProfileComponent à ProfilComponent

  skills: Skill[] = [];
  selectedSkills: number[] = [];
  available: boolean = true;
  userId!: number;
  showSkillSelector = false;
  userProfile: UserResponse | null = null;
  editMode: boolean = false;
  editedProfile: Partial<UserResponse> = {};

  constructor(
    public authService: AuthService,
    private skillService: SkillService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();

    if (!user || !user.id) {
      console.error("User not found in storage");
      return;
    }

    this.userId = user.id;
    this.loadUserProfile();
    this.loadSkills();
  }

  loadSkills(): void {
    this.skillService.getAllSkills().subscribe({
      next: (data) => {
        this.skills = data;
      },
      error: (err) => {
        console.error('Erreur chargement skills:', err);
      }
    });
  }

  loadUserProfile(): void {
    this.userService.getUserById(this.userId).subscribe({
      next: (data) => {
        this.userProfile = {
          ...data,
          profilePicture: this.getFullImageUrl(data.profilePicture)
        };
        this.available = data.available ?? true;
        if (data.skills) {
          this.selectedSkills = data.skills.map(skill => skill.id);
        }
      },
      error: (err) => {
        console.error('Erreur chargement profil:', err);
      }
    });
  }

  getFullImageUrl(path?: string): string | undefined {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;
    if (path.startsWith('data:')) return path;
    return `${UserService.BASE_URL}${path}`;
  }

  toggleSkill(id: number): void {
    if (this.selectedSkills.includes(id)) {
      this.selectedSkills = this.selectedSkills.filter(s => s !== id);
    } else {
      this.selectedSkills.push(id);
    }
  }

  removeSkill(id: number): void {
    this.selectedSkills = this.selectedSkills.filter(s => s !== id);
  }

  isSelected(id: number): boolean {
    return this.selectedSkills.includes(id);
  }

  getSkillName(id: number): string {
    return this.skills.find(s => s.id === id)?.name || '';
  }

  saveProfile(): void {
  console.log("SAVE CLICKED");

  const payload = {
    skillIds: this.selectedSkills,
    available: this.available,
    firstName: this.editedProfile.firstName || this.userProfile?.firstName,
    lastName: this.editedProfile.lastName || this.userProfile?.lastName,
    email: this.editedProfile.email || this.userProfile?.email,
    phoneNumber: this.editedProfile.phoneNumber || this.userProfile?.phoneNumber,
    address: this.editedProfile.address || this.userProfile?.address
  };

  this.userService.updateVolunteerProfile(this.userId, payload)
    .subscribe({
      next: (res) => {
        console.log("Profile updated:", res);
        alert("Profil mis à jour ✓");
        this.loadUserProfile();
        this.editMode = false;
        this.editedProfile = {};
        
        // ✅ Mettre à jour l'utilisateur dans le stockage local
        const currentUser = this.authService.getCurrentUser();
        if (currentUser) {
          // ✅ Utiliser une assertion de type ou ajouter dynamiquement
          (currentUser as any).available = this.available;
          this.authService.setCurrentUser(currentUser);
        }
      },
      error: (err: any) => {
        console.error("Update error:", err);
        alert("Erreur lors de la mise à jour du profil. Veuillez réessayer.");
      }
    });
}

  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (this.editMode && this.userProfile) {
      this.editedProfile = { ...this.userProfile };
    } else {
      this.editedProfile = {};
    }
  }

  cancelEdit(): void {
    this.editMode = false;
    this.editedProfile = {};
  }

  getBadgeColor(badge?: string): string {
    switch (badge) {
      case 'BRONZE': return '#CD7F32';
      case 'SILVER': return '#C0C0C0';
      case 'GOLD': return '#FFD700';
      default: return '#999';
    }
  }

  formatDate(date?: Date): string {
    if (!date) return 'Non spécifié';
    return new Date(date).toLocaleDateString('fr-FR');
  }

  // ✅ Implémentation de l'upload de photo
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      console.log('Photo selected:', file.name);
      this.userService.uploadProfilePicture(file).subscribe({
        next: (res) => {
          console.log('Upload success:', res);
          alert('Photo de profil mise à jour ✓');
          this.loadUserProfile(); // Recharger le profil pour voir la nouvelle image
        },
        error: (err) => {
          console.error('Upload error:', err);
          alert('Erreur lors de l\'upload de la photo');
        }
      });
    }
  }
}