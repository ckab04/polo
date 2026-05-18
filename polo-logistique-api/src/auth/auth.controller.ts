import {
  Controller,
  Post,
  Get,
  Delete,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiConflictResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt.guard';
import { AdminGuard } from './admin.guard';
import { LoginDto, LoginResponseDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto, ChangeOwnPasswordDto } from './dto/change-password.dto';
import { User } from './user.entity';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Se connecter et obtenir un JWT (valide 8h)' })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  login(@Body() body: LoginDto) {
    return this.authService.login(body.username, body.password);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Post('register')
  @ApiOperation({ summary: 'Créer un utilisateur (admin uniquement)' })
  @ApiCreatedResponse({ type: User })
  @ApiForbiddenResponse({ description: 'Réservé aux administrateurs' })
  @ApiConflictResponse({ description: 'Le nom d’utilisateur existe déjà' })
  register(@Body() body: RegisterDto) {
    return this.authService.register(body.username, body.password, body.isAdmin ?? false);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Get('users')
  @ApiOperation({ summary: 'Lister les utilisateurs (admin uniquement)' })
  @ApiOkResponse({ type: [User] })
  listUsers() {
    return this.authService.listUsers();
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Delete('users/:id')
  @ApiOperation({ summary: 'Supprimer un utilisateur (admin uniquement)' })
  @ApiNoContentResponse()
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.authService.deleteUser(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Patch('users/:id/password')
  @ApiOperation({ summary: 'Réinitialiser le mot de passe d’un utilisateur (admin uniquement)' })
  @ApiNoContentResponse()
  changePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ChangePasswordDto,
  ) {
    return this.authService.changePassword(id, body.newPassword);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch('me/password')
  @ApiOperation({ summary: 'Changer son propre mot de passe' })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Mot de passe actuel incorrect' })
  changeOwnPassword(
    @Request() req: { user: { id: number } },
    @Body() body: ChangeOwnPasswordDto,
  ) {
    return this.authService.changeOwnPassword(req.user.id, body.currentPassword, body.newPassword);
  }
}
