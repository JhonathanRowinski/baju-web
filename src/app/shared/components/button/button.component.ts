import { booleanAttribute, Component, input } from '@angular/core';

/** Estilos de botão disponíveis no Design System. */
export type ButtonVariant = 'primary' | 'secondary' | 'info' | 'outline';

/**
 * Aplica os estilos do Baju a um botão HTML e o desabilita durante o carregamento.
 *
 * O componente que usa o botão fornece o texto, os ícones e a ação do clique.
 */
@Component({
  selector: 'button[app-button]',
  standalone: true,
  template: '<ng-content />',
  host: {
    '[class]': "'ds-button ds-button--' + variant()",
    '[class.ds-button--compact]': 'compact()',
    '[class.ds-button--preview]': 'preview() && disabled() && !loading()',
    '[type]': 'type()',
    '[disabled]': 'disabled() || loading()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
})
export class ButtonComponent {
  /** Estilo visual do botão. O padrão é `primary`. */
  public readonly variant = input<ButtonVariant>('primary');

  /** Ação no formulário. `submit` envia, `reset` redefine e `button` não faz nenhum dos dois. */
  public readonly type = input<'button' | 'submit' | 'reset'>('button');

  /** Indica se o botão usa a versão menor, com menos espaço interno. */
  public readonly compact = input(false, { transform: booleanAttribute });

  /** Indica se o botão deve ficar desabilitado mesmo sem uma operação em andamento. */
  public readonly disabled = input(false, { transform: booleanAttribute });

  /** Indica se uma operação está em andamento. Enquanto for `true`, o botão fica desabilitado. */
  public readonly loading = input(false, { transform: booleanAttribute });

  /** Indica se um botão `outline` desabilitado deve manter a aparência de uma opção disponível. */
  public readonly preview = input(false, { transform: booleanAttribute });
}
