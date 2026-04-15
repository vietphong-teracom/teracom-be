import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const USERS_PERMISSIONS = [
  {
    name: 'users:read',
    resource: 'users',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/users',
    description: 'List and view users',
  },
  {
    name: 'users:create',
    resource: 'users',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/users',
    description: 'Create new users',
  },
  {
    name: 'users:update',
    resource: 'users',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/users/:id',
    description: 'Update users',
  },
  {
    name: 'users:delete',
    resource: 'users',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/users/:id',
    description: 'Delete users',
  },
];
