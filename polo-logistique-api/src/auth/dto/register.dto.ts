import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'jdupont' })
  username: string;

  @ApiProperty({ example: 'motdepasse123' })
  password: string;

  @ApiProperty({ required: false, default: false, example: false })
  isAdmin?: boolean;
}
