import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: Transporter;

  constructor(private configService: ConfigService) {
    const isDevelopment = this.configService.get<string>('ENV') !== 'production';
    
    this.transporter = nodemailer.createTransport({
      host: isDevelopment 
        ? this.configService.get<string>('MAILDEV_HOST', 'localhost')
        : this.configService.get<string>('SMTP_HOST'),
      port: isDevelopment
        ? this.configService.get<number>('MAILDEV_PORT', 1025)
        : this.configService.get<number>('SMTP_PORT', 587),
      secure: false,
      auth: isDevelopment ? undefined : {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    from?: string;
  }): Promise<void> {
    const from = options.from || this.configService.get<string>('EMAIL_FROM', 'noreply@broffee.com');
    
    await this.transporter.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
  }
}

