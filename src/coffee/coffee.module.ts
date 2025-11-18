import { Module } from '@nestjs/common';
import { CoffeeController } from './coffee.controller';
import { CoffeeService } from './coffee.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coffee } from './entities/coffee.entity';
import { Theme } from './entities/theme.entity';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [TypeOrmModule.forFeature([Coffee, Theme])],
  controllers: [CoffeeController],
  providers: [CoffeeService, JwtService],
})
export class CoffeeModule {}
