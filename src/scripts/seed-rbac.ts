/**
 * RBAC Seed Script
 *
 * Creates default permissions, roles and an admin user.
 * Safe to run multiple times — uses upsert logic.
 *
 * Usage:
 *   npm run db:seed
 */

import { DataSource } from 'typeorm';
import { join } from 'path';
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcrypt';

dotenv.config();

// ---- Import permission declarations from each module ----
import { USERS_PERMISSIONS } from '../modules/users/users.permissions';
import { ROLES_PERMISSIONS } from '../modules/roles/roles.permissions';
import { PERMISSIONS_PERMISSIONS } from '../modules/permissions/permissions.permissions';
import { ARTICLES_PERMISSIONS } from '../modules/articles/articles.permissions';
import { ABOUT_US_PERMISSIONS } from '../modules/about-us/about-us.permissions';
import { ACHIEVEMENTS_PERMISSIONS } from '../modules/achievements/achievements.permissions';
import { BANNERS_PERMISSIONS } from '../modules/banners/banners.permissions';
import { CAREERS_PERMISSIONS } from '../modules/careers/careers.permissions';
import { CERTIFICATIONS_PERMISSIONS } from '../modules/certifications/certifications.permissions';
import { CONTACTS_PERMISSIONS } from '../modules/contacts/contacts.permissions';
import { LEADERSHIP_PERMISSIONS } from '../modules/leadership/leadership.permissions';
import { PAGE_SECTIONS_PERMISSIONS } from '../modules/page-sections/page-sections.permissions';
import { PARTNERS_PERMISSIONS } from '../modules/partners/partners.permissions';
import { PRODUCTS_PERMISSIONS } from '../modules/products/products.permissions';
import { SERVICE_SECTIONS_PERMISSIONS } from '../modules/service-sections/service-sections.permissions';
import { SERVICES_PERMISSIONS } from '../modules/services/services.permissions';
import { SITES_PERMISSIONS } from '../modules/sites/sites.permissions';
import { UPLOADS_PERMISSIONS } from '../modules/uploads/uploads.permissions';
import { COMPANY_PROFILES_PERMISSIONS } from '../modules/company-profiles/company-profiles.permissions';
import { BRANCHES_PERMISSIONS } from '../modules/branches/branches.permissions';
import { DOMAINS_PERMISSIONS } from '../modules/domains/domains.permissions';

// ---- All permissions aggregated ----
const ALL_PERMISSIONS = [
  ...USERS_PERMISSIONS,
  ...ROLES_PERMISSIONS,
  ...PERMISSIONS_PERMISSIONS,
  ...ARTICLES_PERMISSIONS,
  ...ABOUT_US_PERMISSIONS,
  ...ACHIEVEMENTS_PERMISSIONS,
  ...BANNERS_PERMISSIONS,
  ...CAREERS_PERMISSIONS,
  ...CERTIFICATIONS_PERMISSIONS,
  ...CONTACTS_PERMISSIONS,
  ...LEADERSHIP_PERMISSIONS,
  ...PAGE_SECTIONS_PERMISSIONS,
  ...PARTNERS_PERMISSIONS,
  ...PRODUCTS_PERMISSIONS,
  ...SERVICE_SECTIONS_PERMISSIONS,
  ...SERVICES_PERMISSIONS,
  ...SITES_PERMISSIONS,
  ...UPLOADS_PERMISSIONS,
  ...COMPANY_PROFILES_PERMISSIONS,
  ...BRANCHES_PERMISSIONS,
  ...DOMAINS_PERMISSIONS,
];

// ---- Permissions excluded from the 'admin' role ----
const ADMIN_EXCLUDED = new Set([
  'roles:delete',
  'permissions:delete',
  'sites:delete',
  'users:delete',
]);

async function seed() {
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || '125.212.225.148',
    port: parseInt(process.env.DB_PORT || '5342', 10),
    database: process.env.DB_NAME || 'greentalk_claudebuild',
    username: process.env.DB_USERNAME || 'greentalk',
    password: process.env.DB_PASSWORD || '',
    entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
    synchronize: false,
    logging: false,
  });

  await ds.initialize();
  console.log('🌱 Database connected. Starting seed...');

  try {
    // ---- 1. Upsert permissions ----
    console.log(`  Seeding ${ALL_PERMISSIONS.length} permissions...`);
    const permRepo = ds.getRepository('permissions');

    for (const dto of ALL_PERMISSIONS) {
      const existing = await permRepo.findOne({
        where: { name: dto.name },
        withDeleted: true,
      });
      if (existing) {
        Object.assign(existing, dto, { deletedAt: null });
        await permRepo.save(existing);
      } else {
        await permRepo.save(permRepo.create(dto));
      }
    }

    const allPerms = await permRepo.find({ where: { deletedAt: null } });
    console.log(`  ✓ ${allPerms.length} permissions ready.`);

    // ---- 2. Upsert roles ----
    const roleRepo = ds.getRepository('roles');

    // super_admin — all permissions
    let superAdminRole = await roleRepo.findOne({
      where: { name: 'super_admin' },
      relations: ['permissions'],
      withDeleted: true,
    });
    if (!superAdminRole) {
      superAdminRole = roleRepo.create({
        name: 'super_admin',
        displayName: 'Super Administrator',
        description: 'Full access to all resources',
        isSystem: true,
        permissions: allPerms,
      });
    } else {
      superAdminRole.deletedAt = null;
      superAdminRole.isSystem = true;
      superAdminRole.permissions = allPerms;
    }
    await roleRepo.save(superAdminRole);
    console.log('  ✓ Role super_admin seeded.');

    // admin — all except excluded
    const adminPerms = allPerms.filter((p) => !ADMIN_EXCLUDED.has(p.name));
    let adminRole = await roleRepo.findOne({
      where: { name: 'admin' },
      relations: ['permissions'],
      withDeleted: true,
    });
    if (!adminRole) {
      adminRole = roleRepo.create({
        name: 'admin',
        displayName: 'Administrator',
        description: 'Administrative access with limited destructive operations',
        isSystem: true,
        permissions: adminPerms,
      });
    } else {
      adminRole.deletedAt = null;
      adminRole.isSystem = true;
      adminRole.permissions = adminPerms;
    }
    await roleRepo.save(adminRole);
    console.log('  ✓ Role admin seeded.');

    // ---- 3. Upsert default super_admin user ----
    const userRepo = ds.getRepository('users');
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@teracom.vn';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';

    let adminUser = await userRepo.findOne({
      where: { email: adminEmail },
      relations: ['roles'],
      withDeleted: true,
    });

    if (!adminUser) {
      adminUser = userRepo.create({
        email: adminEmail,
        password: await bcrypt.hash(adminPassword, 12),
        fullName: 'Super Admin',
        isActive: true,
        roles: [superAdminRole],
      });
      await userRepo.save(adminUser);
      console.log(`  ✓ Admin user created: ${adminEmail}`);
    } else {
      console.log(`  ℹ Admin user already exists: ${adminEmail} — skipped.`);
    }

    console.log('\n✅ Seed completed successfully!');
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    await ds.destroy();
  }
}

seed();
