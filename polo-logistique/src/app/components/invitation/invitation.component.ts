import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';

const MIN_PASSWORD_LENGTH = 8;

/** Landing page of an invitation link: the person chooses a password; their email is the username. */
@Component({
  selector: 'app-invitation',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './invitation.component.html',
  styleUrls: ['../login/login.component.scss', './invitation.component.scss'],
})
export class InvitationComponent implements OnInit {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private token  = inject(ActivatedRoute).snapshot.paramMap.get('token') ?? '';

  readonly minLength = MIN_PASSWORD_LENGTH;

  state     = signal<'loading' | 'ready' | 'invalid'>('loading');
  email     = signal('');
  expiresAt = signal('');
  error     = signal('');
  saving    = signal(false);

  password = '';
  confirm  = '';

  ngOnInit(): void {
    // An invitation is for a new person: drop any session already open in this browser.
    this.auth.clearToken();
    this.auth.getInvitationInfo(this.token).subscribe({
      next: info => {
        this.email.set(info.email);
        this.expiresAt.set(info.expiresAt);
        this.state.set('ready');
      },
      error: err => {
        this.error.set(err?.error?.message ?? 'Invitation invalide.');
        this.state.set('invalid');
      },
    });
  }

  submit(): void {
    this.error.set('');
    if (this.password.length < MIN_PASSWORD_LENGTH) {
      this.error.set(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`);
      return;
    }
    if (this.password !== this.confirm) {
      this.error.set('Les deux mots de passe ne correspondent pas.');
      return;
    }
    this.saving.set(true);
    this.auth.acceptInvitation(this.token, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        this.error.set(err?.error?.message ?? 'Impossible de créer le compte.');
        this.saving.set(false);
      },
    });
  }
}
