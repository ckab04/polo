import { Component, inject, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { InventaireService } from './services/inventaire.service';
import { AuthService } from './services/auth.service';
import { ToastComponent } from './components/toast/toast.component';

const TABS = [
  { label: 'Dashboard',  icon: '📊', path: 'dashboard'  },
  { label: 'Inventaire', icon: '📦', path: 'inventaire' },
  { label: 'Mouvements', icon: '🔄', path: 'mouvements' },
  { label: 'Rapport',    icon: '📋', path: 'rapport'    },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  inventaire: 'Inventaire',
  mouvements: 'Mouvements',
  rapport: 'Rapport',
  profil: 'Mon profil',
  utilisateurs: 'Utilisateurs',
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  inv    = inject(InventaireService);
  auth   = inject(AuthService);
  router = inject(Router);

  tabs = TABS;
  moreMenuOpen = signal(false);

  routerUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  isLoginPage = computed(() => /^\/(login|invitation)/.test(this.routerUrl()));

  pageTitle = computed(() => {
    const segment = this.routerUrl().split('/').filter(Boolean)[0] ?? 'dashboard';
    return TITLES[segment] ?? 'Pôle Logistique';
  });

  navigateToAlerts(): void {
    this.router.navigate(['/inventaire']);
  }

  /** Log out but stay on the page (read-only), unless it requires a login. */
  logout(): void {
    this.moreMenuOpen.set(false);
    this.auth.logout();
    const url = this.routerUrl();
    if (url.startsWith('/profil') || url.startsWith('/utilisateurs')) {
      this.router.navigate(['/dashboard']);
    }
  }
}
