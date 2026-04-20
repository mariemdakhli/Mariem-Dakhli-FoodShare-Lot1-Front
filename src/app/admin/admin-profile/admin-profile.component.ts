import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService, UserProfile } from '../../services/auth.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-admin-profile',
  templateUrl: './admin-profile.component.html',
  styleUrls: ['./admin-profile.component.css']
})
export class AdminProfileComponent implements OnInit {
  currentUser: UserProfile | null = null;
  profileForm!: FormGroup;
  isEditing = false;
  isLoading = false;
  message = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.authService.getUserProfile().subscribe({
      next: (profile) => {
        this.currentUser = profile;
        this.initForm();
      },
      error: (err) => console.error('Erreur chargement profil:', err)
    });
  }

  initForm(): void {
    this.profileForm = this.fb.group({
      firstName: [this.currentUser?.firstName || '', Validators.required],
      lastName: [this.currentUser?.lastName || '', Validators.required],
      email: [this.currentUser?.email || '', [Validators.required, Validators.email]],
      phoneNumber: [this.currentUser?.phoneNumber || ''],
      address: [this.currentUser?.address || '']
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

    this.userService.updateUser(userId, this.profileForm.value).subscribe({
      next: (updatedUser) => {
        this.currentUser = { ...this.currentUser, ...updatedUser } as UserProfile;
        this.isEditing = false;
        this.isLoading = false;
        this.message = 'Profil mis à jour avec succès !';
        
        // Recharger le profil
        this.loadProfile();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors de la mise à jour du profil.';
        console.error('Erreur mise à jour:', err);
      }
    });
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
