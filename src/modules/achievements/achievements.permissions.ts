import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const ACHIEVEMENTS_PERMISSIONS = [
  {
    name: 'achievements:read',
    resource: 'achievements',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/achievements',
    description: 'List and view achievements',
  },
  {
    name: 'achievements:create',
    resource: 'achievements',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/achievements',
    description: 'Create achievements',
  },
  {
    name: 'achievements:update',
    resource: 'achievements',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/achievements/:id',
    description: 'Update achievements',
  },
  {
    name: 'achievements:delete',
    resource: 'achievements',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/achievements/:id',
    description: 'Delete achievements',
  },
];
