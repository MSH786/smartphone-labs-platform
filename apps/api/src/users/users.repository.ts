import { Injectable } from '@nestjs/common';
import type { Role, User } from '@spl/contracts';

/** Storage interface. Swap the in-memory class for a PostgreSQL one without touching controllers. */
export abstract class UsersRepository {
  abstract findAll(): Promise<User[]>;
  abstract findById(id: string): Promise<User | undefined>;
  abstract findByRole(role: Role): Promise<User[]>;
}

export const SEED_USERS: User[] = [
  { id: 'u-customer-1', name: 'Aisha Khan', role: 'customer' },
  { id: 'u-customer-2', name: 'Bilal Ahmed', role: 'customer' },
  { id: 'u-customer-3', name: 'Sana Malik', role: 'customer' },
  { id: 'u-partner-1', name: 'Omar Fix-It', role: 'partner' },
  { id: 'u-partner-2', name: 'Hamza Electric', role: 'partner' },
  { id: 'u-partner-3', name: 'Usman Home Care', role: 'partner' },
  { id: 'u-admin-1', name: 'Sam Admin', role: 'admin' },
];

@Injectable()
export class InMemoryUsersRepository extends UsersRepository {
  private readonly users = SEED_USERS.map((u) => ({ ...u }));

  async findAll() {
    return this.users.map((u) => ({ ...u }));
  }

  async findById(id: string) {
    const user = this.users.find((u) => u.id === id);
    return user ? { ...user } : undefined;
  }

  async findByRole(role: Role) {
    return this.users.filter((u) => u.role === role).map((u) => ({ ...u }));
  }
}
