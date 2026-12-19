import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService, Invitation, User } from '../../services/auth.service';

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './utilisateurs.component.html',
  styleUrl: './utilisateurs.component.scss',
})
export class UtilisateursComponent implements OnInit {
  private auth = inject(AuthService);

  users      = signal<User[]>([]);
  loading    = signal(false);
  error      = signal('');
  success    = signal('');

  // Invitations
  invitations   = signal<Invitation[]>([]);
  inviteEmail   = '';
  inviteIsAdmin = false;
  inviting      = signal(false);
  generated     = signal<{ link: string; email: string; expiresAt: string } | null>(null);
  copied        = signal(false);

  // Per-user inline password change
  changingPasswordFor = signal<number | null>(null);
  newPwValue  = '';
  pwSubmitting = signal(false);

  ngOnInit(): void {
    this.loadUsers();
    this.loadInvitations();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.auth.getUsers().subscribe({
      next: users => { this.users.set(users); this.loading.set(false); },
      error: ()    => { this.error.set('Impossible de charger les utilisateurs.'); this.loading.set(false); },
    });
  }

  loadInvitations(): void {
    this.auth.getInvitations().subscribe({
      next: list => this.invitations.set(list),
      error: () => this.error.set('Impossible de charger les invitations.'),
    });
  }

  invite(): void {
    const email = this.inviteEmail.trim();
    if (!email) return;
    this.error.set('');
    this.success.set('');
    this.copied.set(false);
    this.inviting.set(true);

    this.auth.createInvitation(email, this.inviteIsAdmin).subscribe({
      next: inv => {
        this.generated.set(inv);
        this.inviteEmail   = '';
        this.inviteIsAdmin = false;
        this.inviting.set(false);
        this.loadInvitations();
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? "Erreur lors de la création de l'invitation.");
        this.inviting.set(false);
      },
    });
  }

  async copyLink(): Promise<void> {
    const inv = this.generated();
    if (!inv) return;
    try {
      await navigator.clipboard.writeText(inv.link);
      this.copied.set(true);
    } catch {
      // Clipboard API unavailable (e.g. plain HTTP): the link stays selectable in the field.
      this.error.set('Copie impossible : sélectionnez le lien et copiez-le manuellement.');
    }
  }

  revoke(inv: Invitation): void {
    this.error.set('');
    this.success.set('');
    this.auth.revokeInvitation(inv.id).subscribe({
      next: () => {
        this.success.set(`Invitation pour "${inv.email}" annulée.`);
        if (this.generated()?.email === inv.email) this.generated.set(null);
        this.loadInvitations();
      },
      error: (err) => this.error.set(err?.error?.message ?? "Erreur lors de l'annulation."),
    });
  }

  delete(user: User): void {
    if (this.users().length <= 1) return;
    this.error.set('');
    this.success.set('');

    this.auth.deleteUser(user.id).subscribe({
      next: () => {
        this.success.set(`Utilisateur "${user.username}" supprimé.`);
        this.loadUsers();
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Erreur lors de la suppression.');
      },
    });
  }

  openPasswordChange(userId: number): void {
    this.changingPasswordFor.set(userId);
    this.newPwValue = '';
  }

  cancelPasswordChange(): void {
    this.changingPasswordFor.set(null);
    this.newPwValue = '';
  }

  submitPasswordChange(user: User): void {
    if (!this.newPwValue) return;
    this.error.set('');
    this.success.set('');
    this.pwSubmitting.set(true);

    this.auth.changePassword(user.id, this.newPwValue).subscribe({
      next: () => {
        this.success.set(`Mot de passe de "${user.username}" modifié.`);
        this.cancelPasswordChange();
        this.pwSubmitting.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Erreur lors du changement de mot de passe.');
        this.pwSubmitting.set(false);
      },
    });
  }
}
