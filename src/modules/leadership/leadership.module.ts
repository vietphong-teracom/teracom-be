import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Leadership, LeadershipTranslation } from './leadership.entity';
import { LeadershipService } from './leadership.service';
import { LeadershipController, PublicLeadershipController } from './leadership.controller';
import { PageSectionsModule } from '../page-sections/page-sections.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Leadership, LeadershipTranslation]),
    PageSectionsModule,
  ],
  controllers: [LeadershipController, PublicLeadershipController],
  providers: [LeadershipService],
  exports: [LeadershipService],
})
export class LeadershipModule {}
