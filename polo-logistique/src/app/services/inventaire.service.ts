import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Produit, Mouvement } from '../models';

@Injectable({ providedIn: 'root' })
export class InventaireService {
  private http = inject(HttpClient);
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
    this.http.get<Mouvement[]>(`${this.api}/mouvements`)
      .subscribe(d => this.mouvements.set(d));
  }

  updateStock(id: number, delta: number): void {
    // Optimistic update — revert to server state on error
    this.produits.update(ps =>
      ps.map(p => p.id === id
        ? { ...p, stock: Math.max(0, parseFloat((p.stock + delta).toFixed(1))) }
        : p)
    );
    this.http.patch(`${this.api}/produits/${id}/stock`, { delta })
      .subscribe({ error: () => this.reload() });
  }

  enregistrerMouvement(
    produitId: number,
    type: 'entree' | 'sortie',
    quantite: number,
    note: string,
  ): string {
    const nom = this.produits().find(p => p.id === produitId)?.nom ?? '';
    this.http.post<Mouvement>(`${this.api}/mouvements`, { produitId, type, quantite, note })
      .subscribe(() => this.reload());
    return nom;
  }

  ajouterProduit(nom: string, categorie: string, unite: string, min: number): void {
    this.http.post<Produit>(`${this.api}/produits`, { nom, categorie, unite, min })
      .subscribe(p => this.produits.update(ps => [...ps, p]));
  }

  supprimerProduit(id: number): void {
    this.produits.update(ps => ps.filter(p => p.id !== id)); // optimistic
    this.http.delete(`${this.api}/produits/${id}`)
      .subscribe({ error: () => this.reload() });
  }

  resetStocks(): void {
    this.produits.update(ps => ps.map(p => ({ ...p, stock: 0 }))); // optimistic
    this.http.post(`${this.api}/produits/reset`, {})
      .subscribe({ error: () => this.reload() });
  }

  effacerHistorique(): void {
    this.mouvements.set([]);
    this.http.delete(`${this.api}/mouvements`)
      .subscribe({ error: () => this.reload() });
  }
}
