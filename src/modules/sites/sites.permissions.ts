import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const SITES_PERMISSIONS = [
  {
    name: 'sites:read',
    resource: 'sites',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/sites',
    description: 'List and view sites',
  },
  {
    name: 'sites:create',
    resource: 'sites',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/sites',
    description: 'Create sites',
  },
  {
    name: 'sites:update',
    resource: 'sites',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/sites/:id',
    description: 'Update sites',
  },
  {
    name: 'sites:delete',
    resource: 'sites',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/sites/:id',
    description: 'Delete sites',
  },
];
