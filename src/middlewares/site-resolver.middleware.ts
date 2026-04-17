import {
  BadRequestException,
  Injectable,
  NestMiddleware,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request, Response, NextFunction } from 'express';
import { Site } from '../modules/sites/sites.entity';

@Injectable()
export class SiteResolverMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Site)
    private readonly siteRepo: Repository<Site>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const header = req.headers['x-site-id'];

    if (!header) {
      req['siteId'] = null;
      return next();
    }

    const siteId = parseInt(header as string, 10);
    if (isNaN(siteId)) {
      throw new BadRequestException('X-Site-ID header must be a valid integer');
    }

    const site = await this.siteRepo.findOne({
      where: { id: siteId, isActive: true },
      select: ['id'],
    });

    if (!site) {
      throw new NotFoundException(`Site ${siteId} not found or inactive`);
    }

    req['siteId'] = siteId;
    next();
  }
}
