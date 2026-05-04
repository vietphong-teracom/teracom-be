import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const BANNERS_PERMISSIONS = [
  {
    name: 'banners:read',
    resource: 'banners',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/banners',
    description: 'List and view banners',
  },
  {
    name: 'banners:create',
    resource: 'banners',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/banners',
    description: 'Create banners',
  },
  {
    name: 'banners:update',
    resource: 'banners',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/banners/:id',
    description: 'Update banners',
  },
  {
    name: 'banners:delete',
    resource: 'banners',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/banners/:id',
    description: 'Delete banners',
  },
];
