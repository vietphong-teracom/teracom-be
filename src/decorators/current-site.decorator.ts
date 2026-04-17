import { BadRequestException, createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Inject siteId từ req.siteId (được gán bởi SiteResolverMiddleware).
 * Throw BadRequestException nếu header X-Site-ID không được cung cấp.
 */
export const CurrentSite = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): number => {
    const request = ctx.switchToHttp().getRequest();
    const siteId = request['siteId'];
    if (siteId === null || siteId === undefined) {
      throw new BadRequestException('X-Site-ID header is required');
    }
    return siteId as number;
  },
);

/**
 * Variant optional — trả về null nếu không có header X-Site-ID.
 */
export const CurrentSiteOptional = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): number | null => {
    const request = ctx.switchToHttp().getRequest();
    return (request['siteId'] as number) ?? null;
  },
);
