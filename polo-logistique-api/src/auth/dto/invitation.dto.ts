import { ApiProperty } from '@nestjs/swagger';

export class CreateInvitationDto {
  @ApiProperty({ example: 'marie@example.com' })
  email: string;

  @ApiProperty({ required: false, default: false, example: false })
  isAdmin?: boolean;
}

export class CreateInvitationResponseDto {
  @ApiProperty({ description: 'Jeton à mettre dans le lien (affiché une seule fois)' })
  token: string;

  @ApiProperty({ example: 'marie@example.com' })
  email: string;

  @ApiProperty()
  expiresAt: Date;
}

export class InvitationInfoDto {
  @ApiProperty({ example: 'marie@example.com' })
  email: string;

  @ApiProperty()
  expiresAt: Date;
}

export class AcceptInvitationDto {
  @ApiProperty({ example: 'motdepasse123', minLength: 8 })
  password: string;
}
