import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { ProduitsService } from './produits.service';
import { CreateProduitDto, UpdateStockDto } from './dto/create-produit.dto';
import { Produit } from './produit.entity';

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
  @ApiOperation({ summary: 'Créer un produit (stock initial = 0)' })
  @ApiCreatedResponse({ type: Produit })
  create(@Body() body: CreateProduitDto) {
    return this.svc.create(body);
  }

  @Patch(':id/stock')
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
  @ApiOperation({ summary: 'Supprimer un produit' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.svc.remove(id);
  }

  @Post('reset')
  @ApiOperation({ summary: 'Remettre tous les stocks à zéro' })
  @ApiNoContentResponse()
  resetStocks() {
    return this.svc.resetStocks();
  }
}
