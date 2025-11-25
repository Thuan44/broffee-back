import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserService } from './user.service';
import { AuthGuard } from '../auth/auth.guard';
import { UUID } from 'crypto';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateMeDto } from './dtos/update-me.dto';
import { UserQueryParamsDto } from './dtos/user-query-params.dto';
import { UserStatsDto } from './dtos/user-stats.dto';

@Controller('users')
@UseGuards(RolesGuard)
@UseGuards(AuthGuard)
export class UserController {
  constructor(private userService: UserService) {}

  @Get('/me')
  async getMe(@Req() req): Promise<User> {
    return await this.userService.findOne(req.user.sub);
  }

  @Patch('/me')
  async updateMe(@Body() updateMeDto: UpdateMeDto, @Req() req): Promise<User> {
    return await this.userService.update(req.user.sub, updateMeDto, false);
  }

  @Delete('/me')
  async deleteMyAccount(@Req() req): Promise<void> {
    await this.userService.delete(req.user.sub);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return await this.userService.create(createUserDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async findAllUsers(@Query() userQueryParamsDto: UserQueryParamsDto): Promise<{
    data: User[];
    total: number;
    page: number;
    limit: number;
  }> {
    return await this.userService.findAll(userQueryParamsDto);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  async findOneUser(@Param('id', ParseUUIDPipe) id: UUID): Promise<User> {
    return await this.userService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  async updateUser(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return await this.userService.update(id, updateUserDto, true);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteUser(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    await this.userService.delete(id);
  }

  @Get('connected/:userId')
  async findConnectedUsers(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<User[]> {
    return await this.userService.findConnectedUsers(userId);
  }

  @Get('friends/:userId')
  async findAllFriends(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<User[]> {
    return await this.userService.findAllFriends(userId);
  }

  @Get('/stats/:userId')
  async getUserStats(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<UserStatsDto> {
    return await this.userService.getUserStats(userId);
  }

  @Post('friends/:userId')
  async addFriend(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body('friendUsername') friendUsername: string,
  ): Promise<User> {
    return await this.userService.createFriend(userId, friendUsername);
  }
}
