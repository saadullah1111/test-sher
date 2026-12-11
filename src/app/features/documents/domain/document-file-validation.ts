const maxFileSize = 2 * 1024 * 1024;
const allowedTypes: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export function getDocumentFileError(file: File): string | undefined {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  const expectedMimeType = allowedTypes[extension];

  if (!expectedMimeType || file.type !== expectedMimeType) {
    return 'Choose a PDF, DOC, or DOCX file.';
  }

  if (file.size > maxFileSize) {
    return 'The file must be 2 MB or smaller.';
  }

  return undefined;
}
