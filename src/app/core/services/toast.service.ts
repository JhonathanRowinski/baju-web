import { Injectable, signal } from '@angular/core';

/** Tipos de aviso que determinam a cor e o ícone do toast. */
export type ToastType = 'error' | 'success' | 'info' | 'warning';

/** Mantém a notificação que o `ToastComponent` exibe em qualquer página da aplicação. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  /** Dados do toast atual. O valor `null` indica que não há aviso aberto. */
  private readonly notification = signal<{
    /** Texto principal do aviso. */
    message: string;

    /** Tipo de aviso usado para escolher a cor e o ícone. */
    type: ToastType;

    /** Título opcional exibido acima do texto principal. */
    title?: string;
  } | null>(null);

  /** Notificação que o componente deve exibir ou `null` quando o toast estiver fechado. */
  readonly current = this.notification.asReadonly();

  /**
   * Abre um toast e substitui o aviso anterior, se houver.
   *
   * @param message Texto que o usuário verá no aviso.
   * @param title Título opcional exibido acima da mensagem.
   * @param type Tipo de aviso. O padrão é `info`.
   */
  show(message: string, title?: string, type: ToastType = 'info'): void {
    this.notification.set({ message, title, type });
  }

  /** Remove a notificação atual e fecha o toast. */
  dismiss(): void {
    this.notification.set(null);
  }
}
