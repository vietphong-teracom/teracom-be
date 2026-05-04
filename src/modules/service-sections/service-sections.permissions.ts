import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const SERVICE_SECTIONS_PERMISSIONS = [
  {
    name: 'service-sections:read',
    resource: 'service-sections',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/service-sections',
    description: 'List and view service sections',
  },
  {
    name: 'service-sections:create',
    resource: 'service-sections',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/service-sections',
    description: 'Create service sections',
  },
  {
    name: 'service-sections:update',
    resource: 'service-sections',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/service-sections/:id',
    description: 'Update service sections',
  },
  {
    name: 'service-sections:delete',
    resource: 'service-sections',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/service-sections/:id',
    description: 'Delete service sections',
  },
];
