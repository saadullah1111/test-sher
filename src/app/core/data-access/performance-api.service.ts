import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { Performance } from '../models/performance.model';

@Injectable({ providedIn: 'root' })
export class PerformanceApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getAllPerformance(): Observable<Performance[]> {
    return this.http.get<Performance[]>(`${this.baseUrl}/performance`);
  }

  getForEmployee(employeeId: number): Observable<Performance[]> {
    return this.http.get<Performance[]>(`${this.baseUrl}/performance`, {
      params: { employeeId },
    });
  }
}
