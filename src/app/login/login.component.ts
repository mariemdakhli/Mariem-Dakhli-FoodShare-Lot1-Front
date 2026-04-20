import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;
  returnUrl: string = '/';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
    
    // Vérifier si déjà connecté
    if (this.authService.isLoggedIn()) {
      console.log('Déjà connecté, redirection immédiate');
      this.redirectBasedOnRole();
    }
  }

  initForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginData = {
      email: this.loginForm.get('email')?.value,
      password: this.loginForm.get('password')?.value
    };

    console.log('🔐 Tentative de connexion pour:', loginData.email);

    this.authService.login(loginData).subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('✅ Connexion réussie');
        console.log('Token:', response.token);
        
        // Attendre que le user soit mis à jour
        setTimeout(() => {
          const role = this.authService.getUserRole();
          console.log('🎭 Rôle après connexion:', role);
          this.redirectBasedOnRole();
        }, 500);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('❌ Erreur de connexion:', err);
        if (err.status === 401) {
          this.errorMessage = 'Email ou mot de passe incorrect';
        } else {
          this.errorMessage = err.error?.message || 'Erreur lors de la connexion';
        }
      }
    });
  }

  redirectBasedOnRole(): void {
    const role = this.authService.getUserRole();
    console.log('🔄 Redirection basée sur le rôle:', role);
    
    switch(role) {
      case 'ADMIN':
        console.log('➡️ Redirection vers /admin/dashboard');
        this.router.navigate(['/admin/dashboard']);
        break;
      case 'VOLUNTEER':
        console.log('➡️ Redirection vers /volunteer/dashboard');
        this.router.navigate(['/volunteer/dashboard']);
        break;
      default:
        console.log('➡️ Redirection par défaut vers', this.returnUrl);
        this.router.navigate([this.returnUrl]);
    }
  }
}