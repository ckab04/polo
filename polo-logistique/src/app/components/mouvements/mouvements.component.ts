import { Component, inject, signal, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InventaireService } from '../../services/inventaire.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { Produit } from '../../models';

type HistFilter = 'all' | 'entree' | 'sortie';

@Component({
  selector: 'app-mouvements',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './mouvements.component.html',
  styleUrls: ['./mouvements.component.scss'],
})
export class MouvementsComponent implements OnDestroy {
  inv = inject(InventaireService);
  toast = inject(ToastService);
  auth = inject(AuthService);

  form = {
    produitId: '',
    type: 'sortie' as 'entree' | 'sortie',
    quantite: 1,
    note: '',
  };

  histFilter = signal<HistFilter>('all');
  confirmClear = signal(false);

  private clearTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnDestroy(): void {
    if (this.clearTimer) clearTimeout(this.clearTimer);
  }

  get selectedProduit(): Produit | null {
    if (!this.form.produitId) return null;
    return this.inv.produits().find(p => p.id === parseInt(this.form.produitId)) ?? null;
  }

  get previewStock(): number | null {
    const p = this.selectedProduit;
    if (!p) return null;
    const qte = parseFloat(String(this.form.quantite)) || 0;
    if (this.form.type === 'entree') return parseFloat((p.stock + qte).toFixed(1));
    return parseFloat(Math.max(0, p.stock - qte).toFixed(1));
  }

  get filteredMouvements() {
    const f = this.histFilter();
    const all = this.inv.mouvements();
    if (f === 'all') return all;
    return all.filter(m => m.type === f);
  }

  get nbEntrees(): number { return this.inv.mouvements().filter(m => m.type === 'entree').length; }
  get nbSorties(): number { return this.inv.mouvements().filter(m => m.type === 'sortie').length; }

  adjustQty(delta: number): void {
    const next = Math.max(0.5, parseFloat(String(this.form.quantite)) + delta);
    this.form.quantite = parseFloat(next.toFixed(1));
  }

  setQty(val: number): void {
    this.form.quantite = val;
  }

  stockColor(stock: number, min: number): string {
    if (stock === 0) return 'var(--red)';
    if (stock < min) return 'var(--orange)';
    return 'var(--green)';
  }

  enregistrer(): void {
    if (!this.form.produitId || !this.form.quantite) {
      this.toast.show('Remplissez tous les champs', 'err');
      return;
    }
    const qte = parseFloat(String(this.form.quantite));
    if (qte <= 0) {
      this.toast.show('Quantité invalide', 'err');
      return;
    }
    const type = this.form.type;
    const nom = this.inv.enregistrerMouvement(
      parseInt(this.form.produitId),
      type,
      qte,
      this.form.note
    );
    if (nom === null) return;
    this.form = { produitId: '', type: 'sortie', quantite: 1, note: '' };
    this.toast.show(`${type === 'entree' ? '📥 Entrée' : '📤 Sortie'} enregistrée — ${nom}`);
  }

  requestClear(): void {
    if (this.clearTimer) clearTimeout(this.clearTimer);
    this.confirmClear.set(true);
    this.clearTimer = setTimeout(() => this.confirmClear.set(false), 4000);
  }

  cancelClear(): void {
    if (this.clearTimer) clearTimeout(this.clearTimer);
    this.confirmClear.set(false);
  }

  confirmerEffacement(): void {
    if (this.clearTimer) clearTimeout(this.clearTimer);
    this.confirmClear.set(false);
    this.inv.effacerHistorique();
  }
}
