import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { MouvementsModule } from '../mouvements/mouvements.module';
import { Produit } from './produit.entity';
import { ProduitsService } from './produits.service';
import { ProduitsController } from './produits.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Produit]), AuthModule, MouvementsModule],
  providers: [ProduitsService],
  controllers: [ProduitsController],
  exports: [ProduitsService],
})
export class ProduitsModule {}
