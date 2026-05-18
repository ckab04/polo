export interface Produit {
  id: number;
  nom: string;
  categorie: string;
  unite: string;
  min: number;
  stock: number;
}

export const PRODUITS_DEFAUT: Produit[] = [
  // Boissons
  { id: 1,  nom: 'Volvic',              categorie: '💧 Boissons',    unite: 'bouteilles', min: 6,  stock: 23  },
  { id: 2,  nom: 'Cristalline',         categorie: '💧 Boissons',    unite: 'bouteilles', min: 6,  stock: 9   },
  { id: 3,  nom: 'Badoit',              categorie: '💧 Boissons',    unite: 'bouteilles', min: 1,  stock: 1   },
  { id: 4,  nom: 'Grand Thermos',       categorie: '💧 Boissons',    unite: 'unités',     min: 1,  stock: 1   },
  // Infusions
  { id: 5,  nom: 'Thé Thym',            categorie: '🍵 Infusions',   unite: 'paquets',    min: 1,  stock: 1.5 },
  { id: 6,  nom: 'Miel',                categorie: '🍵 Infusions',   unite: 'boîtes',     min: 1,  stock: 1.5 },
  { id: 7,  nom: 'Shots Gingembre Bio', categorie: '🍵 Infusions',   unite: 'shots',      min: 4,  stock: 2   },
  { id: 8,  nom: 'Shots Yumi',          categorie: '🍵 Infusions',   unite: 'shots',      min: 4,  stock: 4   },
  { id: 9,  nom: 'Salade de fruits',    categorie: '🍵 Infusions',   unite: 'unités',     min: 1,  stock: 0   },
  // Confiseries
  { id: 10, nom: 'Chewing-gum',         categorie: '🍬 Confiseries', unite: 'paquets',    min: 4,  stock: 5   },
  { id: 11, nom: 'Ricola',              categorie: '🍬 Confiseries', unite: 'paquets',    min: 3,  stock: 7   },
  { id: 12, nom: 'Tic Tac',             categorie: '🍬 Confiseries', unite: 'paquets',    min: 2,  stock: 2   },
  { id: 13, nom: 'Amandes',             categorie: '🍬 Confiseries', unite: 'paquets',    min: 1,  stock: 1   },
  { id: 14, nom: 'Pistaches',           categorie: '🍬 Confiseries', unite: 'paquets',    min: 2,  stock: 2   },
  // Matériel
  { id: 15, nom: 'Cuillères',           categorie: '🍴 Matériel',    unite: 'unités',     min: 4,  stock: 4   },
  { id: 16, nom: 'Fourchettes',         categorie: '🍴 Matériel',    unite: 'unités',     min: 4,  stock: 4   },
  { id: 17, nom: 'Couteaux',            categorie: '🍴 Matériel',    unite: 'unités',     min: 4,  stock: 4   },
  { id: 18, nom: 'Petites cuillères',   categorie: '🍴 Matériel',    unite: 'unités',     min: 4,  stock: 4   },
  // Fournitures
  { id: 19, nom: 'Étiquettes',          categorie: '📦 Fournitures', unite: 'paquets',    min: 1,  stock: 1   },
];

export const CATEGORIES = [
  '💧 Boissons',
  '🍵 Infusions',
  '🍬 Confiseries',
  '🍴 Matériel',
  '📦 Fournitures',
];
