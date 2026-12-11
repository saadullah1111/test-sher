import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../config/api.config';
import { EmployeeDocument, NewEmployeeDocument } from '../models/document.model';
import { DocumentApiService } from './document-api.service';

describe('DocumentApiService', () => {
  let service: DocumentApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DocumentApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://mock-api' },
      ],
    });

    service = TestBed.inject(DocumentApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('gets documents for an employee', () => {
    const documents: EmployeeDocument[] = [
      {
        id: 1,
        employeeId: 101,
        fileName: 'review.pdf',
        size: 10,
        mimeType: 'application/pdf',
        uploadedAt: '2026-09-30T00:00:00.000Z',
      },
    ];
    let result: EmployeeDocument[] | undefined;

    service.getForEmployee(101).subscribe((value) => (result = value));

    const request = httpTesting.expectOne('http://mock-api/documents?employeeId=101');
    expect(request.request.method).toBe('GET');
    request.flush(documents);
    expect(result).toEqual(documents);
  });

  it('creates document metadata', () => {
    const newDocument: NewEmployeeDocument = {
      employeeId: 101,
      fileName: 'review.pdf',
      size: 10,
      mimeType: 'application/pdf',
      uploadedAt: '2026-09-30T00:00:00.000Z',
    };
    const createdDocument: EmployeeDocument = { id: 1, ...newDocument };
    let result: EmployeeDocument | undefined;

    service.createDocument(newDocument).subscribe((value) => (result = value));

    const request = httpTesting.expectOne('http://mock-api/documents');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(newDocument);
    request.flush(createdDocument);
    expect(result).toEqual(createdDocument);
  });

  it('deletes a document by ID', () => {
    let completed = false;

    service.deleteDocument(1).subscribe(() => (completed = true));

    const request = httpTesting.expectOne('http://mock-api/documents/1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
    expect(completed).toBeTrue();
  });
});
