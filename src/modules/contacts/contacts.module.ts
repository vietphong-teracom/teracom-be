import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PageSectionsModule } from '../page-sections/page-sections.module';
import { Contact } from './contacts.entity';
import { ContactsService } from './contacts.service';
import { ContactsController, PublicContactsController } from './contacts.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Contact]), PageSectionsModule],
  controllers: [ContactsController, PublicContactsController],
  providers: [ContactsService],
  exports: [ContactsService],
})
export class ContactsModule {}
