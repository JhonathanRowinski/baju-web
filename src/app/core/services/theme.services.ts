import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';

/**
 * Representa os temas disponibilizados pelo Design System.
 */
type Theme = 'light' | 'dark';

/**
 * Gerencia a preferência de tema da aplicação.
 *
 * Responsável por aplicar o tema ao elemento raiz do documento e
 * persistir a preferência do usuário no localStorage, permitindo que
 * páginas e componentes herdem os tokens semânticos do tema ativo.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'theme';

  /**
   * @param document - Documento utilizado para aplicar o tema global da aplicação.
   */
  constructor(@Inject(DOCUMENT) private readonly document: Document) {}

  /**
   * Inicializa o tema da aplicação conforme a preferência armazenada.
   *
   * Utiliza o tema claro quando não existe uma preferência válida.
   * Deve ser executado durante a inicialização da aplicação.
   */
  initialize(): void {
    const saved = localStorage.getItem(this.storageKey);

    this.setTheme(saved === 'dark' ? 'dark' : 'light');
  }

  /**
   * Alterna entre os temas claro e escuro com base no tema ativo
   * e persiste a nova preferência do usuário.
   */
  toggle(): void {
    const current = this.document.documentElement.getAttribute('data-theme');

    this.setTheme(current === 'dark' ? 'light' : 'dark');
  }

  /**
   * Aplica o tema ao elemento raiz do documento e armazena a preferência.
   *
   * A alteração do atributo data-theme permite que os componentes
   * herdem automaticamente os tokens semânticos correspondentes.
   *
   * @param theme - Tema que deverá ser aplicado à aplicação.
   */
  private setTheme(theme: Theme): void {
    this.document.documentElement.setAttribute('data-theme', theme);

    localStorage.setItem(this.storageKey, theme);
  }
}
