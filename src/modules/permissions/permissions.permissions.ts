import { PermissionAction, HttpMethod } from './permissions.enum';

export const PERMISSIONS_PERMISSIONS = [
  {
    name: 'permissions:read',
    resource: 'permissions',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/permissions',
    description: 'List and view permissions',
  },
  {
    name: 'permissions:create',
    resource: 'permissions',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/permissions',
    description: 'Create new permissions',
  },
  {
    name: 'permissions:update',
    resource: 'permissions',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/permissions/:id',
    description: 'Update permissions',
  },
  {
    name: 'permissions:delete',
    resource: 'permissions',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/permissions/:id',
    description: 'Delete permissions',
  },
];
