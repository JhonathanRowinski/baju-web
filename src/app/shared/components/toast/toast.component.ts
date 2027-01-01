import { Component, effect, inject, signal } from '@angular/core';

import { ToastService, type ToastType } from '../../../core/services/toast.service';

/** Tempo em milissegundos até o fechamento automático do toast. */
const TOAST_DURATION = 7000;

/**
 * Exibe uma notificação temporária com uma mensagem, um título opcional e um botão de fechar.
 *
 * O toast fica na raiz da aplicação para continuar visível quando o usuário muda de página.
 */
@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  /** Nome do ícone do Material Symbols usado em cada tipo de toast. */
  protected readonly icons: Record<ToastType, string> = {
    success: 'check_circle',
    warning: 'warning',
    info: 'info',
    error: 'cancel',
  };

  /** Serviço que fornece a notificação atual e permite fechá-la. */
  protected readonly toast = inject(ToastService);

  /** Indica se o cursor do mouse está sobre o toast. */
  protected readonly hovered = signal(false);

  /** Indica se o botão de fechar o toast está com foco. */
  protected readonly focused = signal(false);

  /**
   * Agenda o fechamento automático de cada novo toast.
   *
   * O aviso permanece aberto enquanto o cursor estiver sobre ele ou o botão de fechar tiver foco.
   * A contagem recomeça quando o cursor está fora do aviso e o botão está sem foco.
   */
  constructor() {
    effect((onCleanup) => {
      if (!this.toast.current() || this.hovered() || this.focused()) {
        return;
      }

      // Cada aviso tem seu próprio prazo, cancelado quando a mensagem ou a interação muda.
      const timer = setTimeout(() => this.toast.dismiss(), TOAST_DURATION);
      
      onCleanup(() => clearTimeout(timer));
    });
  }

  /** Fecha o toast e limpa os estados de foco e de mouse para o próximo aviso. */
  protected close(): void {
    this.hovered.set(false);
    this.focused.set(false);
    this.toast.dismiss();
  }
}
