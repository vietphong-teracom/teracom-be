import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** Read the accept-language header and return 'vi' (default), 'en', or 'ja'. */
export const Language = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const lang = (request.headers['accept-language'] || 'vi').toLowerCase();
    if (lang.startsWith('en')) return 'en';
    if (lang.startsWith('ja')) return 'ja';
    return 'vi';
  },
);
