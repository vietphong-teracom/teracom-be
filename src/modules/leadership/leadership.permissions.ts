import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const LEADERSHIP_PERMISSIONS = [
  {
    name: 'leadership:read',
    resource: 'leadership',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/leadership',
    description: 'List and view leadership members',
  },
  {
    name: 'leadership:create',
    resource: 'leadership',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/leadership',
    description: 'Create leadership members',
  },
  {
    name: 'leadership:update',
    resource: 'leadership',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/leadership/:id',
    description: 'Update leadership members',
  },
  {
    name: 'leadership:delete',
    resource: 'leadership',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/leadership/:id',
    description: 'Delete leadership members',
  },
];
