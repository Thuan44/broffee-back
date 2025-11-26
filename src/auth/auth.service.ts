import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { Repository } from 'typeorm';
import { UserService } from '../user/user.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(PasswordResetToken)
    private tokenRepository: Repository<PasswordResetToken>,
    private jwtService: JwtService,
    private userService: UserService,
  ) {}

  async login(loginDto: LoginDto): Promise<{
    access_token: string;
    user: { id: string; username: string; email: string; roles: UserRole };
  }> {
    const { username, password } = loginDto;
    const user = await this.userRepository.findOne({
      where: { username },
      select: ['id', 'username', 'email', 'roles', 'password'],
    });

    if (!user || !(await user.comparePassword(password))) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload = {
      sub: user.id,
      username: user.username,
      roles: user.roles,
    };

    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: user.roles,
      },
    };
  }

  async generatePasswordToken(userId: string): Promise<string> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // generate token + hash
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = await bcrypt.hash(token, 10);

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const entity = this.tokenRepository.create({
      user,
      token_hash: tokenHash,
      expires_at: expiresAt,
      used_at: null,
    });

    await this.tokenRepository.save(entity);
    return token;
  }

  async register(registerDto: RegisterDto): Promise<{
    message: string;
    data: {
      access_token: string;
      user: { id: string; username: string; email: string; roles: UserRole };
    };
  }> {
    const { username, email } = registerDto;

    const existingUser = await this.userRepository.findOne({
      where: [{ username }, { email }],
    });
    if (existingUser) {
      throw new ConflictException('Email or username already in use.');
    }

    const user = await this.userService.create(registerDto);
    const payload = {
      sub: user.id,
      username: user.username,
      roles: user.roles,
    };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      message: 'User registered successfully.',
      data: {
        access_token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          roles: user.roles,
        },
      },
    };
  }
}
