import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Mouvement } from '../mouvements/mouvement.entity';

@Entity()
export class Produit {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Riz basmati' })
  @Column()
  nom: string;

  @ApiProperty({ example: 'Épicerie' })
  @Column()
  categorie: string;

  @ApiProperty({ example: 'kg' })
  @Column()
  unite: string;

  @ApiProperty({ example: 5, description: 'Seuil minimum avant alerte' })
  @Column('real', { default: 1 })
  min: number;

  @ApiProperty({ example: 12.5 })
  @Column('real', { default: 0 })
  stock: number;

  @OneToMany(() => Mouvement, m => m.produit)
  mouvements: Mouvement[];
}
