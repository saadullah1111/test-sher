import { getDocumentFileError } from './document-file-validation';

describe('getDocumentFileError', () => {
  it('accepts supported document formats up to 2 MB', () => {
    const pdf = new File(['pdf'], 'review.pdf', { type: 'application/pdf' });
    const doc = new File(['doc'], 'review.doc', { type: 'application/msword' });
    const docx = new File(['docx'], 'review.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    expect(getDocumentFileError(pdf)).toBeUndefined();
    expect(getDocumentFileError(doc)).toBeUndefined();
    expect(getDocumentFileError(docx)).toBeUndefined();
  });

  it('rejects unsupported extensions and mismatched MIME types', () => {
    const unsupported = new File(['data'], 'review.txt', { type: 'text/plain' });
    const mismatched = new File(['data'], 'review.pdf', { type: 'text/plain' });

    expect(getDocumentFileError(unsupported)).toBe('Choose a PDF, DOC, or DOCX file.');
    expect(getDocumentFileError(mismatched)).toBe('Choose a PDF, DOC, or DOCX file.');
  });

  it('rejects files larger than 2 MB', () => {
    const largeFile = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'review.pdf', {
      type: 'application/pdf',
    });

    expect(getDocumentFileError(largeFile)).toBe('The file must be 2 MB or smaller.');
  });
});
