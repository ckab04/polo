import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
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
import { CreateProduitDto, UpdateStockDto } from './dto/create-produit.dto';
import { Produit } from './produit.entity';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from '../auth/admin.guard';

@ApiTags('produits')
@Controller('produits')
export class ProduitsController {
  constructor(private readonly svc: ProduitsService) {}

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
  @ApiOperation({ summary: 'Ajuster le stock d’un produit (delta positif ou négatif)' })
  @ApiOkResponse({ type: Produit })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateStockDto,
  ) {
    return this.svc.updateStock(id, body.delta);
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
