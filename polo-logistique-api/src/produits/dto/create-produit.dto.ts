import { ApiProperty } from '@nestjs/swagger';

export class CreateProduitDto {
  @ApiProperty({ example: 'Riz basmati' })
  nom: string;

  @ApiProperty({ example: 'Épicerie' })
  categorie: string;

  @ApiProperty({ example: 'kg' })
  unite: string;

  @ApiProperty({ example: 5, description: 'Seuil minimum avant alerte' })
  min: number;
}

export class UpdateStockDto {
  @ApiProperty({ example: 2.5, description: 'Variation à appliquer (positive ou négative)' })
  delta: number;
}
