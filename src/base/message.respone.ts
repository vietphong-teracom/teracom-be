import { AUTH_MESSAGE } from './message/auth.message';
import { COMMON_MESSAGE } from './message/common.message';
import { USERS_MESSAGE } from './message/users.message';
import { ROLES_MESSAGE } from './message/roles.message';
import { PERMISSIONS_MESSAGE } from './message/permissions.message';
import { ARTICLE_MESSAGE, ARTICLE_SECTIONS_MESSAGE } from './message/article.message';
import { CONTACTS_MESSAGE } from './message/contacts.message';
import { CAREERS_MESSAGE } from './message/careers.message';
import { LEADERSHIP_MESSAGE } from './message/leadership.message';
import { PARTNERS_MESSAGE } from './message/partners.message';
import { PRODUCTS_MESSAGE } from './message/products.message';
import { CERTIFICATIONS_MESSAGE } from './message/certifications.message';
import { SITES_MESSAGE } from './message/sites.message';
import { BANNERS_MESSAGE } from './message/banners.message';
import { ACHIEVEMENTS_MESSAGE } from './message/achievements.message';
import { PAGE_SECTIONS_MESSAGE } from './message/page-sections.message';
import { ABOUT_US_MESSAGE } from './message/about-us.message';
import { SERVICE_SECTIONS_MESSAGE, SERVICES_MESSAGE } from './message/services.message';
import { COMPANY_PROFILES_MESSAGE } from './message/company-profiles.message';
import { BRANCHES_MESSAGE } from './message/branches.message';
import { DOMAINS_MESSAGE } from './message/domains.message';
import { SOLUTION_SECTIONS_MESSAGE, SOLUTIONS_MESSAGE } from './message/solutions.message';

export const MESSAGE_KEYS = {
  AUTH: AUTH_MESSAGE,
  COMMON: COMMON_MESSAGE,
  USERS: USERS_MESSAGE,
  ROLES: ROLES_MESSAGE,
  PERMISSIONS: PERMISSIONS_MESSAGE,
  ARTICLE: ARTICLE_MESSAGE,
  ARTICLE_SECTIONS: ARTICLE_SECTIONS_MESSAGE,
  CONTACTS: CONTACTS_MESSAGE,
  CAREERS: CAREERS_MESSAGE,
  LEADERSHIP: LEADERSHIP_MESSAGE,
  PARTNERS: PARTNERS_MESSAGE,
  PRODUCTS: PRODUCTS_MESSAGE,
  CERTIFICATIONS: CERTIFICATIONS_MESSAGE,
  SITES: SITES_MESSAGE,
  BANNERS: BANNERS_MESSAGE,
  ACHIEVEMENTS: ACHIEVEMENTS_MESSAGE,
  PAGE_SECTIONS: PAGE_SECTIONS_MESSAGE,
  ABOUT_US: ABOUT_US_MESSAGE,
  SERVICE_SECTIONS: SERVICE_SECTIONS_MESSAGE,
  SERVICES: SERVICES_MESSAGE,
  COMPANY_PROFILES: COMPANY_PROFILES_MESSAGE,
  BRANCHES: BRANCHES_MESSAGE,
  DOMAINS: DOMAINS_MESSAGE,
  SOLUTION_SECTIONS: SOLUTION_SECTIONS_MESSAGE,
  SOLUTIONS: SOLUTIONS_MESSAGE,
};

export type MessageDomain = keyof typeof MESSAGE_KEYS;
