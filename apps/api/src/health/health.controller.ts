import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@spl/contracts';
import { Public } from '../auth/auth.decorators.js';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check(): HealthResponse {
    return { status: 'ok' };
  }
}
