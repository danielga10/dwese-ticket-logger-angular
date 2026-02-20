import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit, OnDestroy{
    isLoggedIn = false;
    private subscription: Subscription | null = null;

    constructor(private authService: AuthService) {}

    ngOnInit(){
      // Suscriptor al estado de autenticacion
      this.subscription = this.authService.isLoggedIn().subscribe((loggedIn)=> {
        this.isLoggedIn = loggedIn;
      });
    }

    logout() {
      this.authService.logout(); //llamar al metodo de logout del servicio
    }

    ngOnDestroy(){
      //cancelar la suscripcion al destruir el componente
      if(this.subscription){
        this.subscription.unsubscribe();
      }
    }
}
