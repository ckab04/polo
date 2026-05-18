import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Mouvement } from './mouvement.entity';
import { Produit } from '../produits/produit.entity';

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

  async create(body: {
    produitId: number;
    type: 'entree' | 'sortie';
    quantite: number;
    note: string;
  }): Promise<Mouvement> {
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
        date: new Date().toLocaleString('fr-FR'),
      });
      return manager.save(Mouvement, m);
    });
  }

  async clearAll(): Promise<void> {
    await this.repo.createQueryBuilder().delete().execute();
  }
}
