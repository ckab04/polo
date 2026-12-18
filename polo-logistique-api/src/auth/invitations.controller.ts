import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiGoneResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from './jwt.guard';
import { AdminGuard } from './admin.guard';
import { InvitationsService } from './invitations.service';
import { Invitation } from './invitation.entity';
import {
  AcceptInvitationDto,
  CreateInvitationDto,
  CreateInvitationResponseDto,
  InvitationInfoDto,
} from './dto/invitation.dto';
import { LoginResponseDto } from './dto/login.dto';

@ApiTags('invitations')
@Controller('auth/invitations')
export class InvitationsController {
  constructor(private readonly svc: InvitationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créer un lien d’invitation valable 7 jours (admin uniquement)' })
  @ApiCreatedResponse({ type: CreateInvitationResponseDto })
  create(@Body() body: CreateInvitationDto, @Request() req: { user: { username: string } }) {
    return this.svc.create(body.email, body.isAdmin ?? false, req.user.username);
  }

  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister les invitations en attente (admin uniquement)' })
  @ApiOkResponse({ type: [Invitation] })
  list() {
    return this.svc.listPending();
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Annuler une invitation (admin uniquement)' })
  @ApiNoContentResponse()
  revoke(@Param('id', ParseIntPipe) id: number) {
    return this.svc.revoke(id);
  }

  @Get('token/:token')
  @ApiOperation({ summary: 'Vérifier un lien d’invitation (public)' })
  @ApiOkResponse({ type: InvitationInfoDto })
  @ApiNotFoundResponse({ description: 'Invitation invalide ou déjà utilisée' })
  @ApiGoneResponse({ description: 'Invitation expirée' })
  info(@Param('token') token: string) {
    return this.svc.getByToken(token);
  }

  @Post('token/:token/accept')
  @ApiOperation({ summary: 'Accepter une invitation : crée le compte (identifiant = email) et connecte' })
  @ApiCreatedResponse({ type: LoginResponseDto })
  accept(@Param('token') token: string, @Body() body: AcceptInvitationDto) {
    return this.svc.accept(token, body.password);
  }
}
