import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { CreatePasswordComponent } from './create-password/create-password.component';
import { MissionsCompletedComponent } from './missions-completed/missions-completed.component';
import { AdminLayoutComponent } from './admin/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { AdminUsersComponent } from './admin/admin-users/admin-users.component';
import { AdminProfileComponent } from './admin/admin-profile/admin-profile.component';
import { ListComponent } from './admin/missions/list/list.component';
import { FormComponent } from './admin/missions/form/form.component';
import { DetailComponent } from './admin/missions/detail/detail.component';
import { AuthGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './main-layout/main-layout.component';
import { VolunteerDashboardComponent } from './volunteer/volunteer-dashboard/volunteer-dashboard.component';
import { AssignmentsListComponent } from './admin/assignments-list/assignments-list.component';
import { SkillsComponent } from './admin/skills/skills.component';

// Import Volunteer components
import { VolunteerLayoutComponent } from './volunteer/volunteer-layout/volunteer-layout.component';
import { VolunteerHomeComponent } from './volunteer/home/home.component';
import { MyMissionsComponent } from './volunteer/my-missions/my-missions.component';
import { AvailableMissionsComponent } from './volunteer/available-missions/available-missions.component';
import { VolunteerProfileComponent } from './volunteer/profile/profile.component';



const routes: Routes = [
  // ========== ROUTES PUBLIQUES (avec Navbar/Footer) ==========
  {
    path: '', 
    component: MainLayoutComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'home', component: HomeComponent },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'create-password', component: CreatePasswordComponent },
      { path: 'missions/completed', component: MissionsCompletedComponent }
    ]
  },
  
  // ========== ROUTES VOLONTAIRE (avec sidebar PRO) ==========
  {
    path: 'volunteer',
    component: VolunteerLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', component: VolunteerHomeComponent },
      { path: 'my-missions', component: MyMissionsComponent },
      { path: 'available-missions', component: AvailableMissionsComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    // ✅ PROFILE CORRECT
    { path: 'profile', component: VolunteerProfileComponent }, // ✅ CORRECT

    ]
  },
  
  // ========== ROUTES ADMIN (avec sidebar) ==========
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'profile', component: AdminProfileComponent },
      { path: 'missions', component: ListComponent },
      { path: 'missions/new', component: FormComponent },
      { path: 'missions/edit/:id', component: FormComponent },
      { path: 'missions/:id', component: DetailComponent },
      { path: 'assignments', component: AssignmentsListComponent },
      { path: 'skills', component: SkillsComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  
  // Redirection par défaut
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }