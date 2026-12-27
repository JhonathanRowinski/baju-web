import { HttpErrorResponse } from '@angular/common/http';

/**
 * Identifica os erros específicos de autenticação e proteção CSRF
 * retornados pela API, permitindo seu tratamento independentemente
 * da mensagem apresentada ao usuário.
 */
export enum ErrorCode {
  ACCESS_TOKEN_INVALID = 'ACCESS_TOKEN_INVALID',
  REFRESH_TOKEN_INVALID = 'REFRESH_TOKEN_INVALID',
  CSRF_TOKEN_INVALID = 'CSRF_TOKEN_INVALID',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
}

/**
 * Representa o contrato de resposta de erro da API, utilizado para
 * identificar a natureza da falha, determinar seu tratamento e
 * apresentar informações ao usuário.
 */
export interface ErrorResponseModel {
  /** Código de status HTTP da requisição. */
  statusCode: number;

  /** Código específico da falha ou null quando apenas o status HTTP se aplica. */
  code: ErrorCode | null;

  /** Mensagem que descreve a falha ocorrida. */
  message: string;

  /** Informação complementar ou orientação ao usuário, quando disponível. */
  detail: string | null;
}

/**
 * Distingue a rejeição de uma credencial das demais falhas da API.
 *
 * @param error Falha recebida pelo fluxo HTTP.
 * @param code Código esperado. Um valor nulo não identifica a rejeição de uma credencial.
 * @returns true apenas para um HTTP 401 com o código informado.
 */
export function isTokenError(error: unknown, code: ErrorCode | null): boolean {
  return (
    code !== null &&
    error instanceof HttpErrorResponse &&
    error.status === 401 &&
    (error.error as ErrorResponseModel | null)?.code === code
  );
}
