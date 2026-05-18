import { ApiProperty } from '@nestjs/swagger';

export class CreateMouvementDto {
  @ApiProperty({ example: 1 })
  produitId: number;

  @ApiProperty({ example: 'entree', enum: ['entree', 'sortie'] })
  type: 'entree' | 'sortie';

  @ApiProperty({ example: 2.5 })
  quantite: number;

  @ApiProperty({ example: 'Don de la paroisse', default: '' })
  note: string;
}
