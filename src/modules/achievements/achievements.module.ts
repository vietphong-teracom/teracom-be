import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Achievement, AchievementTranslation } from './achievements.entity';
import { AchievementsService } from './achievements.service';
import { AchievementsController, PublicAchievementsController } from './achievements.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Achievement, AchievementTranslation]),
  ],
  controllers: [AchievementsController, PublicAchievementsController],
  providers: [AchievementsService],
  exports: [AchievementsService],
})
export class AchievementsModule {}
