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
import { EmailService } from '../common/services/email.service';
import { TemplateService } from '../common/services/template.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(PasswordResetToken)
    private tokenRepository: Repository<PasswordResetToken>,
    private jwtService: JwtService,
    private userService: UserService,
    private emailService: EmailService,
    private templateService: TemplateService,
    private configService: ConfigService,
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

  async validatePasswordToken(token: string) {
    // fetch candidate tokens (not used and not expired) including token_hash
    const qb = this.tokenRepository.createQueryBuilder('prt');
    const candidates = await qb
      .leftJoinAndSelect('prt.user', 'user')
      .addSelect('prt.token_hash')
      .where('prt.used_at IS NULL')
      .andWhere('prt.expires_at > :now', { now: new Date().toISOString() })
      .getMany();

    for (const candidate of candidates) {
      // token_hash is selected explicitly above
      if (await bcrypt.compare(token, (candidate as any).token_hash)) {
        return candidate;
      }
    }

    throw new UnauthorizedException('Invalid or expired password reset token');
  }

  async consumePasswordToken(
    tokenEntity: PasswordResetToken,
  ): Promise<PasswordResetToken> {
    tokenEntity.used_at = new Date();
    return this.tokenRepository.save(tokenEntity);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const token = await this.generatePasswordToken(user.id);
    await this.sendResetLink(user.email, token);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokenEntity = await this.validatePasswordToken(token);
    const user = tokenEntity.user;
    
    user.password = newPassword;
    await this.userRepository.save(user);
    
    await this.consumePasswordToken(tokenEntity);
  }

  async sendResetLink(email: string, token: string): Promise<void> {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');
    const resetLink = `${appUrl}/reset-password?token=${token}`;
    
    const htmlContent = this.templateService.renderPasswordResetTemplate(resetLink);
    
    await this.emailService.sendEmail({
      to: email,
      subject: 'Réinitialisation de votre mot de passe - Broffee',
      html: htmlContent,
    });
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
