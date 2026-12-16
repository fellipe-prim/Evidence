import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { uniqueViolation } from '../common/utils/unique-violation';
import { User } from './entities/user.entity';

export interface UserCredentials {
  user: User;
  passwordHash: string | null;
}

const UNIQUE_MESSAGES: Record<string, string> = {
  uq_users_username: 'Este apelido já está em uso',
  uq_users_email: 'Este e-mail já está cadastrado',
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  findById(id: number): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
    if (!user) return null;

    const { passwordHash, ...rest } = user;
    return { user: rest as User, passwordHash };
  }

  createAccount(data: {
    username: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    return this.insertUser({ ...data, isGuest: false });
  }

  createGuest(username: string): Promise<User> {
    return this.insertUser({ username, isGuest: true });
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.users.update({ id }, { passwordHash });
  }

  private async insertUser(data: Partial<User>): Promise<User> {
    try {
      const { identifiers } = await this.users.insert(data);
      return await this.users.findOneByOrFail({
        id: identifiers[0].id as number,
      });
    } catch (error) {
      const constraint = uniqueViolation(error);
      if (constraint) {
        throw new ConflictException(
          UNIQUE_MESSAGES[constraint] ?? 'Dados já cadastrados',
        );
      }
      throw error;
    }
  }
}
