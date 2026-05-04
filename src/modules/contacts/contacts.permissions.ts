import { PermissionAction, HttpMethod } from '../permissions/permissions.enum';

export const CONTACTS_PERMISSIONS = [
  {
    name: 'contacts:read',
    resource: 'contacts',
    action: PermissionAction.READ,
    httpMethod: HttpMethod.GET,
    pathPattern: '/api/v1/contacts',
    description: 'View contact form submissions',
  },
  {
    name: 'contacts:update',
    resource: 'contacts',
    action: PermissionAction.UPDATE,
    httpMethod: HttpMethod.PATCH,
    pathPattern: '/api/v1/contacts/:id',
    description: 'Update contact status / mark as read',
  },
  {
    name: 'contacts:delete',
    resource: 'contacts',
    action: PermissionAction.DELETE,
    httpMethod: HttpMethod.DELETE,
    pathPattern: '/api/v1/contacts/:id',
    description: 'Delete contact submissions',
  },
];
