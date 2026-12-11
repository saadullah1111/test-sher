import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../config/api.config';
import { Performance } from '../models/performance.model';
import { PerformanceApiService } from './performance-api.service';

describe('PerformanceApiService', () => {
  let service: PerformanceApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PerformanceApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://mock-api' },
      ],
    });

    service = TestBed.inject(PerformanceApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('gets all performance records for dashboard calculations', () => {
    const records: Performance[] = [
      {
        id: 1,
        employeeId: 101,
        month: '2026-09',
        score: 90,
        tasksCompleted: 30,
        tasksPending: 2,
        lateSubmissions: 0,
      },
    ];
    let result: Performance[] | undefined;

    service.getAllPerformance().subscribe((value) => (result = value));

    const request = httpTesting.expectOne('http://mock-api/performance');
    expect(request.request.method).toBe('GET');
    request.flush(records);
    expect(result).toEqual(records);
  });
});
