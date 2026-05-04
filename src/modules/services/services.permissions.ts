import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const SERVICES_PERMISSIONS = [
  {
    name: 'services:read',
    resource: 'services',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/services',
    description: 'List and view services',
  },
  {
    name: 'services:create',
    resource: 'services',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/services',
    description: 'Create services',
  },
  {
    name: 'services:update',
    resource: 'services',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/services/:id',
    description: 'Update services',
  },
  {
    name: 'services:delete',
    resource: 'services',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/services/:id',
    description: 'Delete services',
  },
];
