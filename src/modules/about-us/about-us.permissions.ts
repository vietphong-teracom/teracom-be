import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const ABOUT_US_PERMISSIONS = [
  {
    name: 'about-us:read',
    resource: 'about-us',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/about-us',
    description: 'List and view about-us sections',
  },
  {
    name: 'about-us:create',
    resource: 'about-us',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/about-us',
    description: 'Create about-us sections',
  },
  {
    name: 'about-us:update',
    resource: 'about-us',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/about-us/:id',
    description: 'Update about-us sections',
  },
  {
    name: 'about-us:delete',
    resource: 'about-us',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/about-us/:id',
    description: 'Delete about-us sections',
  },
];
