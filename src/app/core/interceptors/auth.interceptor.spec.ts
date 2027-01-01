import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
  withXsrfConfiguration,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthRepository } from '../../data/auth/auth.repository';
import { LoginHandler } from '../../modules/auth/handlers/login.handler';
import { AppComponent } from '../../app.component';
import { HomePageComponent } from '../../modules/home/pages/home/home.page';
import { SessionVerificationService } from '../services/session-verification.service';
import { AuthSession } from '../services/auth-session';
import { authGuard } from '../guards/auth.guard';
import { ErrorCode } from '../models/error-response.model';
import { authInterceptor } from './auth.interceptor';

describe('Sessão por cookies', () => {
  let http: HttpClient,
    requests: HttpTestingController,
    state: AuthSession,
    repository: AuthRepository;

  const api = environment.apiBaseUrl;
  const session = `${api}/auth/session`,
    refresh = `${api}/auth/refresh`;
  const error = vi.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(
          withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),
          withInterceptors([authInterceptor]),
        ),
        provideHttpClientTesting(),
        AuthRepository,
        LoginHandler,
      ],
    });

    http = TestBed.inject(HttpClient);
    requests = TestBed.inject(HttpTestingController);
    state = TestBed.inject(AuthSession);
    repository = TestBed.inject(AuthRepository);

    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    error.mockClear();
  });

  afterEach(() => {
    requests.verify();
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; Path=/';
  });

  function reject(
    request: TestRequest,
    code: ErrorCode | null = ErrorCode.ACCESS_TOKEN_INVALID,
    status = 401,
  ) {
    request.flush({ code }, { status, statusText: 'Erro' });
  }

  it('bloqueia a navegação inconclusiva e encaminha apenas sessões rejeitadas ao login', () => {
    const check = () =>
      TestBed.runInInjectionContext(() =>
        authGuard({} as Parameters<typeof authGuard>[0], {} as Parameters<typeof authGuard>[1]),
      );

    expect(check()).toBe(false);

    state.clearSession();
    expect(String(check())).toBe('/login');

    state.setSession();
    expect(check()).toBe(true);
  });

  it('redireciona uma vez após a rejeição da renovação compartilhada', async () => {
    state.setSession();
    const router = TestBed.inject(Router);
    vi.mocked(router.navigateByUrl).mockRestore();
    router.resetConfig([
      { path: 'login', component: HomePageComponent },
      { path: 'public', component: HomePageComponent },
      { path: '', component: HomePageComponent, canActivate: [authGuard] },
    ]);

    await router.navigateByUrl('/');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const navigate = vi.spyOn(router, 'navigateByUrl');
    const complete = vi.fn();

    for (const path of [`${api}/a`, `${api}/b`]) {
      http.get(path).subscribe({ error, complete });
      reject(requests.expectOne(path));
    }

    reject(requests.expectOne(refresh), ErrorCode.REFRESH_TOKEN_INVALID);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(router.url).toBe('/login');
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/login');

    await router.navigateByUrl('/public');
    await fixture.whenStable();

    expect(router.url).toBe('/public');
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(state.currentSession()).toBe('unauthenticated');
    expect(complete).toHaveBeenCalledTimes(2);
    expect(error).not.toHaveBeenCalled();
  });

  it('aguarda a confirmação inicial', () => {
    TestBed.inject(SessionVerificationService).verify().subscribe();
    expect(state.currentSession()).toBe('unverified');

    const request = requests.expectOne(session);
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.headers.has('X-XSRF-TOKEN')).toBe(false);

    request.flush(null, { status: 204, statusText: 'No Content' });
    expect(state.currentSession()).toBe('authenticated');
  });

  it('renova no início e repete a consulta uma vez', () => {
    TestBed.inject(SessionVerificationService).verify().subscribe();

    reject(requests.expectOne(session));
    requests.expectOne(refresh).flush({});
    requests.expectOne(session).flush(null, { status: 204, statusText: 'No Content' });

    expect(state.currentSession()).toBe('authenticated');
  });

  it('confirma a ausência de sessão somente após rejeição definitiva', () => {
    TestBed.inject(SessionVerificationService).verify().subscribe();

    reject(requests.expectOne(session));
    reject(requests.expectOne(refresh), ErrorCode.REFRESH_TOKEN_INVALID);

    expect(state.currentSession()).toBe('unauthenticated');
  });

  it('mantém o estado inicial sem confirmação quando a API está indisponível', () => {
    TestBed.inject(SessionVerificationService).verify().subscribe();
    requests.expectOne(session).error(new ProgressEvent('error'));

    expect(state.currentSession()).toBe('unverified');
  });

  it('compartilha a rotação e reaproveita o resultado para um 401 atrasado', () => {
    state.setSession();

    for (const path of ['a', 'b', 'c']) {
      http.get(`${api}/${path}`).subscribe({ error });
    }

    const late = requests.expectOne(`${api}/c`);
    reject(requests.expectOne(`${api}/a`));
    reject(requests.expectOne(`${api}/b`));
    requests.expectOne(refresh).flush({});

    reject(late);
    requests.expectOne(`${api}/a`).flush({});
    requests.expectOne(`${api}/b`).flush({});
    reject(requests.expectOne(`${api}/c`));

    expect(error).toHaveBeenCalledOnce();
  });

  it('ignora rejeições de outras credenciais e falhas CSRF', () => {
    state.setSession();

    for (const [code, status] of [
      [null, 401],
      [ErrorCode.INVALID_CREDENTIALS, 401],
      [ErrorCode.CSRF_TOKEN_INVALID, 403],
    ] as const) {
      http.post(`${api}/action`, {}).subscribe({ error });
      reject(requests.expectOne(`${api}/action`), code, status);
    }

    expect(state.currentSession()).toBe('authenticated');
  });

  it('preserva a sessão em falhas de rede, servidor ou CSRF durante o refresh', () => {
    state.setSession();

    for (const status of [0, 500, 403]) {
      http.get(`${api}/a`).subscribe({ error });
      reject(requests.expectOne(`${api}/a`));

      const req = requests.expectOne(refresh);
      if (status) {
        reject(req, status === 403 ? ErrorCode.CSRF_TOKEN_INVALID : null, status);
      } else {
        req.error(new ProgressEvent('error'));
      }
    }

    expect(state.currentSession()).toBe('authenticated');
    expect(TestBed.inject(Router).navigateByUrl).not.toHaveBeenCalled();
  });

  it('protege o cadastro com pré-CSRF sem renovar a sessão em caso de rejeição', () => {
    const registration = { name: 'Ana', email: 'ana@example.org', password: 'password123' };

    repository.register(registration).subscribe({ error });
    requests.expectNone(api + '/auth/register');

    document.cookie = 'XSRF-TOKEN=pre; Path=/';
    requests.expectOne(api + '/auth/csrf').flush(null, { status: 204, statusText: 'No Content' });

    const request = requests.expectOne(api + '/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(registration);
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('pre');

    reject(request);
    requests.expectNone(refresh);
    expect(error).toHaveBeenCalledOnce();
  });

  it('aguarda o pré-CSRF, envia o cabeçalho CSRF à API e não renova por erro de login', () => {
    const login = TestBed.inject(LoginHandler);

    for (const success of [false, true]) {
      login.authenticate({ email: 'test@example.org', password: 'test' }).subscribe({ error });
      requests.expectNone(`${api}/auth/login`);

      document.cookie = 'XSRF-TOKEN=pre; Path=/';
      const preSession = requests.expectOne(`${api}/auth/csrf`);
      expect(preSession.request.withCredentials).toBe(true);
      expect(preSession.request.headers.has('X-XSRF-TOKEN')).toBe(false);
      preSession.flush(null, { status: 204, statusText: 'No Content' });

      const req = requests.expectOne(`${api}/auth/login`);
      expect(req.request.headers.get('X-XSRF-TOKEN')).toBe('pre');
      expect(req.request.withCredentials).toBe(true);

      if (success) {
        req.flush({});
      } else {
        reject(req, ErrorCode.INVALID_CREDENTIALS);
        expect(state.currentSession()).toBe('unverified');
      }
    }

    expect(state.currentSession()).toBe('authenticated');
  });

  it('isola destinos externos e caminhos fora da API', () => {
    document.cookie = 'XSRF-TOKEN=pre; Path=/';

    for (const path of [
      'https://example.org/api/test',
      '//example.org/api/test',
      '/api-other',
      `${api}-other`,
      '/api/test',
    ]) {
      http.post(path, {}).subscribe();

      const req = requests.expectOne(path);
      expect(req.request.headers.has('X-XSRF-TOKEN')).toBe(false);
      expect(req.request.withCredentials).toBe(false);
      req.flush({});
    }
  });
  it('descarta erros de uma renovação anterior a um novo login', () => {
    state.setSession();

    http.get(`${api}/a`).subscribe({ error });
    reject(requests.expectOne(`${api}/a`));
    const pending = requests.expectOne(refresh);

    state.clearSession();
    state.setSession();

    expect(pending.cancelled).toBe(true);
    expect(state.currentSession()).toBe('authenticated');
  });

  it('preserva o logout quando chega uma resposta atrasada', () => {
    document.cookie = 'XSRF-TOKEN=session; Path=/';
    state.setSession();

    http.get(`${api}/a`).subscribe({ error });
    reject(requests.expectOne(`${api}/a`));

    repository.revoke().subscribe();
    const pending = requests.expectOne(refresh);
    const logout = requests.expectOne(`${api}/auth/logout`);

    for (const { request } of [pending, logout]) {
      expect(request.withCredentials).toBe(true);
      expect(request.headers.get('X-XSRF-TOKEN')).toBe('session');
    }

    logout.flush(null, { status: 204, statusText: 'No Content' });
    expect(pending.cancelled).toBe(true);
    expect(state.currentSession()).toBe('unauthenticated');
  });
});
