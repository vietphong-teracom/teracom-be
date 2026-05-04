import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const UPLOADS_PERMISSIONS = [
  {
    name: 'uploads:create',
    resource: 'uploads',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/uploads',
    description: 'Upload files to storage',
  },
  {
    name: 'uploads:delete',
    resource: 'uploads',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/uploads',
    description: 'Delete files from storage',
  },
];
