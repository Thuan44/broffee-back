import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Coffee } from './entities/coffee.entity';
import { Theme } from './entities/theme.entity';
import { CreateCoffeeParams } from './dtos/create-coffee-params.dto';
import { UpdateCoffeeParams } from './dtos/update-coffee-params.dto';
import { In, Repository } from 'typeorm';
import { CoffeeQueryParamsDto } from './dtos/coffee-query-params.dto';
import { CreateThemeDto } from './dtos/create-theme.dto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class CoffeeService {
  private supabase: SupabaseClient;
  private useLocal: boolean;

  constructor(
    @InjectRepository(Coffee) private coffeeRespository: Repository<Coffee>,
    @InjectRepository(Theme) private themeRepository: Repository<Theme>,
  ) {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY,
    );
    this.useLocal = process.env.NODE_ENV !== 'production';
  }

  async findAll(): Promise<Coffee[]> {
    try {
      return await this.coffeeRespository.find({
        relations: ['theme'],
      });
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number): Promise<Coffee> {
    try {
      return await this.coffeeRespository.findOneOrFail({
        where: { id },
        relations: ['theme'],
      });
    } catch (error) {
      throw error;
    }
  }

  async findAllByUser(
    userId: string,
    coffeeQueryParamsDto?: CoffeeQueryParamsDto,
  ): Promise<{
    data: Coffee[];
    total: number;
    page: number;
    limit: number;
    available_themes: Theme[];
  }> {
    try {
      const {
        page = 1,
        limit = 8,
        search,
        themes,
        sortBy = 'created_at',
        sortOrder = 'DESC',
      } = coffeeQueryParamsDto || {};

      const qb = this.coffeeRespository.createQueryBuilder('coffee');

      if (themes) {
        qb.innerJoinAndSelect('coffee.theme', 'theme');
      } else {
        qb.leftJoinAndSelect('coffee.theme', 'theme');
      }

      qb.where(
        '(coffee.user_one_id = :userId OR coffee.user_two_id = :userId)',
        {
          userId,
        },
      );

      if (search) {
        qb.andWhere(
          '(LOWER(coffee.title) LIKE LOWER(:search) OR LOWER(coffee.location) LIKE LOWER(:search) OR LOWER(coffee.summary) LIKE LOWER(:search))',
          {
            search: `%${search.trim()}%`,
          },
        );
      }

      if (themes) {
        const themeSlugs = themes.split(',').map((slug) => slug.trim());
        qb.andWhere('theme.slug IN (:...themeSlugs)', { themeSlugs });
        qb.distinct(true);
      }

      qb.orderBy(`coffee.${sortBy}`, sortOrder);

      qb.skip((page - 1) * limit).take(limit);

      const [data, total] = await qb.getManyAndCount();

      const available_themes = await this.themeRepository
        .createQueryBuilder('theme')
        .innerJoin('theme.coffee', 'coffee')
        .where(
          '(coffee.user_one_id = :userId OR coffee.user_two_id = :userId)',
          { userId },
        )
        .distinct(true)
        .getMany();

      return {
        data,
        total,
        page,
        limit,
        available_themes,
      };
    } catch (error) {
      throw error;
    }
  }

  async create(coffeeDetails: CreateCoffeeParams): Promise<Coffee> {
    try {
      const { theme_ids, ...coffeeData } = coffeeDetails;
      const newCoffee = this.coffeeRespository.create({
        ...coffeeData,
        created_at: new Date(),
      });

      if (theme_ids && theme_ids.length > 0) {
        const themes = await this.themeRepository.findBy({
          id: In(theme_ids),
        });
        newCoffee.theme = themes;
      }

      return await this.coffeeRespository.save(newCoffee);
    } catch (error) {
      throw error;
    }
  }

  async update(id: number, coffeeDetails: UpdateCoffeeParams): Promise<Coffee> {
    try {
      const { theme_ids, ...coffeeData } = coffeeDetails;
      const coffee = await this.coffeeRespository.findOneOrFail({
        where: { id },
        relations: ['theme'],
      });

      if (theme_ids !== undefined) {
        if (theme_ids.length > 0) {
          const themes = await this.themeRepository.findBy({
            id: In(theme_ids),
          });
          coffee.theme = themes;
        } else {
          coffee.theme = [];
        }
      }

      Object.assign(coffee, coffeeData);
      return await this.coffeeRespository.save(coffee);
    } catch (error) {
      throw error;
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await this.coffeeRespository.delete({ id });
    } catch (error) {
      throw error;
    }
  }

  async findAllThemes(userId: string): Promise<Theme[]> {
    try {
      const data = await this.themeRepository
        .createQueryBuilder('theme')
        .innerJoin('theme.coffee', 'coffee')
        .where(
          '(coffee.user_one_id = :userId OR coffee.user_two_id = :userId)',
          { userId },
        )
        .distinct(true)
        .orderBy('theme.name', 'ASC')
        .getMany();
      return await this.themeRepository
        .createQueryBuilder('theme')
        .innerJoin('theme.coffee', 'coffee')
        .where(
          '(coffee.user_one_id = :userId OR coffee.user_two_id = :userId)',
          { userId },
        )
        .distinct(true)
        .orderBy('theme.name', 'ASC')
        .getMany();
    } catch (error) {
      throw error;
    }
  }

  async findAllImagesByUser(userId: string): Promise<string[]> {
    const rows = await this.coffeeRespository
      .createQueryBuilder('coffee')
      .select('coffee.image', 'image')
      .where('coffee.user_one_id = :userId OR coffee.user_two_id = :userId', {
        userId,
      })
      .andWhere("coffee.image IS NOT NULL AND coffee.image <> ''")
      .groupBy('coffee.image')
      .getRawMany();

    return rows.map(({ image }) => image);
  }

  async uploadToSupabase(file: Express.Multer.File): Promise<string> {
    if (this.useLocal) {
      const fs = require('fs');
      const path = `uploads/coffees/${Date.now()}-${file.originalname}`;
      fs.writeFileSync(path, file.buffer);
      return path;
    } else {
      const filepath = `coffees/${Date.now()}-${file.originalname}`;
      const { data, error } = await this.supabase.storage
        .from('coffee-images')
        .upload(filepath, file.buffer, {
          contentType: file.mimetype,
          upsert: false,
        });

      if (error) throw error;

      return this.supabase.storage.from('coffee-images').getPublicUrl(filepath)
        .data.publicUrl;
    }
  }

  async createTheme(themeDetails: CreateThemeDto): Promise<Theme> {
    try {
      const { name, slug } = themeDetails;

      // If a theme with same slug already exists, return it (idempotent)
      const existing = await this.themeRepository.findOneBy({ slug });
      if (existing) return existing;

      const newTheme = this.themeRepository.create({ name, slug });
      return await this.themeRepository.save(newTheme);
    } catch (error) {
      throw error;
    }
  }
}
