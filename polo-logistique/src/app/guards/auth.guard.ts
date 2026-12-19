import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/** Page requires a logged-in user; otherwise go to login and come back afterwards. */
export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(AuthService).isLoggedIn()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Page requires an admin. */
export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  if (!auth.isLoggedIn()) return authGuard(route, state);
  if (auth.isAdmin()) return true;
  inject(ToastService).show('Page réservée aux administrateurs', 'err');
  return inject(Router).createUrlTree(['/dashboard']);
};
