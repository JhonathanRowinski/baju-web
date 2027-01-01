import { Component, input, output } from '@angular/core';

import { ButtonComponent } from '../button/button.component';

/**
 * Exibe o aviso de indisponibilidade e o botão "Tentar novamente".
 *
 * O componente pai recebe o clique e decide como repetir a tentativa.
 */
@Component({
  selector: 'app-server-unavailable',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './server-unavailable.component.html',
  styleUrl: './server-unavailable.component.scss',
})
export class ServerUnavailableComponent {
  /** Indica se o usuário já pediu para recarregar a página pelo botão "Tentar novamente". */
  readonly loading = input(false);

  /** Evento emitido quando o usuário clica em "Tentar novamente". */
  readonly retry = output<void>();
}
