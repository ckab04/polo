import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Invitation } from './invitation.entity';
import { InvitationsService } from './invitations.service';
import { InvitationsController } from './invitations.controller';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt.guard';
import { AdminGuard } from './admin.guard';
import { getJwtSecret } from './jwt-secret';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: getJwtSecret(),
      signOptions: { expiresIn: '8h' },
    }),
    TypeOrmModule.forFeature([User, Invitation]),
  ],
  providers: [AuthService, InvitationsService, JwtStrategy, JwtAuthGuard, AdminGuard],
  controllers: [AuthController, InvitationsController],
  exports: [JwtAuthGuard, AdminGuard],
})
export class AuthModule {}
