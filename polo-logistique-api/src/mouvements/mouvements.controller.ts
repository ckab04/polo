import { Controller, Get, Post, Delete, Body, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { MouvementsService } from './mouvements.service';
import { CreateMouvementDto } from './dto/create-mouvement.dto';
import { Mouvement } from './mouvement.entity';

@ApiTags('mouvements')
@Controller('mouvements')
export class MouvementsController {
  constructor(private readonly svc: MouvementsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les mouvements de stock (plus récents d’abord)' })
  @ApiQuery({ name: 'type', required: false, enum: ['entree', 'sortie'] })
  @ApiOkResponse({ type: [Mouvement] })
  findAll(@Query('type') type?: string) {
    return this.svc.findAll(type);
  }

  @Post()
  @ApiOperation({ summary: 'Enregistrer un mouvement (met à jour le stock du produit)' })
  @ApiCreatedResponse({ type: Mouvement })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  create(@Body() body: CreateMouvementDto) {
    return this.svc.create(body);
  }

  @Delete()
  @ApiOperation({ summary: 'Supprimer tous les mouvements (les stocks ne sont pas modifiés)' })
  @ApiNoContentResponse()
  clearAll() {
    return this.svc.clearAll();
  }
}
