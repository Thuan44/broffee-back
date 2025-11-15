import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Coffee } from './entities/coffee.entity';
import { Theme } from './entities/theme.entity';
import { CreateCoffeeParams } from './dtos/create-coffee-params.dto';
import { UpdateCoffeeParamsDto } from './dtos/update-coffee-params.dto';
import { In, Repository } from 'typeorm';

@Injectable()
export class CoffeeService {
  constructor(
    @InjectRepository(Coffee) private coffeeRespository: Repository<Coffee>,
    @InjectRepository(Theme) private themeRepository: Repository<Theme>,
  ) {}

  async findAll(): Promise<Coffee[]> {
    try {
      return await this.coffeeRespository.find();
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number): Promise<Coffee> {
    try {
      return await this.coffeeRespository.findOneOrFail({ where: { id } });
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
        newCoffee.themes = themes;
      }

      return await this.coffeeRespository.save(newCoffee);
    } catch (error) {
      throw error;
    }
  }

  async update(
    id: number,
    coffeeDetails: UpdateCoffeeParamsDto,
  ): Promise<Coffee> {
    try {
      const { theme_ids, ...coffeeData } = coffeeDetails;
      const coffee = await this.coffeeRespository.findOneOrFail({
        where: { id },
        relations: ['themes'],
      });

      if (theme_ids !== undefined) {
        if (theme_ids.length > 0) {
          const themes = await this.themeRepository.findBy({
            id: In(theme_ids),
          });
          coffee.themes = themes;
        } else {
          coffee.themes = [];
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
}
