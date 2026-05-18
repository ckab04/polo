import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mouvement } from './mouvement.entity';
import { Produit } from '../produits/produit.entity';
import { MouvementsService } from './mouvements.service';
import { MouvementsController } from './mouvements.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Mouvement, Produit])],
  providers: [MouvementsService],
  controllers: [MouvementsController],
})
export class MouvementsModule {}
