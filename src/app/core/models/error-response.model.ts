import { HttpErrorResponse } from '@angular/common/http';

/**
 * Identifica a causa de uma falha da API, mesmo que o texto da mensagem mude.
 */
export enum ErrorCode {
  /** A API rejeitou a credencial de acesso de uma requisição protegida. */
  ACCESS_TOKEN_INVALID = 'ACCESS_TOKEN_INVALID',
  /** A API rejeitou a credencial usada para renovar a sessão. */
  REFRESH_TOKEN_INVALID = 'REFRESH_TOKEN_INVALID',
  /** A API rejeitou o token de proteção CSRF da requisição. */
  CSRF_TOKEN_INVALID = 'CSRF_TOKEN_INVALID',
  /** A API recusou as credenciais informadas no login. */
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
}

/**
 * Descreve os dados enviados pela API quando uma requisição falha.
 *
 * O interceptor consulta o código do erro. Os formulários usam a mensagem e o detalhe
 * para explicar a falha ao usuário.
 */
export interface ErrorResponseModel {
  /** Status HTTP que a API informou no corpo da resposta. */
  statusCode: number;

  /** Motivo específico da falha ou `null` quando a API informa apenas o status HTTP. */
  code: ErrorCode | null;

  /** Mensagem pública da API que explica ao usuário o que deu errado. */
  message: string;

  /** Orientação complementar para o usuário ou `null` quando não há detalhes. */
  detail: string | null;
}

/**
 * Extrai a mensagem pública de uma resposta de erro da API.
 *
 * Aceita respostas HTTP de erro quando o status do corpo coincide com o da resposta.
 * Se solicitado, acrescenta o detalhe à mensagem quando ele contém texto.
 *
 * @param error Erro recebido pela chamada HTTP.
 * @param options Se `includeDetail` for `true`, acrescenta a orientação da API à mensagem.
 * @returns Texto para exibir no formulário ou `null` para usar a mensagem local.
 */
export function getApiErrorMessage(
  error: unknown,
  options?: { includeDetail?: boolean },
): string | null {
  if (!(error instanceof HttpErrorResponse) || error.status < 400 || error.status > 599) {
    return null;
  }

  // O corpo da resposta pode vir de um servidor que não segue o formato de erro da API.
  const body = error.error as Partial<ErrorResponseModel> | null;

  if (body?.statusCode !== error.status || typeof body.message !== 'string') {
    return null;
  }

  const message = body.message.trim();

  if (!message) {
    return null;
  }

  const detail = options?.includeDetail && typeof body.detail === 'string'
    ? body.detail.trim()
    : '';

  return detail ? message + ' ' + detail : message;
}

/**
 * Verifica se a API respondeu com HTTP 401 e o código de erro esperado.
 *
 * @param error Falha recebida na requisição.
 * @param code Código que identifica a credencial rejeitada. Um código nulo nunca corresponde.
 * @returns `true` se o status for 401 e o corpo contiver o código informado.
 */
export function isTokenError(error: unknown, code: ErrorCode | null): boolean {
  return (
    code !== null &&
    error instanceof HttpErrorResponse &&
    error.status === 401 &&
    (error.error as ErrorResponseModel | null)?.code === code
  );
}
