import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const COMPANY_PROFILES_PERMISSIONS = [
  {
    name: 'company-profiles:read',
    resource: 'company-profiles',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/company-profiles',
    description: 'List and view company profiles',
  },
  {
    name: 'company-profiles:create',
    resource: 'company-profiles',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/company-profiles',
    description: 'Create company profiles',
  },
  {
    name: 'company-profiles:update',
    resource: 'company-profiles',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/company-profiles/:id',
    description: 'Update company profiles',
  },
  {
    name: 'company-profiles:delete',
    resource: 'company-profiles',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/company-profiles/:id',
    description: 'Delete company profiles',
  },
  {
    name: 'profile-download-logs:read',
    resource: 'profile-download-logs',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/company-profiles/download-logs',
    description: 'View profile download request logs',
  },
];
