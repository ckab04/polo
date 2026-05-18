import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Produit } from '../produits/produit.entity';

@Entity()
export class Mouvement {
  @ApiProperty({ example: 42 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Produit, { nullable: true, onDelete: 'SET NULL' })
  produit: Produit | null;

  @ApiProperty({ example: 1, nullable: true })
  @Column({ nullable: true })
  produitId: number | null;

  @ApiProperty({ example: 'Riz basmati', description: 'Snapshot du nom — survit à la suppression du produit' })
  @Column()
  produitNom: string;

  @ApiProperty({ example: 'entree', enum: ['entree', 'sortie'] })
  @Column()
  type: string;

  @ApiProperty({ example: 2.5 })
  @Column('real')
  quantite: number;

  @ApiProperty({ example: 'Don de la paroisse', default: '' })
  @Column({ default: '' })
  note: string;

  @ApiProperty({ example: '08/05/2026 14:32:10', description: 'Date au format français' })
  @Column()
  date: string;
}
