export interface Mouvement {
  id: number;
  produitId: number;
  produitNom: string;
  type: 'entree' | 'sortie';
  quantite: number;
  note: string;
  auteur?: string;
  date: string;
}
