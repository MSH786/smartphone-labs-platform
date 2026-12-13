import { Controller, Get } from '@nestjs/common';
import type { Service } from '@spl/contracts';
import { ServicesRepository } from './services.repository.js';

@Controller('services')
export class ServicesController {
  constructor(private readonly services: ServicesRepository) {}

  /** Any signed-in user can browse active services. */
  @Get()
  async listActive(): Promise<Service[]> {
    return (await this.services.findAll()).filter((s) => s.active);
  }
}
