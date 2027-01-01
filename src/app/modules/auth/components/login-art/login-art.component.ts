import { Component } from '@angular/core';

/**
 * Exibe a ilustração animada ao lado do formulário de login ou cadastro.
 *
 * Em telas menores, apenas o fundo da ilustração aparece atrás do formulário.
 * A animação respeita a preferência do usuário por movimento reduzido.
 */
@Component({
  selector: 'login-art-component',
  standalone: true,
  templateUrl: './login-art.component.html',
  styleUrl: './login-art.component.scss',
})
export class LoginArtComponent {}
