import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, finalize, Subject } from 'rxjs';

import { AuthRepository } from '../../../../data/auth/auth.repository';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

/** Exibe a página inicial da área autenticada e permite que o usuário encerre a sessão. */
@Component({
  selector: 'home-page-component',
  imports: [ButtonComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePageComponent {
  /** Serviço que solicita o encerramento da sessão à API e atualiza o acesso local. */
  private readonly authRepository = inject(AuthRepository);

  /** Recebe um evento a cada clique no botão de sair. */
  private readonly revokeRequest = new Subject<void>();

  /** Indica se a solicitação de saída está em andamento. */
  readonly isRevoking = signal(false);

  /** Mensagem exibida quando a tentativa de sair falha ou `null` se não houver erro. */
  readonly revokeError = signal<string | null>(null);

  /** Processa um pedido de saída por vez. Se a solicitação falhar, permite tentar novamente. */
  constructor() {
    this.revokeRequest
      .pipe(
        exhaustMap(() => {
          this.isRevoking.set(true);
          this.revokeError.set(null);

          return this.authRepository.revoke()
            .pipe(
              catchError(() => {
                this.revokeError.set('Não foi possível sair. Tente novamente.');
                return EMPTY;
              }),
              finalize(() => this.isRevoking.set(false)),
            );
        }),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /** Envia o pedido de saída quando o usuário clica no botão de sair. */
  onRevokeRequested(): void {
    this.revokeRequest.next();
  }
}
