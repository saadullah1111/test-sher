import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { ConfirmPopupModule } from 'primeng/confirmpopup';

import { DocumentApiService } from '../../../../core/data-access/document-api.service';
import { EmployeeDocument, NewEmployeeDocument } from '../../../../core/models/document.model';
import { LoadingStateComponent } from '../../../../shared/components/loading-state/loading-state';
import { getDocumentFileError } from '../../domain/document-file-validation';

@Component({
  selector: 'app-employee-documents',
  imports: [ConfirmPopupModule, DatePipe, DecimalPipe, LoadingStateComponent],
  providers: [ConfirmationService],
  templateUrl: './employee-documents.html',
})
export class EmployeeDocumentsComponent implements OnChanges {
  private readonly destroyRef = inject(DestroyRef);
  private readonly documentApi = inject(DocumentApiService);
  private readonly confirmationService = inject(ConfirmationService);
  private loadSubscription: Subscription | undefined;
  private uploadSubscription: Subscription | undefined;
  private deleteSubscription: Subscription | undefined;

  @Input({ required: true }) employeeId!: number;

  documents: EmployeeDocument[] = [];
  selectedFile: File | null = null;
  loading = true;
  uploading = false;
  deletingDocumentId: number | null = null;
  errorMessage = '';
  feedbackMessage = '';
  feedbackIsError = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['employeeId']) {
      this.loadSubscription?.unsubscribe();
      this.uploadSubscription?.unsubscribe();
      this.deleteSubscription?.unsubscribe();
      this.uploading = false;
      this.deletingDocumentId = null;
      this.selectedFile = null;
      this.feedbackMessage = '';
      this.loadDocuments();
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) {
      return;
    }

    const validationError = getDocumentFileError(file);
    if (validationError) {
      this.selectedFile = null;
      this.showFeedback(validationError, true);
      return;
    }

    this.selectedFile = file;
    this.feedbackMessage = '';
  }

  removeSelectedFile(): void {
    this.selectedFile = null;
  }

  uploadDocument(): void {
    if (!this.selectedFile || this.uploading) {
      return;
    }

    const file = this.selectedFile;
    const document: NewEmployeeDocument = {
      employeeId: this.employeeId,
      fileName: file.name,
      size: file.size,
      mimeType: file.type,
      uploadedAt: new Date().toISOString(),
    };

    this.uploading = true;
    this.uploadSubscription = this.documentApi
      .createDocument(document)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (createdDocument) => {
          this.documents = [...this.documents, createdDocument];
          this.selectedFile = null;
          this.uploading = false;
          this.showFeedback('Document metadata saved successfully.', false);
        },
        error: (error: unknown) => {
          this.uploading = false;
          this.showFeedback(this.getErrorMessage(error), true);
        },
      });
  }

  deleteDocument(document: EmployeeDocument): void {
    if (this.deletingDocumentId !== null) {
      return;
    }

    this.deletingDocumentId = document.id;
    this.deleteSubscription = this.documentApi
      .deleteDocument(document.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.documents = this.documents.filter((item) => item.id !== document.id);
          this.deletingDocumentId = null;
          this.showFeedback('Document deleted successfully.', false);
        },
        error: (error: unknown) => {
          this.deletingDocumentId = null;
          this.showFeedback(this.getErrorMessage(error), true);
        },
      });
  }

  confirmDelete(event: MouseEvent, document: EmployeeDocument): void {
    this.confirmationService.confirm({
      target: event.currentTarget ?? undefined,
      message: `Delete ${document.fileName}?`,
      header: 'Confirm deletion',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Delete',
      rejectLabel: 'Cancel',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => this.deleteDocument(document),
    });
  }

  retryLoading(): void {
    this.loadDocuments();
  }

  private loadDocuments(): void {
    this.loadSubscription?.unsubscribe();
    this.loading = true;
    this.errorMessage = '';
    this.documents = [];

    this.loadSubscription = this.documentApi
      .getForEmployee(this.employeeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (documents) => {
          this.documents = documents;
          this.loading = false;
        },
        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage(error);
          this.loading = false;
        },
      });
  }

  private showFeedback(message: string, isError: boolean): void {
    this.feedbackMessage = message;
    this.feedbackIsError = isError;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse || error instanceof Error) {
      return `Documents could not be updated: ${error.message}`;
    }

    return 'Documents could not be updated because of an unexpected error.';
  }
}
