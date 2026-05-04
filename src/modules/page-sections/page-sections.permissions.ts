import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const PAGE_SECTIONS_PERMISSIONS = [
  {
    name: 'home-sections:read',
    resource: 'home-sections',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/home-sections',
    description: 'List and view home sections',
  },
  {
    name: 'home-sections:create',
    resource: 'home-sections',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/home-sections',
    description: 'Create home sections',
  },
  {
    name: 'home-sections:update',
    resource: 'home-sections',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/home-sections/:id',
    description: 'Update home sections',
  },
  {
    name: 'home-sections:delete',
    resource: 'home-sections',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/home-sections/:id',
    description: 'Delete home sections',
  },
];
