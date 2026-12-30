import { booleanAttribute, Component, computed, forwardRef, input, signal } from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type InputType = 'text' | 'email' | 'password';

/** Identifica os ícones à esquerda disponíveis no subconjunto local do Material Symbols. */
export type InputIcon = 'lock' | 'mail' | 'person';

let nextInputId = 0;

/**
 * Apresenta campos de texto, e-mail ou senha em formulários da aplicação.
 *
 * Integra os eventos do input nativo ao Angular Forms por meio de `ControlValueAccessor`.
 * O formulário consumidor define as regras de validação e decide quando exibir os erros.
 */
@Component({
  selector: 'app-input',
  standalone: true,
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => InputComponent), multi: true },
  ],
})
export class InputComponent implements ControlValueAccessor {
  /** Seleciona as dimensões da variante compacta do Design System. */
  public readonly compact = input(false, { transform: booleanAttribute });

  /** Define o tipo sem considerar a exibição temporária da senha. */
  public readonly type = input<InputType>('text');

  /** Texto de exemplo no campo, usado como rótulo de reserva quando `label` está ausente. */
  public readonly placeholder = input('');

  /** Rótulo acessível, visível por padrão quando informado. */
  public readonly label = input('');

  /** Mantém o rótulo acessível e o remove do layout visual. */
  public readonly hideLabel = input(false, { transform: booleanAttribute });

  /** Identificador usado para associar rótulo, erros e botão de visibilidade ao input. */
  public readonly inputId = input(`app-input-${++nextInputId}`);

  /** Nome nativo usado no preenchimento automático. Por padrão, usa o identificador do campo. */
  public readonly name = input<string>();

  /** Instrução nativa de preenchimento automático encaminhada ao navegador. */
  public readonly autocomplete = input<string>();

  /** Ícone opcional à esquerda, independente do tipo de campo. */
  public readonly icon = input<InputIcon>();

  /** Mensagem preparada pelo formulário consumidor para exibição junto ao campo. */
  public readonly error = input<string | null>(null);

  /** Identifica a orientação externa associada ao campo na ausência de mensagem de erro. */
  public readonly describedBy = input<string>();

  /** Permite marcar o campo como inválido mesmo sem uma mensagem de erro. */
  public readonly invalid = input(false, { transform: booleanAttribute });

  /** Ativa a leitura do valor sem permitir edição, mantendo o campo focalizável. */
  public readonly readOnly = input(false, { transform: booleanAttribute });

  /** Informa a obrigatoriedade ao navegador. O formulário consumidor registra o validator. */
  public readonly isRequired = input(false, { transform: booleanAttribute });

  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  protected readonly passwordVisible = signal(false);
  protected readonly effectiveType = computed(() =>
    this.type() === 'password' && this.passwordVisible() ? 'text' : this.type(),
  );

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  /**
   * Atualiza o campo a partir do modelo e oculta a senha após uma escrita programática.
   *
   * Preserva a direção da atualização ao deixar o callback de alteração reservado às edições locais.
   *
   * @param value - Valor do controle. Quando ausente, o input é esvaziado.
   */
  public writeValue(value: string | null | undefined): void {
    this.value.set(value ?? '');
    this.passwordVisible.set(false);
  }

  /**
   * Registra o callback acionado nas edições do input.
   *
   * O Angular Forms usa esse callback para atualizar o modelo conforme `updateOn`.
   *
   * @param callback - Função do Angular Forms que recebe o novo valor do campo.
   */
  public registerOnChange(callback: (value: string) => void): void {
    this.onChange = callback;
  }

  /**
   * Registra o callback que marca o campo como tocado quando o foco sai do grupo de controles.
   *
   * @param callback - Função do Angular Forms chamada ao sair do input e do botão de visibilidade.
   */
  public registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  /**
   * Aplica ao input e ao botão de visibilidade o estado desabilitado do controle do formulário.
   *
   * @param disabled - Estado enviado pelo Angular Forms.
   */
  public setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  /**
   * Registra a edição do input e a encaminha ao callback do Angular Forms.
   *
   * @param value - Valor atual do input nativo após a interação do usuário.
   */
  protected updateValue(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  /**
   * Sinaliza que o campo foi tocado apenas quando o foco sai do grupo.
   * Mover o foco entre o input e o botão de visibilidade mantém a interação no mesmo campo.
   *
   * @param event - Evento de saída de foco usado para identificar o próximo elemento.
   */
  protected handleFocusOut(event: FocusEvent): void {
    const field = event.currentTarget as HTMLElement;
    if (!(event.relatedTarget instanceof Node && field.contains(event.relatedTarget))) {
      this.onTouched();
    }
  }

  /** Alterna entre mostrar e ocultar a senha sem mudar o valor ou notificar o formulário. */
  protected togglePasswordVisibility(): void {
    if (!this.disabled()) {
      this.passwordVisible.update((visible) => !visible);
    }
  }
}
