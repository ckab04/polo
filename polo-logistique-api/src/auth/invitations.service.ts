import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import { Invitation } from './invitation.entity';
import { User } from './user.entity';
import { AuthService } from './auth.service';

const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const MIN_PASSWORD_LENGTH = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function normalizeEmail(email: unknown): string {
  const e = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!EMAIL_RE.test(e)) throw new BadRequestException('Adresse email invalide');
  return e;
}

@Injectable()
export class InvitationsService {
  constructor(
    @InjectRepository(Invitation) private readonly invitations: Repository<Invitation>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly auth: AuthService,
  ) {}

  /** Admin: create (or re-create) an invitation. The raw token is returned only once. */
  async create(rawEmail: unknown, isAdmin: boolean, createdBy: string) {
    const email = normalizeEmail(rawEmail);
    if (await this.users.findOneBy({ username: email })) {
      throw new ConflictException(`Un compte existe déjà pour "${email}"`);
    }
    // One pending invitation per email: a new one replaces the old link.
    await this.invitations.delete({ email });

    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);
    await this.invitations.save({ email, isAdmin: !!isAdmin, tokenHash: hashToken(token), expiresAt, createdBy });
    return { token, email, expiresAt };
  }

  /** Admin: pending (non-expired) invitations. */
  async listPending(): Promise<Omit<Invitation, 'tokenHash'>[]> {
    await this.invitations.delete({ expiresAt: LessThan(new Date()) });
    const list = await this.invitations.find({ order: { createdAt: 'DESC' } });
    return list.map(({ tokenHash: _, ...i }) => i);
  }

  async revoke(id: number): Promise<void> {
    await this.invitations.delete(id);
  }

  /** Public: check a link before showing the "choose a password" form. */
  async getByToken(token: string): Promise<{ email: string; expiresAt: Date }> {
    const inv = await this.findValid(token);
    return { email: inv.email, expiresAt: inv.expiresAt };
  }

  /** Public: create the account (username = email) and log the person in. */
  async accept(token: string, password: unknown): Promise<{ access_token: string }> {
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      throw new BadRequestException(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères`);
    }
    const inv = await this.findValid(token);
    if (await this.users.findOneBy({ username: inv.email })) {
      await this.invitations.delete(inv.id);
      throw new ConflictException('Un compte existe déjà pour cette adresse email');
    }
    const user = await this.auth.register(inv.email, password, inv.isAdmin);
    await this.invitations.delete(inv.id); // single use
    return this.auth.issueToken(user);
  }

  private async findValid(token: string): Promise<Invitation> {
    const inv = await this.invitations.findOneBy({ tokenHash: hashToken(token ?? '') });
    if (!inv) throw new NotFoundException('Invitation invalide ou déjà utilisée');
    if (inv.expiresAt.getTime() < Date.now()) {
      await this.invitations.delete(inv.id);
      throw new GoneException('Cette invitation a expiré, demandez-en une nouvelle');
    }
    return inv;
  }
}
