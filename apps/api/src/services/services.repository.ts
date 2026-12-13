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
    id: 's-ac-repair',
    name: 'AC repair',
    description: 'Gas refill, leak fixing and servicing for split and window air conditioners.',
    priceCents: 350000,
    active: true,
  },
  {
    id: 's-plumbing',
    name: 'Plumbing',
    description: 'Leaking taps, blocked drains, geyser and pipe fitting by a vetted plumber.',
    priceCents: 250000,
    active: true,
  },
  {
    id: 's-home-cleaning',
    name: 'Home cleaning',
    description: 'Deep cleaning of rooms, kitchen and bathrooms with eco-friendly supplies.',
    priceCents: 600000,
    active: true,
  },
  {
    id: 's-electrician',
    name: 'Electrician',
    description: 'Wiring repairs, switchboards, fans and light fittings, safely done.',
    priceCents: 200000,
    active: true,
  },
  {
    id: 's-painting',
    name: 'Painting',
    description: 'Interior wall painting with a free colour consultation.',
    priceCents: 1500000,
    active: false,
  },
  {
    id: 's-pest-control',
    name: 'Pest control',
    description: 'Fumigation and treatment for cockroaches, termites and mosquitoes.',
    priceCents: 450000,
    active: true,
  },
  {
    id: 's-appliance-repair',
    name: 'Appliance repair',
    description: 'Repair for washing machines, refrigerators, microwaves and ovens.',
    priceCents: 300000,
    active: true,
  },
  {
    id: 's-car-wash',
    name: 'Car wash',
    description: 'Doorstep exterior wash and interior vacuuming for your car.',
    priceCents: 120000,
    active: true,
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
