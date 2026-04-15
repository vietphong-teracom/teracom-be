import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** Inject the authenticated user from req.user into a controller parameter. */
export const UserProfile = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
