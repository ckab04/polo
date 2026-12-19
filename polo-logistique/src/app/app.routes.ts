import { Routes } from '@angular/router';
import { DashboardComponent }      from './components/dashboard/dashboard.component';
import { InventaireComponent }     from './components/inventaire/inventaire.component';
import { MouvementsComponent }     from './components/mouvements/mouvements.component';
import { RapportComponent }        from './components/rapport/rapport.component';
import { LoginComponent }          from './components/login/login.component';
import { UtilisateursComponent }   from './components/utilisateurs/utilisateurs.component';
import { ProfilComponent }         from './components/profil/profil.component';
import { InvitationComponent }     from './components/invitation/invitation.component';
import { authGuard, adminGuard }    from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login',         component: LoginComponent },
  { path: 'invitation/:token', component: InvitationComponent },
  { path: '',              redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard',     component: DashboardComponent },
  { path: 'inventaire',    component: InventaireComponent },
  { path: 'mouvements',    component: MouvementsComponent },
  { path: 'rapport',       component: RapportComponent },
  { path: 'utilisateurs',  component: UtilisateursComponent, canActivate: [adminGuard] },
  { path: 'profil',        component: ProfilComponent, canActivate: [authGuard] },
];
