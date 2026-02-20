import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  console.log('Token detectado:', token);

  if (token) {
    return true;
  }

  // En lugar de navegar manualmente, devolvemos la ruta a la que queremos ir
  console.log('Bloqueado: Retornando UrlTree a /forbidden');
  return router.parseUrl('/forbidden'); 
};
