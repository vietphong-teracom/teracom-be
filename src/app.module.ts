import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { AnyExceptionFilter } from './filters/any-exception.filter';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { PermissionGuard } from './modules/auth/guards/permission.guard';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { ArticleModule } from './modules/articles/article.module';
import { LeadershipModule } from './modules/leadership/leadership.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { CareersModule } from './modules/careers/careers.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { PartnersModule } from './modules/partners/partners.module';
import { ProductModule } from './modules/products/product.module';
import { CertificationsModule } from './modules/certifications/certifications.module';
import { SitesModule } from './modules/sites/sites.module';
import { SiteAccessGuard } from './modules/sites/guards/site-access.guard';
import { SiteResolverMiddleware } from './middlewares/site-resolver.middleware';
import { BannersModule } from './modules/banners/banners.module';
import { AchievementsModule } from './modules/achievements/achievements.module';
import { PageSectionsModule } from './modules/page-sections/page-sections.module';
import { AboutUsModule } from './modules/about-us/about-us.module';
import { ServiceSectionsModule } from './modules/service-sections/service-sections.module';
import { ServicesModule } from './modules/services/services.module';
import { CompanyProfilesModule } from './modules/company-profiles/company-profiles.module';
import { BranchesModule } from './modules/branches/branches.module';
import { DomainsModule } from './modules/domains/domains.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    ArticleModule,
    LeadershipModule,
    ContactsModule,
    CareersModule,
    UploadsModule,
    PartnersModule,
    ProductModule,
    CertificationsModule,
    SitesModule,
    BannersModule,
    AchievementsModule,
    PageSectionsModule,
    AboutUsModule,
    ServiceSectionsModule,
    ServicesModule,
    CompanyProfilesModule,
    BranchesModule,
    DomainsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: AnyExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: SiteAccessGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(SiteResolverMiddleware).forRoutes('*');
  }
}
