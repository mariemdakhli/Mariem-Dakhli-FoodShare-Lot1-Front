import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';  // ✅ IMPORTANT pour router-outlet
import { CommonModule } from '@angular/common';   // ✅ IMPORTANT pour ngClass, date pipe
import { AppRoutingModule } from './app-routing.module';

import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { AuthInterceptor } from './interceptors/auth.interceptor';

// Admin
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { AdminLayoutComponent } from './admin/admin-layout/admin-layout.component';
import { AdminUsersComponent } from './admin/admin-users/admin-users.component';
import { AdminProfileComponent } from './admin/admin-profile/admin-profile.component';
import { AssignmentsListComponent } from './admin/assignments-list/assignments-list.component';
import { SkillsComponent } from './admin/skills/skills.component';
import { ListComponent } from './admin/missions/list/list.component';
import { FormComponent } from './admin/missions/form/form.component';
import { DetailComponent } from './admin/missions/detail/detail.component';

// Volunteer
import { VolunteerDashboardComponent } from './volunteer/volunteer-dashboard/volunteer-dashboard.component';
import { VolunteerLayoutComponent } from './volunteer/volunteer-layout/volunteer-layout.component';
import { VolunteerHomeComponent } from './volunteer/home/home.component';
import { VolunteerProfileComponent } from './volunteer/profile/profile.component';
import { MyMissionsComponent } from './volunteer/my-missions/my-missions.component';
import { AvailableMissionsComponent } from './volunteer/available-missions/available-missions.component';

// Shared
import { MainLayoutComponent } from './main-layout/main-layout.component';
import { MissionsCompletedComponent } from './missions-completed/missions-completed.component';

// Profil
import { ProfilComponent } from './profil/profil.component';  // ✅ Vérifier le nom exact

// Password
import { CreatePasswordComponent } from './create-password/create-password.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    NavbarComponent,
    FooterComponent,
    LoginComponent,
    RegisterComponent,
    AdminDashboardComponent,
    VolunteerDashboardComponent,
    ListComponent,
    FormComponent,
    DetailComponent,
    MissionsCompletedComponent,
    AdminLayoutComponent,
    AdminUsersComponent,
    MainLayoutComponent,
    AssignmentsListComponent,
    SkillsComponent,
    AdminProfileComponent,
    VolunteerLayoutComponent,
    MyMissionsComponent,
    AvailableMissionsComponent,
    VolunteerHomeComponent,
    VolunteerProfileComponent,
    ProfilComponent,  // ✅ Nom exact de la classe
    CreatePasswordComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,           // ✅ Pour ngClass, ngIf, ngFor, date pipe
    AppRoutingModule,
    RouterModule,           // ✅ Pour router-outlet, routerLink
    ReactiveFormsModule,    // ✅ Pour formGroup
    FormsModule,            // ✅ Pour ngModel
    HttpClientModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }