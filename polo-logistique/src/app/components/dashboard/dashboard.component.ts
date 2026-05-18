import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { InventaireService } from '../../services/inventaire.service';
import { Produit } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  inv = inject(InventaireService);
  router = inject(Router);

  navigate(path: string): void {
    this.router.navigate([path]);
  }

  get kpis() {
    const p = this.inv.produits();
    const al = this.inv.alertes();
    return [
      { icon: '📦', val: p.length,                    label: 'Produits',   color: 'var(--navy2)',                                    route: '/inventaire'  },
      { icon: '🔄', val: this.inv.mouvements().length, label: 'Mouvements', color: 'var(--navy2)',                                    route: '/mouvements'  },
      { icon: '⚠️', val: al.length,                    label: 'Alertes',    color: al.length > 0 ? 'var(--red)' : 'var(--green)',     route: al.length > 0 ? '/inventaire' : null },
    ];
  }

  get ruptures(): Produit[] {
    return this.inv.alertes().filter(p => p.stock === 0);
  }

  get faibles(): Produit[] {
    return this.inv.alertes().filter(p => p.stock > 0);
  }

  catSummary(cat: string): { produits: Produit[]; nbRupture: number; nbFaible: number } {
    const produits = this.inv.produits().filter(p => p.categorie === cat);
    return {
      produits,
      nbRupture: produits.filter(p => p.stock === 0).length,
      nbFaible:  produits.filter(p => p.stock > 0 && p.stock < p.min).length,
    };
  }

  dotColor(p: Produit): string {
    if (p.stock === 0) return 'var(--red)';
    if (p.stock < p.min) return 'var(--orange)';
    return 'var(--green)';
  }

  stockColor(stock: number, min: number): string {
    if (stock === 0) return 'var(--red)';
    if (stock < min) return 'var(--orange)';
    return 'var(--green)';
  }
}
