import { Component, inject, signal, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventaireService } from '../../services/inventaire.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { CATEGORIES } from '../../models';

@Component({
  selector: 'app-inventaire',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './inventaire.component.html',
  styleUrls: ['./inventaire.component.scss'],
})
export class InventaireComponent implements OnDestroy {
  inv = inject(InventaireService);
  toast = inject(ToastService);
  auth = inject(AuthService);

  categories = CATEGORIES;
  searchTerm = signal('');
  addMode = signal(false);
  confirmDeleteId = signal<number | null>(null);
  confirmReset = signal(false);
  collapsedCats = signal<Set<string>>(new Set());

  private deleteTimer: ReturnType<typeof setTimeout> | null = null;
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  newP = { nom: '', categorie: '💧 Boissons', unite: '', min: 1 };

  ngOnDestroy(): void {
    if (this.deleteTimer) clearTimeout(this.deleteTimer);
    if (this.resetTimer) clearTimeout(this.resetTimer);
  }

  get produitsFiltres() {
    const term = this.searchTerm().toLowerCase();
    return this.inv.produits().filter(p => p.nom.toLowerCase().includes(term));
  }

  get hasResults(): boolean {
    return this.categories.some(cat => this.itemsForCat(cat).length > 0);
  }

  itemsForCat(cat: string) {
    return this.produitsFiltres.filter(p => p.categorie === cat);
  }

  catAlertCount(cat: string): number {
    return this.inv.produits().filter(p => p.categorie === cat && p.stock < p.min).length;
  }

  catProductCount(cat: string): number {
    return this.inv.produits().filter(p => p.categorie === cat).length;
  }

  stockStatus(stock: number, min: number): 'rupture' | 'faible' | 'ok' {
    if (stock === 0) return 'rupture';
    if (stock < min) return 'faible';
    return 'ok';
  }

  stockColor(stock: number, min: number): string {
    if (stock === 0) return 'var(--red)';
    if (stock < min) return 'var(--orange)';
    return 'var(--green)';
  }

  pct(stock: number, min: number): number {
    return min > 0 ? Math.min(100, (stock / min) * 100) : 100;
  }

  // Bar scale = 2×min so the threshold tick always sits at 50%
  barPct(stock: number, min: number): number {
    return min > 0 ? Math.min(100, (stock / (min * 2)) * 100) : 100;
  }

  toggleCat(cat: string): void {
    const s = new Set(this.collapsedCats());
    if (s.has(cat)) s.delete(cat); else s.add(cat);
    this.collapsedCats.set(s);
  }

  isCatCollapsed(cat: string): boolean {
    if (this.searchTerm()) return false;
    return this.collapsedCats().has(cat);
  }

  updateStock(id: number, delta: number): void {
    this.inv.updateStock(id, delta);
  }

  ajouter(): void {
    if (!this.newP.nom || !this.newP.unite) {
      this.toast.show('Remplissez tous les champs', 'err');
      return;
    }
    if (!this.inv.ajouterProduit(this.newP.nom, this.newP.categorie, this.newP.unite, +this.newP.min)) return;
    this.newP = { nom: '', categorie: '💧 Boissons', unite: '', min: 1 };
    this.addMode.set(false);
    this.toast.show('✅ Produit ajouté');
  }

  requestDelete(id: number): void {
    if (this.deleteTimer) clearTimeout(this.deleteTimer);
    this.confirmDeleteId.set(id);
    this.deleteTimer = setTimeout(() => this.confirmDeleteId.set(null), 4000);
  }

  cancelDelete(): void {
    if (this.deleteTimer) clearTimeout(this.deleteTimer);
    this.confirmDeleteId.set(null);
  }

  confirmerSuppression(): void {
    const id = this.confirmDeleteId();
    if (id === null) return;
    if (this.deleteTimer) clearTimeout(this.deleteTimer);
    this.confirmDeleteId.set(null);
    if (!this.inv.supprimerProduit(id)) return;
    this.toast.show('Produit supprimé', 'err');
  }

  requestReset(): void {
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.confirmReset.set(true);
    this.resetTimer = setTimeout(() => this.confirmReset.set(false), 4000);
  }

  cancelReset(): void {
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.confirmReset.set(false);
  }

  confirmerReset(): void {
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.confirmReset.set(false);
    if (!this.inv.resetStocks()) return;
    this.toast.show('Stocks réinitialisés');
  }
}
