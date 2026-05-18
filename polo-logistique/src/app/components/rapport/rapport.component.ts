import { Component, inject, signal } from '@angular/core';
import { InventaireService } from '../../services/inventaire.service';
import { Produit } from '../../models';

@Component({
  selector: 'app-rapport',
  standalone: true,
  templateUrl: './rapport.component.html',
  styleUrls: ['./rapport.component.scss'],
})
export class RapportComponent {
  inv = inject(InventaireService);

  readonly team = ['Rockya', 'Priscillia', 'Dan'];
  collapsedCatsFull = signal<Set<string>>(new Set());

  get dateComplete(): string {
    return new Date().toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  get dateGeneree(): string {
    return new Date().toLocaleString('fr-FR');
  }

  get pctOk(): number {
    const total = this.inv.produits().length;
    if (!total) return 100;
    const ok = this.inv.produits().filter(p => p.stock >= p.min).length;
    return Math.round((ok / total) * 100);
  }

  get nbOk(): number {
    return this.inv.produits().filter(p => p.stock >= p.min).length;
  }

  get ruptures(): Produit[] {
    return this.inv.alertes().filter(p => p.stock === 0);
  }

  get faibles(): Produit[] {
    return this.inv.alertes().filter(p => p.stock > 0);
  }

  produitsPourCat(cat: string): Produit[] {
    return this.inv.produits().filter(p => p.categorie === cat);
  }

  pct(stock: number, min: number): number {
    return min > 0 ? Math.min(100, (stock / min) * 100) : 100;
  }

  stockColor(stock: number, min: number): string {
    if (stock === 0) return '#DC3545';
    if (stock < min) return '#FD7E14';
    return '#198754';
  }

  stockLabel(stock: number, min: number): string {
    if (stock === 0) return 'RUPTURE';
    if (stock < min) return 'FAIBLE';
    return 'OK';
  }

  initiales(nom: string): string {
    return nom.slice(0, 2).toUpperCase();
  }

  avatarColor(i: number): string {
    return ['#2D3E8F', '#C9A84C', '#198754'][i % 3];
  }

  get nbEntrees(): number {
    return this.inv.mouvements()
      .filter(m => m.type === 'entree')
      .reduce((sum, m) => sum + m.quantite, 0);
  }

  get nbSorties(): number {
    return this.inv.mouvements()
      .filter(m => m.type === 'sortie')
      .reduce((sum, m) => sum + m.quantite, 0);
  }

  get arcCircumference(): number {
    return 2 * Math.PI * 32;
  }

  get arcOffset(): number {
    return this.arcCircumference * (1 - this.pctOk / 100);
  }

  toggleCatFull(cat: string): void {
    const s = new Set(this.collapsedCatsFull());
    if (s.has(cat)) s.delete(cat); else s.add(cat);
    this.collapsedCatsFull.set(s);
  }

  isCatFullCollapsed(cat: string): boolean {
    return this.collapsedCatsFull().has(cat);
  }

  print(): void {
    window.print();
  }
}
