import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { Produit, Mouvement } from '../models';

@Injectable({ providedIn: 'root' })
export class InventaireService {
  private http   = inject(HttpClient);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private toast  = inject(ToastService);
  private api = '/api';

  // Same public signal interface — no component changes needed
  produits   = signal<Produit[]>([]);
  mouvements = signal<Mouvement[]>([]);

  alertes    = computed(() => this.produits().filter(p => p.stock < p.min));
  categories = computed(() => [...new Set(this.produits().map(p => p.categorie))]);

  constructor() {
    this.reload();
  }

  private reload(): void {
    this.http.get<Produit[]>(`${this.api}/produits`)
      .subscribe(d => this.produits.set(d));
    this.reloadMouvements();
  }

  private reloadMouvements(): void {
    this.http.get<Mouvement[]>(`${this.api}/mouvements`)
      .subscribe(d => this.mouvements.set(d));
  }

  /** Viewing is public; changes need a login. Sends anonymous users to the login page. */
  private requireLogin(): boolean {
    if (this.auth.isLoggedIn()) return true;
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
    return false;
  }

  private requireAdmin(): boolean {
    if (!this.requireLogin()) return false;
    if (this.auth.isAdmin()) return true;
    this.toast.show('Action réservée aux administrateurs', 'err');
    return false;
  }

  updateStock(id: number, delta: number): boolean {
    if (!this.requireLogin()) return false;
    // Optimistic update — revert to server state on error
    this.produits.update(ps =>
      ps.map(p => p.id === id
        ? { ...p, stock: Math.max(0, parseFloat((p.stock + delta).toFixed(1))) }
        : p)
    );
    // The server also records the change as a movement (entrée/sortie).
    this.http.patch(`${this.api}/produits/${id}/stock`, { delta })
      .subscribe({ next: () => this.reloadMouvements(), error: () => this.reload() });
    return true;
  }

  enregistrerMouvement(
    produitId: number,
    type: 'entree' | 'sortie',
    quantite: number,
    note: string,
  ): string | null {
    if (!this.requireLogin()) return null;
    const nom = this.produits().find(p => p.id === produitId)?.nom ?? '';
    this.http.post<Mouvement>(`${this.api}/mouvements`, { produitId, type, quantite, note })
      .subscribe(() => this.reload());
    return nom;
  }

  ajouterProduit(nom: string, categorie: string, unite: string, min: number): boolean {
    if (!this.requireLogin()) return false;
    this.http.post<Produit>(`${this.api}/produits`, { nom, categorie, unite, min })
      .subscribe(p => this.produits.update(ps => [...ps, p]));
    return true;
  }

  supprimerProduit(id: number): boolean {
    if (!this.requireAdmin()) return false;
    this.produits.update(ps => ps.filter(p => p.id !== id)); // optimistic
    this.http.delete(`${this.api}/produits/${id}`)
      .subscribe({ error: () => this.reload() });
    return true;
  }

  resetStocks(): boolean {
    if (!this.requireAdmin()) return false;
    this.produits.update(ps => ps.map(p => ({ ...p, stock: 0 }))); // optimistic
    this.http.post(`${this.api}/produits/reset`, {})
      .subscribe({ error: () => this.reload() });
    return true;
  }

  effacerHistorique(): boolean {
    if (!this.requireAdmin()) return false;
    this.mouvements.set([]);
    this.http.delete(`${this.api}/mouvements`)
      .subscribe({ error: () => this.reload() });
    return true;
  }
}
