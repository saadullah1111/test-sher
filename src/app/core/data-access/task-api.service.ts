import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getForEmployee(employeeId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.baseUrl}/tasks`, {
      params: { employeeId },
    });
  }
}
