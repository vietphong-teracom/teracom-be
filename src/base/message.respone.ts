import { AUTH_MESSAGE } from './message/auth.message';
import { COMMON_MESSAGE } from './message/common.message';
import { USERS_MESSAGE } from './message/users.message';
import { ROLES_MESSAGE } from './message/roles.message';
import { PERMISSIONS_MESSAGE } from './message/permissions.message';
import { NEWS_MESSAGE } from './message/news.message';
import { CONTACTS_MESSAGE } from './message/contacts.message';
import { CAREERS_MESSAGE } from './message/careers.message';

export const MESSAGE_KEYS = {
  AUTH: AUTH_MESSAGE,
  COMMON: COMMON_MESSAGE,
  USERS: USERS_MESSAGE,
  ROLES: ROLES_MESSAGE,
  PERMISSIONS: PERMISSIONS_MESSAGE,
  NEWS: NEWS_MESSAGE,
  CONTACTS: CONTACTS_MESSAGE,
  CAREERS: CAREERS_MESSAGE,
};

export type MessageDomain = keyof typeof MESSAGE_KEYS;
