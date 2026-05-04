import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const PRODUCTS_PERMISSIONS = [
  {
    name: 'products:read',
    resource: 'products',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/products',
    description: 'List and view products',
  },
  {
    name: 'products:create',
    resource: 'products',
    action: PermissionAction.CREATE,
    httpMethod: HttpMethod.POST,
    pathPattern: '/api/v1/products',
    description: 'Create products',
  },
  {
    name: 'products:update',
    resource: 'products',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/products/:id',
    description: 'Update products',
  },
  {
    name: 'products:delete',
    resource: 'products',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/products/:id',
    description: 'Delete products',
  },
];
