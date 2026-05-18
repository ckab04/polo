import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class User {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'admin' })
  @Column({ unique: true })
  username: string;

  @Column()
  passwordHash: string;

  @ApiProperty({ example: true })
  @Column({ default: false })
  isAdmin: boolean;

  @ApiProperty({ example: '2026-05-08T14:32:10.000Z' })
  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
