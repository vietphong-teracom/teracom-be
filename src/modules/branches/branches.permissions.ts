import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const BRANCHES_PERMISSIONS = [
  {
    name: 'branches:read',
    resource: 'branches',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/branches',
    description: 'List and view branches',
  },
  {
    name: 'branches:create',
    resource: 'branches',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/branches',
    description: 'Create branches',
  },
  {
    name: 'branches:update',
    resource: 'branches',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/branches/:id',
    description: 'Update branches',
  },
  {
    name: 'branches:delete',
    resource: 'branches',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/branches/:id',
    description: 'Delete branches',
  },
];
