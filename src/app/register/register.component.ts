import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface Country {
  code: string;
  name: string;
  flag: string;
  phoneCode: string;
  placeholder: string;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  // États pour l'affichage/masquage des mots de passe (avec icône œil)
  showPassword = false;           // false = mot de passe masqué (œil barré)
  showConfirmPassword = false;    // false = mot de passe masqué (œil barré)
  
  // Rôle par défaut : uniquement Bénévole
  selectedRole: 'VOLUNTEER' = 'VOLUNTEER';
  submitted = false;

  // Liste des pays avec drapeaux (images) et codes
  countries: Country[] = [
    { code: 'FR', name: 'France', flag: 'assets/img/fr.png', phoneCode: '+33', placeholder: '6 12 34 56 78' },
    { code: 'MA', name: 'Maroc', flag: 'assets/img/morocco-flag-png-large.jpg', phoneCode: '+212', placeholder: '6 12 34 56 78' },
    { code: 'TN', name: 'Tunisie', flag: 'assets/img/tn.jpg', phoneCode: '+216', placeholder: '20 123 456' },
    { code: 'DZ', name: 'Algérie', flag: 'assets/img/AL.png', phoneCode: '+213', placeholder: '551 23 45 67' },
    { code: 'BE', name: 'Belgique', flag: 'assets/img/bl.jpg', phoneCode: '+32', placeholder: '470 12 34 56' },
    { code: 'CH', name: 'Suisse', flag: 'assets/img/su.png', phoneCode: '+41', placeholder: '79 123 45 67' },
    { code: 'CA', name: 'Canada', flag: 'assets/img/cn.png', phoneCode: '+1', placeholder: '(416) 123-4567' },
    { code: 'US', name: 'États-Unis', flag: 'assets/img/etat.png', phoneCode: '+1', placeholder: '(555) 123-4567' },
    { code: 'GB', name: 'Royaume-Uni', flag: 'assets/img/Royaume-Uni.png', phoneCode: '+44', placeholder: '7700 123456' },
    { code: 'DE', name: 'Allemagne', flag: 'assets/img/Allemagne.png', phoneCode: '+49', placeholder: '151 12345678' },
    { code: 'ES', name: 'Espagne', flag: 'assets/img/espflag.png', phoneCode: '+34', placeholder: '612 34 56 78' },
    { code: 'IT', name: 'Italie', flag: 'assets/img/itflag.png', phoneCode: '+39', placeholder: '312 345 6789' },
    { code: 'PT', name: 'Portugal', flag: 'assets/img/ptflag.png', phoneCode: '+351', placeholder: '912 345 678' },
    { code: 'NL', name: 'Pays-Bas', flag: 'assets/img/Pays-Bas.png', phoneCode: '+31', placeholder: '6 12345678' },
    { code: 'LU', name: 'Luxembourg', flag: 'assets/img/Luxembourg.png', phoneCode: '+352', placeholder: '621 123 456' }
  ];

  selectedCountry: Country | null = null;

  // Dropdown pays avec recherche
  isCountryDropdownOpen = false;
  countrySearchQuery = '';
  filteredCountries: Country[] = [];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      country: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required, Validators.pattern('^[0-9\\s\\-\\(\)]{6,20}$')]],
      address: [''],
      acceptTerms: [false, Validators.requiredTrue]
    });
  }

  ngOnInit(): void {
    // Écouter les changements de pays
    this.registerForm.get('country')?.valueChanges.subscribe((countryCode: string) => {
      this.onCountryChange(countryCode);
    });
    
    // Initialiser les pays filtrés
    this.filteredCountries = [...this.countries];
  }

  // Gestion du dropdown pays avec recherche
  toggleCountryDropdown(): void {
    this.isCountryDropdownOpen = !this.isCountryDropdownOpen;
    if (this.isCountryDropdownOpen) {
      this.countrySearchQuery = '';
      this.filterCountries();
      // Focus sur l'input de recherche après l'ouverture
      setTimeout(() => {
        const searchInput = document.querySelector('.country-search-input') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }, 0);
    }
  }

  closeCountryDropdown(): void {
    this.isCountryDropdownOpen = false;
    this.countrySearchQuery = '';
    this.filterCountries();
  }

  onCountrySearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.countrySearchQuery = input.value;
    this.filterCountries();
  }

  filterCountries(): void {
    const query = this.countrySearchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredCountries = [...this.countries];
    } else {
      this.filteredCountries = this.countries.filter(country => 
        country.name.toLowerCase().includes(query) || 
        country.phoneCode.includes(query)
      );
    }
  }

  selectCountry(country: Country): void {
    this.registerForm.get('country')?.setValue(country.code);
    this.closeCountryDropdown();
  }

  getSelectedCountryName(): string {
    if (this.selectedCountry) {
      return `${this.selectedCountry.name} (${this.selectedCountry.phoneCode})`;
    }
    return 'Sélectionnez votre pays';
  }

  onCountryChange(countryCode: string): void {
    this.selectedCountry = this.countries.find(c => c.code === countryCode) || null;
    
    if (this.selectedCountry) {
      // Mettre à jour le placeholder du téléphone
      const phoneControl = this.registerForm.get('phoneNumber');
      if (phoneControl) {
        phoneControl.setValue('');
        // Réinitialiser la validation pour accepter différents formats
        phoneControl.setValidators([
          Validators.required, 
          Validators.pattern('^[0-9\\s\\-\\(\)]{6,20}$')
        ]);
        phoneControl.updateValueAndValidity();
      }
    }
  }

  getPhonePlaceholder(): string {
    return this.selectedCountry?.placeholder || '612345678';
  }

  getFullPhoneNumber(): string {
    const phoneNumber = this.registerForm.get('phoneNumber')?.value || '';
    if (!this.selectedCountry || !phoneNumber) {
      return phoneNumber;
    }
    // Nettoyer le numéro (enlever espaces, tirets, parenthèses)
    const cleanNumber = phoneNumber.replace(/[\s\-\(\)]/g, '');
    return `${this.selectedCountry.phoneCode}${cleanNumber}`;
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    if (this.registerForm.invalid) {
      this.markFormGroupTouched(this.registerForm);
      return;
    }

    this.isLoading = true;
    const formValues = this.registerForm.value;

    // OBJET NETTOYÉ (Sans mot de passe)
    const baseData = {
      firstName: formValues.firstName,
      lastName: formValues.lastName,
      email: formValues.email,
      country: formValues.country,
      phoneNumber: this.getFullPhoneNumber(),
      address: formValues.address || ''
    };

    // Uniquement envoi pour bénévole
    const volunteerData = { ...baseData, skillIds: [] };
    this.authService.registerVolunteer(volunteerData).subscribe({
      next: (res) => this.handleSuccess(),
      error: (err) => this.handleError(err)
    });
  }

  private handleSuccess() {
    this.isLoading = false;
    this.successMessage = '🎉 Bienvenue bénévole ! Votre inscription a été réussie avec succès. Vous allez être redirigé vers la page de connexion.';
    
    // Redirection après 3 secondes
    setTimeout(() => {
      this.router.navigate(['/login'], { queryParams: { registered: 'success' } });
    }, 3000);
  }

  private handleError(err: any) {
    this.isLoading = false;
    
    // Gestion spécifique des erreurs
    if (err.status === 409) {
      this.errorMessage = '⚠️ Cet email est déjà utilisé. Veuillez vous connecter ou utiliser un autre email.';
    } else if (err.status === 400) {
      if (err.error?.message?.includes('email')) {
        this.errorMessage = '⚠️ Email invalide ou déjà utilisé. Veuillez vérifier votre adresse email.';
      } else {
        this.errorMessage = '⚠️ ' + (err.error?.message || 'Veuillez vérifier toutes les informations saisies.');
      }
    } else if (err.status === 422) {
      this.errorMessage = '⚠️ Données invalides. Veuillez vérifier tous les champs du formulaire.';
    } else {
      this.errorMessage = '❌ Une erreur est survenue lors de l\'inscription. Veuillez réessayer plus tard.';
    }
    
    console.error('Erreur d\'inscription détaillée:', err);
  }
  
  // Marquer tous les champs comme touchés pour afficher les erreurs
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
    });
  }
}