import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';

type SafeUser = Omit<User, 'passwordHash'>;

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly jwt: JwtService,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  /** Seed a default admin user on first boot if no users exist. */
  async onModuleInit(): Promise<void> {
    const count = await this.users.count();
    if (count === 0) {
      const username = process.env.ADMIN_USERNAME ?? 'admin';
      const password = process.env.ADMIN_PASSWORD ?? 'polo2024';
      const passwordHash = await bcrypt.hash(password, 10);
      await this.users.save({ username, passwordHash, isAdmin: true });
      console.log(`[Auth] No users found — seeded default admin: "${username}"`);
    }
  }

  async login(username: string, password: string): Promise<{ access_token: string }> {
    // Accounts created by invitation use the (lower-cased) email as username.
    const login = (username ?? '').trim();
    const user = await this.users.findOneBy({ username: login.includes('@') ? login.toLowerCase() : login });
    if (!user || !(await bcrypt.compare(password ?? '', user.passwordHash))) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    return this.issueToken(user);
  }

  issueToken(user: Pick<User, 'id' | 'username' | 'isAdmin'>): { access_token: string } {
    return {
      access_token: this.jwt.sign({ sub: user.username, id: user.id, isAdmin: user.isAdmin }),
    };
  }

  async register(username: string, password: string, isAdmin = false): Promise<SafeUser> {
    const existing = await this.users.findOneBy({ username });
    if (existing) {
      throw new ConflictException(`L'utilisateur "${username}" existe déjà`);
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.users.save({ username, passwordHash, isAdmin });
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async listUsers(): Promise<SafeUser[]> {
    const users = await this.users.find({ order: { createdAt: 'ASC' } });
    return users.map(({ passwordHash: _, ...u }) => u);
  }

  async deleteUser(id: number): Promise<void> {
    const count = await this.users.count();
    if (count <= 1) {
      throw new BadRequestException('Impossible de supprimer le dernier utilisateur');
    }
    await this.users.delete(id);
  }

  /** Admin: change any user's password. */
  async changePassword(id: number, newPassword: string): Promise<void> {
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.users.save(user);
  }

  /** User: change their own password (must provide current password). */
  async changeOwnPassword(id: number, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new UnauthorizedException('Mot de passe actuel incorrect');
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.users.save(user);
  }
}
