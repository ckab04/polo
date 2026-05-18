import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiProperty({ example: 'nouveauMotDePasse' })
  newPassword: string;
}

export class ChangeOwnPasswordDto {
  @ApiProperty({ example: 'ancienMotDePasse' })
  currentPassword: string;

  @ApiProperty({ example: 'nouveauMotDePasse' })
  newPassword: string;
}
