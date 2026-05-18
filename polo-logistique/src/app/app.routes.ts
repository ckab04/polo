import { Routes } from '@angular/router';
import { DashboardComponent }      from './components/dashboard/dashboard.component';
import { InventaireComponent }     from './components/inventaire/inventaire.component';
import { MouvementsComponent }     from './components/mouvements/mouvements.component';
import { RapportComponent }        from './components/rapport/rapport.component';
import { LoginComponent }          from './components/login/login.component';
import { UtilisateursComponent }   from './components/utilisateurs/utilisateurs.component';
import { ProfilComponent }         from './components/profil/profil.component';

export const routes: Routes = [
  { path: 'login',         component: LoginComponent },
  { path: '',              redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard',     component: DashboardComponent },
  { path: 'inventaire',    component: InventaireComponent },
  { path: 'mouvements',    component: MouvementsComponent },
  { path: 'rapport',       component: RapportComponent },
  { path: 'utilisateurs',  component: UtilisateursComponent },
  { path: 'profil',        component: ProfilComponent },
];
