import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Post,
} from '@nestjs/common';
import {
  APPS_BY_ROLE,
  DemoLoginRequestSchema,
  type DemoLoginRequest,
  type DemoLoginResponse,
  type User,
} from '@spl/contracts';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { UsersRepository } from '../users/users.repository.js';
import { Public } from './auth.decorators.js';
import { TokenService } from './token.service.js';

/** DEMO AUTH: pick a seeded user, get a token scoped to one app. No passwords. */
@Controller('auth')
export class AuthController {
  constructor(
    private readonly users: UsersRepository,
    private readonly tokens: TokenService,
  ) {}

  @Public()
  @Get('demo-users')
  listDemoUsers(): Promise<User[]> {
    return this.users.findAll();
  }

  @Public()
  @Post('demo-login')
  @HttpCode(200)
  async demoLogin(
    @Body(new ZodValidationPipe(DemoLoginRequestSchema)) body: DemoLoginRequest,
  ): Promise<DemoLoginResponse> {
    const user = await this.users.findById(body.userId);
    if (!user) throw new NotFoundException(`Unknown demo user: ${body.userId}`);

    if (!APPS_BY_ROLE[user.role].includes(body.app)) {
      throw new ForbiddenException(`A ${user.role} cannot sign in to ${body.app}`);
    }
    const scopes = [body.app];
    const token = this.tokens.sign({ sub: user.id, role: user.role, scopes });
    return { token, user, scopes };
  }
}
