import { Injectable } from '@nestjs/common';
import type { Service, UpsertServiceRequest } from '@spl/contracts';
import { randomUUID } from 'node:crypto';

/** Storage interface. Swap the in-memory class for a PostgreSQL one without touching controllers. */
export abstract class ServicesRepository {
  abstract findAll(): Promise<Service[]>;
  abstract findById(id: string): Promise<Service | undefined>;
  abstract create(input: UpsertServiceRequest): Promise<Service>;
  abstract update(id: string, input: UpsertServiceRequest): Promise<Service | undefined>;
}

export const SEED_SERVICES: Service[] = [
  {
    id: 's-screen',
    name: 'Screen repair',
    description: 'Replace a cracked or unresponsive screen.',
    priceCents: 8999,
    active: true,
  },
  {
    id: 's-battery',
    name: 'Battery replacement',
    description: 'New battery, same-day for most models.',
    priceCents: 4999,
    active: true,
  },
  {
    id: 's-diagnostic',
    name: 'Device diagnostic',
    description: 'Full hardware and software health check.',
    priceCents: 1999,
    active: true,
  },
  {
    id: 's-data',
    name: 'Data transfer',
    description: 'Move photos, contacts and apps to a new phone.',
    priceCents: 2999,
    active: false,
  },
];

@Injectable()
export class InMemoryServicesRepository extends ServicesRepository {
  private readonly services = SEED_SERVICES.map((s) => ({ ...s }));

  async findAll() {
    return this.services.map((s) => ({ ...s }));
  }

  async findById(id: string) {
    const found = this.services.find((s) => s.id === id);
    return found ? { ...found } : undefined;
  }

  async create(input: UpsertServiceRequest) {
    const service: Service = { id: `s-${randomUUID().slice(0, 8)}`, ...input };
    this.services.push(service);
    return { ...service };
  }

  async update(id: string, input: UpsertServiceRequest) {
    const index = this.services.findIndex((s) => s.id === id);
    if (index === -1) return undefined;
    const updated: Service = { id, ...input };
    this.services[index] = updated;
    return { ...updated };
  }
}
