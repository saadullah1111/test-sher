import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { EmployeeDocument, NewEmployeeDocument } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly documentsUrl = `${this.baseUrl}/documents`;

  getForEmployee(employeeId: number): Observable<EmployeeDocument[]> {
    return this.http.get<EmployeeDocument[]>(this.documentsUrl, {
      params: { employeeId },
    });
  }

  createDocument(document: NewEmployeeDocument): Observable<EmployeeDocument> {
    return this.http.post<EmployeeDocument>(this.documentsUrl, document);
  }

  deleteDocument(id: number): Observable<void> {
    return this.http.delete<void>(`${this.documentsUrl}/${id}`);
  }
}
