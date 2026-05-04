import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const PARTNERS_PERMISSIONS = [
  {
    name: 'partners:read',
    resource: 'partners',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/partners',
    description: 'List and view partners',
  },
  {
    name: 'partners:create',
    resource: 'partners',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/partners',
    description: 'Create partners',
  },
  {
    name: 'partners:update',
    resource: 'partners',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/partners/:id',
    description: 'Update partners',
  },
  {
    name: 'partners:delete',
    resource: 'partners',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/partners/:id',
    description: 'Delete partners',
  },
];
