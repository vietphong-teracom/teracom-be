import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const DOMAINS_PERMISSIONS = [
  {
    name: 'domains:read',
    resource: 'domains',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/domains',
    description: 'List and view domains',
  },
  {
    name: 'domains:create',
    resource: 'domains',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/domains',
    description: 'Create domains',
  },
  {
    name: 'domains:update',
    resource: 'domains',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/domains/:id',
    description: 'Update domains',
  },
  {
    name: 'domains:delete',
    resource: 'domains',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/domains/:id',
    description: 'Delete domains',
  },
];
