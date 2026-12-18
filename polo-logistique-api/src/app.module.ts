import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Produit } from './produits/produit.entity';
import { Mouvement } from './mouvements/mouvement.entity';
import { User } from './auth/user.entity';
import { Invitation } from './auth/invitation.entity';
import { ProduitsModule } from './produits/produits.module';
import { MouvementsModule } from './mouvements/mouvements.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env['DB_PATH'] ?? 'polo.sqlite',
      entities: [Produit, Mouvement, User, Invitation],
      synchronize: true,
    }),
    AuthModule,
    ProduitsModule,
    MouvementsModule,
  ],
})
export class AppModule {}
