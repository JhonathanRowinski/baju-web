import { booleanAttribute, Component, computed, forwardRef, input, signal } from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/** Tipos de campo que o componente aceita. */
export type InputType = 'text' | 'email' | 'password';

/** Ícones que podem aparecer à esquerda do texto do campo. */
export type InputIcon = 'lock' | 'mail' | 'person';

/** Contador usado para gerar um identificador diferente para cada campo. */
let nextInputId = 0;

/**
 * Exibe um campo de texto, e-mail ou senha e a mensagem de erro fornecida pelo formulário.
 *
 * Usa `ControlValueAccessor` para receber valores do Angular Forms e informar as edições do usuário.
 * O formulário define as regras de validação e quando mostrar os erros.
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
  /** Indica se o campo usa a versão de altura reduzida. */
  public readonly compact = input(false, { transform: booleanAttribute });

  /** Tipo de campo configurado pelo formulário. Continua como `password` mesmo ao mostrar a senha. */
  public readonly type = input<InputType>('text');

  /** Texto exibido no campo vazio. Também serve de rótulo quando `label` não foi informado. */
  public readonly placeholder = input('');

  /** Texto que identifica o campo para o usuário e para os leitores de tela. */
  public readonly label = input('');

  /** Indica se o rótulo deve ficar oculto na tela e disponível para leitores de tela. */
  public readonly hideLabel = input(false, { transform: booleanAttribute });

  /** Identificador HTML que liga o campo ao rótulo, à mensagem de erro e ao botão de mostrar senha. */
  public readonly inputId = input(`app-input-${++nextInputId}`);

  /** Nome do campo no formulário HTML. Se omitido, o componente usa `inputId`. */
  public readonly name = input<string>();

  /** Valor de `autocomplete` que orienta o preenchimento automático pelo navegador. */
  public readonly autocomplete = input<string>();

  /** Nome do ícone à esquerda do campo. Se omitido, o texto ocupa esse espaço. */
  public readonly icon = input<InputIcon>();

  /** Mensagem de erro exibida abaixo do campo ou `null` quando não há erro para mostrar. */
  public readonly error = input<string | null>(null);

  /** ID do elemento que descreve o campo para leitores de tela quando não há mensagem de erro. */
  public readonly describedBy = input<string>();

  /** Indica se o campo deve ser anunciado como inválido mesmo sem mensagem de erro. */
  public readonly invalid = input(false, { transform: booleanAttribute });

  /** Indica se o campo pode receber foco e ser lido, mas não editado. */
  public readonly readOnly = input(false, { transform: booleanAttribute });

  /** Indica se o campo HTML é obrigatório. O formulário configura a validação do Angular. */
  public readonly isRequired = input(false, { transform: booleanAttribute });

  /** Texto atual do campo, informado pelo usuário ou pelo formulário. */
  protected readonly value = signal('');

  /** Indica se o Angular Forms desabilitou o campo e o botão de mostrar senha. */
  protected readonly disabled = signal(false);

  /** Indica se o usuário optou por ver os caracteres da senha. */
  protected readonly passwordVisible = signal(false);

  /** Tipo aplicado ao input HTML. Muda de `password` para `text` enquanto a senha está visível. */
  protected readonly effectiveType = computed(() =>
    this.type() === 'password' && this.passwordVisible() ? 'text' : this.type(),
  );

  /** Função que recebe o texto digitado e informa a alteração ao Angular Forms. */
  private onChange: (value: string) => void = () => {};

  /** Função que avisa o Angular Forms quando o foco sai do campo e de seus botões. */
  private onTouched: () => void = () => {};

  /**
   * Exibe o valor recebido do formulário e volta a ocultar a senha.
   *
   * A atualização vem do próprio formulário, por isso não aciona `onChange`.
   *
   * @param value - Novo texto do campo. `null` ou `undefined` limpa o conteúdo.
   */
  public writeValue(value: string | null | undefined): void {
    this.value.set(value ?? '');
    this.passwordVisible.set(false);
  }

  /**
   * Guarda a função que o componente chama quando o usuário edita o campo.
   *
   * @param callback - Função do Angular Forms que recebe o novo texto.
   */
  public registerOnChange(callback: (value: string) => void): void {
    this.onChange = callback;
  }

  /**
   * Guarda a função que marca o campo como tocado quando o usuário sai dele.
   *
   * @param callback - Função do Angular Forms chamada quando o foco sai do conjunto de controles.
   */
  public registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  /**
   * Habilita ou desabilita o campo e o botão de mostrar senha juntos.
   *
   * @param disabled - `true` desabilita os controles e `false` os habilita.
   */
  public setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  /**
   * Atualiza o texto exibido e informa a edição ao formulário.
   *
   * @param value - Texto completo do campo após a edição.
   */
  protected updateValue(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  /**
   * Marca o campo como tocado quando o foco sai do componente.
   *
   * O usuário pode mover o foco entre a senha e o botão de visibilidade sem sair do campo.
   *
   * @param event - Evento que informa qual elemento recebeu o foco em seguida.
   */
  protected handleFocusOut(event: FocusEvent): void {
    // O contêiner inclui o input e o botão de mostrar senha.
    const field = event.currentTarget as HTMLElement;
    if (!(event.relatedTarget instanceof Node && field.contains(event.relatedTarget))) {
      this.onTouched();
    }
  }

  /** Mostra ou oculta a senha sem alterar o texto digitado. */
  protected togglePasswordVisibility(): void {
    if (!this.disabled()) {
      this.passwordVisible.update((visible) => !visible);
    }
  }
}
