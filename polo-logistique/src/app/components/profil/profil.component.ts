import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profil.component.html',
  styleUrl: './profil.component.scss',
})
export class ProfilComponent {
  private auth = inject(AuthService);

  currentPassword = '';
  newPassword     = '';
  confirmPassword = '';

  error      = signal('');
  success    = signal('');
  submitting = signal(false);

  submit(): void {
    this.error.set('');
    this.success.set('');

    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) return;
    if (this.newPassword !== this.confirmPassword) {
      this.error.set('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }

    this.submitting.set(true);
    this.auth.changeOwnPassword(this.currentPassword, this.newPassword).subscribe({
      next: () => {
        this.success.set('Mot de passe modifié avec succès.');
        this.currentPassword = '';
        this.newPassword     = '';
        this.confirmPassword = '';
        this.submitting.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Erreur lors du changement de mot de passe.');
        this.submitting.set(false);
      },
    });
  }
}
