import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Mouvement } from './mouvement.entity';
import { Produit } from '../produits/produit.entity';
import { MouvementsService } from './mouvements.service';
import { MouvementsController } from './mouvements.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Mouvement, Produit]), AuthModule],
  providers: [MouvementsService],
  controllers: [MouvementsController],
  exports: [MouvementsService],
})
export class MouvementsModule {}
