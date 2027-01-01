import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';

/**
 * Temas que o usuário pode escolher para a aplicação.
 */
type Theme = 'light' | 'dark';

/**
 * Aplica o tema claro ou escuro à página e guarda a escolha no navegador.
 *
 * O atributo `data-theme` no elemento raiz determina quais cores do Design System ficam ativas.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  /** Chave do `localStorage` que guarda o último tema escolhido. */
  private readonly storageKey = 'theme';

  /**
   * Recebe o documento no qual o tema será aplicado.
   *
   * @param document - Documento HTML da aplicação.
   */
  constructor(@Inject(DOCUMENT) private readonly document: Document) {}

  /**
   * Restaura o tema salvo ao abrir a aplicação.
   *
   * Usa o tema claro se a preferência estiver ausente ou tiver um valor desconhecido.
   */
  initialize(): void {
    const saved = localStorage.getItem(this.storageKey);

    this.setTheme(saved === 'dark' ? 'dark' : 'light');
  }

  /**
   * Troca o tema claro pelo escuro ou vice-versa e salva a nova escolha no navegador.
   */
  toggle(): void {
    const current = this.document.documentElement.getAttribute('data-theme');

    this.setTheme(current === 'dark' ? 'light' : 'dark');
  }

  /**
   * Atualiza o atributo `data-theme` da página e salva o tema para a próxima visita.
   *
   * @param theme - Tema que deve ficar ativo em toda a aplicação.
   */
  private setTheme(theme: Theme): void {
    this.document.documentElement.setAttribute('data-theme', theme);

    localStorage.setItem(this.storageKey, theme);
  }
}
