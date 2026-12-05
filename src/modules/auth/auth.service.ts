import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,

  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password_hash, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      companyIds: user.company_ids || [],
    };

    return {
      access_token: this.jwtService.sign(payload),
      user:user
    };
  }
  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refresh_token } = refreshTokenDto;

    try {
      // اعتبارسنجی refresh token
      const payload = this.jwtService.verify(refresh_token);
      
      // بررسی type
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }


     const user =  await this.usersService.findById( payload.sub);
      // پیدا کردن کاربر
      // const user = await this.userRepository.findOne({
      //   where: { id: payload.sub, is_enabled: true },
      // });

      // if (!user || user.refresh_token !== refresh_token) {
      //   throw new UnauthorizedException('Invalid refresh token');
      // }

      // ایجاد access token جدید


      const newAccessToken = this.jwtService.sign(
        {
          sub: user.id,
          email: user.email,
          name: user.name,
         companyIds:  [],
        },
        {
          expiresIn: '7d',
        },
      );

      return {
        access_token: newAccessToken,
        expires_in: 3600,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
  async getProfile(userId: string, companyId: string) {
    return this.usersService.findOne(userId, companyId);
  }
}