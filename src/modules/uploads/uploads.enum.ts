export enum UploadFolder {
  NEWS = 'news',
  CAREERS = 'careers',
  AVATARS = 'avatars',
  LEADERSHIP = 'leadership',
  PARTNERS = 'partners',
  CONTACTS = 'contacts',
  GENERAL = 'general',
}

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
];

export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export const ALLOWED_ALL_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_DOCUMENT_TYPES,
];

/**
 * Các folder được phép đọc công khai (không cần auth).
 * careers/ và contacts/ giữ private vì chứa CV và form đính kèm.
 */
export const PUBLIC_FOLDERS: UploadFolder[] = [
  UploadFolder.NEWS,
  UploadFolder.AVATARS,
  UploadFolder.LEADERSHIP,
  UploadFolder.PARTNERS,
  UploadFolder.GENERAL,
];
