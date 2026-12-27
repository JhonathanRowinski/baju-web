import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, finalize, Subject } from 'rxjs';

import { AuthRepository } from '../../../../data/auth/auth.repository';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

/** Oferece a saída da área autenticada e mantém a ação disponível em caso de falha. */
@Component({
  selector: 'home-page-component',
  imports: [ButtonComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePageComponent {
  /** Coordena a revogação e o encerramento da sessão local. */
  private readonly authRepository = inject(AuthRepository);

  /** Reúne os pedidos de saída para impedir revogações simultâneas. */
  private readonly revokeRequest = new Subject<void>();

  /** Bloqueia o botão até a conclusão da revogação e de uma eventual renovação. */
  readonly isRevoking = signal(false);

  /** Informa que o encerramento não foi confirmado pela API. */
  readonly revokeError = signal<string | null>(null);

  /** Ignora cliques concorrentes sem encerrar o fluxo de eventos após uma falha. */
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

  /** Solicita a revogação sem antecipar o encerramento da sessão local. */
  onRevokeRequested(): void {
    this.revokeRequest.next();
  }
}
