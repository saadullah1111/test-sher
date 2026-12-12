import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ApiError } from './api-error';
import { apiErrorInterceptor } from './api-error.interceptor';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  function failWith(status: number, statusText: string): ApiError {
    let caught: unknown;

    http.get('/employees').subscribe({ error: (error: unknown) => (caught = error) });

    const request = controller.expectOne('/employees');
    if (status === 0) {
      request.error(new ProgressEvent('error'));
    } else {
      request.flush(null, { status, statusText });
    }

    expect(caught).toBeInstanceOf(ApiError);
    return caught as ApiError;
  }

  it('turns an unreachable server into a readable ApiError', () => {
    const error = failWith(0, '');

    expect(error.status).toBe(0);
    expect(error.message).toContain('mock API is running');
  });

  it('maps 404 and server errors to readable messages', () => {
    expect(failWith(404, 'Not Found').message).toBe('The requested data was not found.');
    expect(failWith(500, 'Server Error').message).toBe(
      'The server had a problem. Please try again.',
    );
  });

  it('passes successful responses through unchanged', () => {
    let result: unknown;

    http.get('/employees').subscribe((value) => (result = value));
    controller.expectOne('/employees').flush([{ id: 1 }]);

    expect(result).toEqual([{ id: 1 }]);
  });
});
