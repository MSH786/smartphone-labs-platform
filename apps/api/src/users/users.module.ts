import { Module } from '@nestjs/common';
import { InMemoryUsersRepository, UsersRepository } from './users.repository.js';

@Module({
  providers: [{ provide: UsersRepository, useClass: InMemoryUsersRepository }],
  exports: [UsersRepository],
})
export class UsersModule {}
