import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Contact } from './contacts.entity';
import { ContactFilterDto, CreateContactDto, UpdateContactDto } from './contacts.dto';

@Injectable()
export class ContactsService extends BaseService {
  constructor(
    @InjectRepository(Contact)
    private readonly repo: Repository<Contact>,
  ) {
    super();
  }

  async findAll(filter: ContactFilterDto, siteId: number): Promise<PaginationResponseDto<Contact>> {
    const query = this.repo
      .createQueryBuilder('c')
      .where('c.siteId = :siteId', { siteId })
      .andWhere('c.deleted_at IS NULL');

    if (filter.isRead !== undefined) {
      query.andWhere('c.is_read = :isRead', { isRead: filter.isRead });
    }
    if (filter.search) {
      query.andWhere(
        '(c.name ILIKE :search OR c.email ILIKE :search OR c.phone ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('c.created_at', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Contact> {
    const contact = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!contact) {
      throw new NotFoundException(transMessage(lang, 'CONTACTS.NOT_FOUND'));
    }
    return contact;
  }

  async create(dto: CreateContactDto, siteId: number): Promise<Contact> {
    const contact = this.repo.create({ ...dto, siteId });
    return this.repo.save(contact);
  }

  async update(id: number, dto: UpdateContactDto, lang: string, siteId: number): Promise<Contact> {
    const contact = await this.findOne(id, lang, siteId);
    Object.assign(contact, dto);
    return this.repo.save(contact);
  }

  async markAsRead(id: number, lang: string, siteId: number): Promise<Contact> {
    const contact = await this.findOne(id, lang, siteId);
    contact.isRead = true;
    return this.repo.save(contact);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    await this.findOne(id, lang, siteId);
    await this.repo.softDelete(id);
  }
}
