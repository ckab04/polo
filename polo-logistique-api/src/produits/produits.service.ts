import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produit } from './produit.entity';

@Injectable()
export class ProduitsService {
  constructor(
    @InjectRepository(Produit)
    private readonly repo: Repository<Produit>,
  ) {}

  findAll(): Promise<Produit[]> {
    return this.repo.find({ order: { categorie: 'ASC', nom: 'ASC' } });
  }

  async create(body: { nom: string; categorie: string; unite: string; min: number }): Promise<Produit> {
    const p = this.repo.create({ ...body, stock: 0 });
    return this.repo.save(p);
  }

  async updateStock(id: number, delta: number): Promise<Produit> {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException(`Produit #${id} introuvable`);
    p.stock = Math.max(0, parseFloat((p.stock + delta).toFixed(1)));
    return this.repo.save(p);
  }

  async remove(id: number): Promise<void> {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException(`Produit #${id} introuvable`);
    await this.repo.remove(p);
  }

  async resetStocks(): Promise<void> {
    await this.repo.createQueryBuilder()
      .update(Produit)
      .set({ stock: 0 })
      .execute();
  }
}
