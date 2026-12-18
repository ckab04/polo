import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

/** Single-use invitation to create an account. Only a hash of the token is stored. */
@Entity()
export class Invitation {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'marie@example.com' })
  @Column()
  email: string;

  @ApiProperty({ example: false })
  @Column({ default: false })
  isAdmin: boolean;

  @Column({ unique: true })
  tokenHash: string;

  @ApiProperty({ example: '2026-12-25T18:00:00.000Z' })
  @Column({ type: 'datetime' })
  expiresAt: Date;

  @ApiProperty({ example: 'admin' })
  @Column()
  createdBy: string;

  @ApiProperty({ example: '2026-12-18T18:00:00.000Z' })
  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
