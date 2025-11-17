import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dtos/create-user.dto';
import { UserQueryParamsDto } from './dtos/user-query-params.dto';
import { Coffee } from 'src/coffee/entities/coffee.entity';
import { UserStatsDto } from './dtos/user-stats.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Coffee) private coffeeRepository: Repository<Coffee>,
  ) {}

  async findAll(userQueryParamsDto: UserQueryParamsDto): Promise<{
    data: User[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 3,
      role,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = userQueryParamsDto;

    const qb = this.userRepository.createQueryBuilder('user');

    // **Filtrage**
    if (role) {
      qb.andWhere('user.roles = :role', { role });
    }

    if (search) {
      qb.andWhere('(user.username LIKE :search OR user.email LIKE :search)', {
        search: `%${search}%`,
      });
    }

    // **Tri**
    qb.orderBy(`user.${sortBy}`, sortOrder);

    // **Pagination**
    qb.skip((page - 1) * limit).take(limit);

    // Exécute la requête
    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    return user;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, username } = createUserDto;
    const existingUser = await this.userRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      throw new ConflictException('Email or username already in use.');
    }

    const newUser = this.userRepository.create({
      ...createUserDto,
    });
    return await this.userRepository.save(newUser);
  }

  async update(
    id: string,
    updateData: Partial<User>,
    isAdmin: Boolean,
  ): Promise<User> {
    if (!isAdmin && updateData.roles) {
      delete updateData.roles;
    }
    const result = await this.userRepository.update(id, {
      ...updateData,
      updated_at: new Date(),
    });

    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }

    return this.userRepository.findOne({ where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.userRepository.delete({ id });
  }

  async findConnectedUsers(userId: string): Promise<User[]> {
    try {
      const connectedUsers = await this.userRepository
        .createQueryBuilder('user')
        .innerJoin(
          'coffee',
          'coffee',
          '(coffee.user_one_id = :userId AND coffee.user_two_id = user.id) OR ' +
            '(coffee.user_two_id = :userId AND coffee.user_one_id = user.id)',
          { userId },
        )
        .where('user.id != :userId', { userId })
        .select(['user.id', 'user.username'])
        .distinct(true)
        .orderBy('user.username', 'ASC')
        .getMany();

      return connectedUsers;
    } catch (error) {
      throw error;
    }
  }

  async getUserStats(userId: string): Promise<UserStatsDto> {
    try {
      const durationExpression =
        'COALESCE(SUM(GREATEST(EXTRACT(EPOCH FROM (coffee.end_time::time - coffee.start_time::time)), 0)) / 3600.0, 0)';

      const stats = await this.coffeeRepository
        .createQueryBuilder('coffee')
        .leftJoin('coffee.themes', 'theme')
        .select('COUNT(DISTINCT coffee.id)', 'totalCoffees')
        .addSelect('COUNT(DISTINCT coffee.location)', 'distinctLocations')
        .addSelect(durationExpression, 'totalHours')
        .addSelect('COUNT(DISTINCT theme.id)', 'distinctThemes')
        .addSelect('COALESCE(AVG(coffee.rating), 0)', 'averageRating')
        .where(
          '(coffee.user_one_id = :userId OR coffee.user_two_id = :userId)',
          { userId },
        )
        .cache(false)
        .getRawOne();

      return {
        total_coffees: Number(stats?.totalCoffees) || 0,
        total_locations: Number(stats?.distinctLocations) || 0,
        total_hours_spent: Number(stats?.totalHours) || 0,
        total_themes: Number(stats?.distinctThemes) || 0,
        average_rating: Number(stats?.averageRating) || 0,
      };
    } catch (error) {
      throw error;
    }
  }
}
