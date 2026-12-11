import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ConfirmationService } from 'primeng/api';

import { DocumentApiService } from '../../../../core/data-access/document-api.service';
import { EmployeeDocumentsComponent } from './employee-documents';

describe('EmployeeDocumentsComponent', () => {
  let documentApi: jasmine.SpyObj<DocumentApiService>;

  beforeEach(async () => {
    documentApi = jasmine.createSpyObj<DocumentApiService>('DocumentApiService', [
      'getForEmployee',
      'createDocument',
      'deleteDocument',
    ]);
    documentApi.getForEmployee.and.returnValue(of([]));
    documentApi.createDocument.and.returnValue(
      of({
        id: 1,
        employeeId: 101,
        fileName: 'review.pdf',
        size: 3,
        mimeType: 'application/pdf',
        uploadedAt: '2026-09-30T00:00:00.000Z',
      }),
    );
    documentApi.deleteDocument.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [EmployeeDocumentsComponent],
      providers: [{ provide: DocumentApiService, useValue: documentApi }],
    }).compileComponents();
  });

  it('saves valid file metadata and deletes the saved document', () => {
    const fixture = TestBed.createComponent(EmployeeDocumentsComponent);
    fixture.componentRef.setInput('employeeId', 101);
    fixture.detectChanges();

    const file = new File(['pdf'], 'review.pdf', { type: 'application/pdf' });
    const fileInput = (fixture.nativeElement as HTMLElement).querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInput.files = transfer.files;
    fileInput.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const buttons = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
    buttons.find((button) => button.textContent?.includes('Save document'))?.click();
    fixture.detectChanges();

    expect(documentApi.createDocument).toHaveBeenCalledWith(
      jasmine.objectContaining({
        employeeId: 101,
        fileName: 'review.pdf',
        size: 3,
        mimeType: 'application/pdf',
      }),
    );
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Document metadata saved successfully.',
    );

    const confirmationService = fixture.debugElement.injector.get(ConfirmationService);
    const confirmSpy = spyOn(confirmationService, 'confirm').and.stub();
    const deleteButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((button) => button.textContent?.trim() === 'Delete');

    deleteButton?.click();
    fixture.detectChanges();

    expect(documentApi.deleteDocument).not.toHaveBeenCalled();
    const confirmation = confirmSpy.calls.mostRecent().args[0];
    expect(confirmation.header).toBe('Confirm deletion');
    expect(confirmation.message).toBe('Delete review.pdf?');
    expect(confirmation.acceptLabel).toBe('Delete');
    expect(confirmation.rejectLabel).toBe('Cancel');

    confirmation.accept?.();
    fixture.detectChanges();

    expect(documentApi.deleteDocument).toHaveBeenCalledWith(1);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No documents uploaded');
  });
});
