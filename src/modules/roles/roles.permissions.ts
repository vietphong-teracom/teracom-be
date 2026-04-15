import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const ROLES_PERMISSIONS = [
  {
    name: 'roles:read',
    resource: 'roles',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/roles',
    description: 'List and view roles',
  },
  {
    name: 'roles:create',
    resource: 'roles',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/roles',
    description: 'Create new roles',
  },
  {
    name: 'roles:update',
    resource: 'roles',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/roles/:id',
    description: 'Update roles and assign permissions',
  },
  {
    name: 'roles:delete',
    resource: 'roles',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/roles/:id',
    description: 'Delete non-system roles',
  },
];
