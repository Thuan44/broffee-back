import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CreateCoffeeDto } from './dtos/create-coffee.dto';
import { UpdateCoffeeDto } from './dtos/update-coffee.dto';
import { CoffeeService } from './coffee.service';
import { CreateThemeDto } from './dtos/create-theme.dto';
import { Coffee } from './entities/coffee.entity';
import { CoffeeQueryParamsDto } from './dtos/coffee-query-params.dto';
import { Theme } from './entities/theme.entity';
import { AuthGuard } from 'src/auth/auth.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';
import { Roles } from 'src/common/decorators/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ParseFormDataPipe } from './pipes/ParseFormDataPipe.pipe';

@Controller('coffees')
@UseGuards(RolesGuard)
@UseGuards(AuthGuard)
export class CoffeeController {
  constructor(private coffeeService: CoffeeService) {}

  @Get()
  async findAllCoffees(): Promise<Coffee[]> {
    return await this.coffeeService.findAll();
  }

  @Get(':id')
  async findOneCoffee(@Param('id', ParseIntPipe) id: number): Promise<Coffee> {
    return await this.coffeeService.findOne(id);
  }

  @Get('user/:userId')
  async findAllByUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() coffeeQueryParamsDto?: CoffeeQueryParamsDto,
  ): Promise<{
    data: Coffee[];
    total: number;
    page: number;
  }> {
    return await this.coffeeService.findAllByUser(userId, coffeeQueryParamsDto);
  }

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async createCoffee(
    @UploadedFile() file: Express.Multer.File,
    @Body(new ParseFormDataPipe()) body: any,
  ): Promise<Coffee> {
    let imageUrl = null;

    if (file) {
      imageUrl = await this.coffeeService.uploadToSupabase(file);
    }
    return this.coffeeService.create({
      ...body,
      image: imageUrl,
    });
  }

  @Patch(':id')
  async updateCoffee(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCoffeeDto: UpdateCoffeeDto,
  ): Promise<Coffee> {
    return await this.coffeeService.update(id, updateCoffeeDto);
  }

  @Delete(':id')
  async deleteCoffee(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.coffeeService.delete(id);
  }

  @Get('themes/:userId')
  async findAllThemes(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<Theme[]> {
    return await this.coffeeService.findAllThemes(userId);
  }

  @Post('themes')
  @Roles(UserRole.ADMIN)
  async createTheme(@Body() createThemeDto: CreateThemeDto): Promise<Theme> {
    return await this.coffeeService.createTheme(createThemeDto);
  }

  @Get('images/:userId')
  async findImagesByUser(@Param('userId', ParseUUIDPipe) userId: string) {
    const images = await this.coffeeService.findAllImagesByUser(userId);
    return { data: images };
  }
}
