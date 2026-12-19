import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ProduitsService } from './produits.service';
import { MouvementsService } from '../mouvements/mouvements.service';
import { CreateProduitDto, UpdateStockDto } from './dto/create-produit.dto';
import { Produit } from './produit.entity';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from '../auth/admin.guard';

@ApiTags('produits')
@Controller('produits')
export class ProduitsController {
  constructor(
    private readonly svc: ProduitsService,
    private readonly mouvements: MouvementsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lister tous les produits (triés par catégorie puis nom)' })
  @ApiOkResponse({ type: [Produit] })
  findAll() {
    return this.svc.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créer un produit (stock initial = 0)' })
  @ApiCreatedResponse({ type: Produit })
  create(@Body() body: CreateProduitDto) {
    return this.svc.create(body);
  }

  @Patch(':id/stock')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ajuster le stock d’un produit (delta positif ou négatif) — enregistre aussi un mouvement' })
  @ApiOkResponse({ type: Produit })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateStockDto,
    @Request() req: { user: { username: string } },
  ) {
    return this.mouvements.ajusterStock(id, body.delta, req.user.username);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Supprimer un produit (admin uniquement)' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.svc.remove(id);
  }

  @Post('reset')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remettre tous les stocks à zéro (admin uniquement)' })
  @ApiNoContentResponse()
  resetStocks() {
    return this.svc.resetStocks();
  }
}
