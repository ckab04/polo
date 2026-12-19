import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Mouvement } from './mouvement.entity';
import { Produit } from '../produits/produit.entity';

/** Note used for movements created by the +/− buttons of the inventory page. */
export const NOTE_AJUSTEMENT = 'Ajustement inventaire';
/** Consecutive +/− clicks by the same person within this delay are merged into one movement. */
const FUSION_AJUSTEMENT_MS = 5 * 60 * 1000;

/** "dd/mm/yyyy hh:mm:ss" in Paris time (the server itself runs in UTC under Docker). */
export function formatDate(d = new Date()): string {
  return d.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
}

/** Parse a stored "dd/mm/yyyy hh:mm:ss" date (local time). */
function parseDate(s: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})\D+(\d{2}):(\d{2})(?::(\d{2}))?/.exec(s ?? '');
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] ?? 0)) : null;
}

@Injectable()
export class MouvementsService {
  constructor(
    @InjectRepository(Mouvement)
    private readonly repo: Repository<Mouvement>,
    @InjectRepository(Produit)
    private readonly produitRepo: Repository<Produit>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(type?: string): Promise<Mouvement[]> {
    const qb = this.repo.createQueryBuilder('m').orderBy('m.id', 'DESC');
    if (type) qb.where('m.type = :type', { type });
    return qb.getMany();
  }

  async create(
    body: {
      produitId: number;
      type: 'entree' | 'sortie';
      quantite: number;
      note: string;
    },
    auteur = '',
  ): Promise<Mouvement> {
    const produit = await this.produitRepo.findOneBy({ id: body.produitId });
    if (!produit) throw new NotFoundException(`Produit #${body.produitId} introuvable`);

    return this.dataSource.transaction(async manager => {
      // Update stock atomically
      const newStock =
        body.type === 'entree'
          ? produit.stock + body.quantite
          : Math.max(0, produit.stock - body.quantite);
      await manager.update(Produit, body.produitId, {
        stock: parseFloat(newStock.toFixed(1)),
      });

      // Record movement
      const m = manager.create(Mouvement, {
        produitId: body.produitId,
        produit,
        produitNom: produit.nom,
        type: body.type,
        quantite: body.quantite,
        note: body.note ?? '',
        auteur,
        date: formatDate(),
      });
      return manager.save(Mouvement, m);
    });
  }

  /**
   * +/− buttons of the inventory page: change the stock AND record the movement,
   * so reports always match the real stock. Rapid clicks are merged into one movement.
   */
  async ajusterStock(produitId: number, delta: number, auteur = ''): Promise<Produit> {
    return this.dataSource.transaction(async manager => {
      const produit = await manager.findOneBy(Produit, { id: produitId });
      if (!produit) throw new NotFoundException(`Produit #${produitId} introuvable`);

      const ancien = produit.stock;
      produit.stock = Math.max(0, parseFloat((ancien + delta).toFixed(1)));
      const variation = parseFloat((produit.stock - ancien).toFixed(1)); // 0 if already at 0
      await manager.save(Produit, produit);
      if (variation === 0) return produit;

      const type = variation > 0 ? 'entree' : 'sortie';
      const quantite = Math.abs(variation);
      const maintenant = formatDate();

      const dernier = await manager.findOne(Mouvement, {
        where: { produitId },
        order: { id: 'DESC' },
      });
      const dateDernier = dernier ? parseDate(dernier.date) : null;
      const recent =
        dateDernier && parseDate(maintenant)!.getTime() - dateDernier.getTime() <= FUSION_AJUSTEMENT_MS;

      if (dernier && recent && dernier.type === type && dernier.auteur === auteur && dernier.note === NOTE_AJUSTEMENT) {
        dernier.quantite = parseFloat((dernier.quantite + quantite).toFixed(1));
        dernier.date = maintenant;
        await manager.save(Mouvement, dernier);
      } else {
        await manager.save(Mouvement, manager.create(Mouvement, {
          produitId,
          produitNom: produit.nom,
          type,
          quantite,
          note: NOTE_AJUSTEMENT,
          auteur,
          date: maintenant,
        }));
      }
      return produit;
    });
  }

  async clearAll(): Promise<void> {
    await this.repo.createQueryBuilder().delete().execute();
  }
}
