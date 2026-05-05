import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch, BranchTranslation } from './branches.entity';
import { BranchesService } from './branches.service';
import { BranchesController, PublicBranchesController } from './branches.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, BranchTranslation])],
  controllers: [BranchesController, PublicBranchesController],
  providers: [BranchesService],
  exports: [BranchesService],
})
export class BranchesModule {}
