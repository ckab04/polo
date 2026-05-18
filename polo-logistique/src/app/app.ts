import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { InventaireService } from './services/inventaire.service';
import { ToastComponent } from './components/toast/toast.component';

const TABS = [
  { label: '📊 Dashboard',  path: 'dashboard'  },
  { label: '📦 Inventaire', path: 'inventaire' },
  { label: '🔄 Mouvements', path: 'mouvements' },
  { label: '📋 Rapport',    path: 'rapport'    },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  inv  = inject(InventaireService);
  tabs = TABS;
}
