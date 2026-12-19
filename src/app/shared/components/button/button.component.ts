import { booleanAttribute, Component, input } from '@angular/core';

/** Identifica as variantes cromáticas de botão do Design System. */
export type ButtonVariant = 'primary' | 'secondary' | 'info' | 'outline';

/**
 * Aplica a aparência e os estados do Design System ao próprio botão nativo.
 *
 * Preserva atributos de acessibilidade, foco, eventos e integração com formulários no host.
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
  /** Seleciona a variante cromática. */
  public readonly variant = input<ButtonVariant>('primary');

  /** Define a ação nativa do botão dentro de um formulário. */
  public readonly type = input<'button' | 'submit' | 'reset'>('button');

  /** Aplica as dimensões compactas do Design System. */
  public readonly compact = input(false, { transform: booleanAttribute });

  /** Bloqueia a interação por meio do atributo nativo `disabled`. */
  public readonly disabled = input(false, { transform: booleanAttribute });

  /** Sinaliza uma operação em curso e bloqueia ativações repetidas. */
  public readonly loading = input(false, { transform: booleanAttribute });

  /** Preserva a apresentação das opções indisponíveis com `variant="outline"` e `disabled`. */
  public readonly preview = input(false, { transform: booleanAttribute });
}
