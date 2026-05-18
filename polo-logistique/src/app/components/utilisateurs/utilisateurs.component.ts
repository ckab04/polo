import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService, User } from '../../services/auth.service';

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

  // Create form
  newUsername = '';
  newPassword = '';
  newIsAdmin  = false;
  submitting  = signal(false);

  // Per-user inline password change
  changingPasswordFor = signal<number | null>(null);
  newPwValue  = '';
  pwSubmitting = signal(false);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.auth.getUsers().subscribe({
      next: users => { this.users.set(users); this.loading.set(false); },
      error: ()    => { this.error.set('Impossible de charger les utilisateurs.'); this.loading.set(false); },
    });
  }

  register(): void {
    if (!this.newUsername.trim() || !this.newPassword) return;
    this.error.set('');
    this.success.set('');
    this.submitting.set(true);

    this.auth.register(this.newUsername.trim(), this.newPassword, this.newIsAdmin).subscribe({
      next: () => {
        this.success.set(`Utilisateur "${this.newUsername.trim()}" créé.`);
        this.newUsername = '';
        this.newPassword = '';
        this.newIsAdmin  = false;
        this.submitting.set(false);
        this.loadUsers();
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Erreur lors de la création.');
        this.submitting.set(false);
      },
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
