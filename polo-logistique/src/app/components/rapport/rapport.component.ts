import { Component, computed, inject, signal } from '@angular/core';
import { InventaireService } from '../../services/inventaire.service';
import { Mouvement, Produit } from '../../models';

type Periode = 'semaine' | 'mois' | 'mois-precedent' | 'tout' | 'perso';

export interface LigneProduit {
  nom: string;
  unite: string;
  entrees: number;
  sorties: number;
  solde: number;
  stock: number | null; // null = produit supprimé depuis
}

/** Stored movement dates look like "dd/mm/yyyy hh:mm:ss". */
function parseDate(s: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\D+(\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s ?? '');
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0)) : null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const fmtJour = (d: Date) => d.toLocaleDateString('fr-FR');
const toInput = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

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

  // ── Période du rapport des mouvements ──────────────────────
  readonly periodes: { value: Periode; label: string }[] = [
    { value: 'semaine',        label: 'Cette semaine' },
    { value: 'mois',           label: 'Ce mois-ci' },
    { value: 'mois-precedent', label: 'Le mois dernier' },
    { value: 'tout',           label: 'Depuis le début' },
    { value: 'perso',          label: 'Dates personnalisées' },
  ];
  periode = signal<Periode>('mois');
  du = signal(toInput(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  au = signal(toInput(new Date()));

  /** [début, fin[ of the selected period; null = no limit. */
  private plage = computed<{ debut: Date | null; fin: Date | null }>(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    switch (this.periode()) {
      case 'semaine': {
        const lundi = new Date(today);
        lundi.setDate(today.getDate() - ((today.getDay() + 6) % 7));
        return { debut: lundi, fin: null };
      }
      case 'mois':
        return { debut: new Date(now.getFullYear(), now.getMonth(), 1), fin: null };
      case 'mois-precedent':
        return {
          debut: new Date(now.getFullYear(), now.getMonth() - 1, 1),
          fin:   new Date(now.getFullYear(), now.getMonth(), 1),
        };
      case 'perso': {
        const debut = this.du() ? new Date(this.du() + 'T00:00:00') : null;
        const fin = this.au() ? new Date(this.au() + 'T00:00:00') : null;
        fin?.setDate(fin.getDate() + 1); // include the whole "au" day
        return { debut, fin };
      }
      default:
        return { debut: null, fin: null };
    }
  });

  libellePeriode = computed(() => {
    const { debut, fin } = this.plage();
    if (!debut && !fin) return 'Depuis le début';
    const finIncl = fin ? new Date(fin.getTime() - 1) : new Date();
    if (!debut) return `Jusqu'au ${fmtJour(finIncl)}`;
    return `Du ${fmtJour(debut)} au ${fmtJour(finIncl)}`;
  });

  mouvementsPeriode = computed<Mouvement[]>(() => {
    const { debut, fin } = this.plage();
    return this.inv.mouvements().filter(m => {
      const d = parseDate(m.date);
      if (!d) return !debut && !fin;
      return (!debut || d >= debut) && (!fin || d < fin);
    });
  });

  /** Entrées / sorties per product for the period, grouped by category. */
  mouvementsParCategorie = computed(() => {
    const produits = new Map(this.inv.produits().map(p => [p.id, p]));
    const lignes = new Map<string, LigneProduit & { cat: string }>();

    for (const m of this.mouvementsPeriode()) {
      const p = m.produitId != null ? produits.get(m.produitId) : undefined;
      const key = p ? `p${p.id}` : `n${m.produitNom}`;
      let l = lignes.get(key);
      if (!l) {
        l = {
          cat: p?.categorie ?? '🗑️ Produits supprimés',
          nom: p?.nom ?? m.produitNom,
          unite: p?.unite ?? '',
          entrees: 0, sorties: 0, solde: 0,
          stock: p ? p.stock : null,
        };
        lignes.set(key, l);
      }
      if (m.type === 'entree') l.entrees = round1(l.entrees + m.quantite);
      else l.sorties = round1(l.sorties + m.quantite);
      l.solde = round1(l.entrees - l.sorties);
    }

    const ordre = [...this.inv.categories(), '🗑️ Produits supprimés'];
    const groupes = new Map<string, LigneProduit[]>();
    for (const l of [...lignes.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))) {
      if (!groupes.has(l.cat)) groupes.set(l.cat, []);
      groupes.get(l.cat)!.push(l);
    }
    return [...groupes.entries()]
      .sort(([a], [b]) => (ordre.indexOf(a) + 1 || 999) - (ordre.indexOf(b) + 1 || 999))
      .map(([cat, items]) => ({ cat, items }));
  });

  uniteDe(m: Mouvement): string {
    return this.inv.produits().find(p => p.id === m.produitId)?.unite ?? '';
  }

  setPeriode(value: string): void {
    this.periode.set(value as Periode);
  }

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
    return this.mouvementsPeriode()
      .filter(m => m.type === 'entree')
      .reduce((sum, m) => round1(sum + m.quantite), 0);
  }

  get nbSorties(): number {
    return this.mouvementsPeriode()
      .filter(m => m.type === 'sortie')
      .reduce((sum, m) => round1(sum + m.quantite), 0);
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
