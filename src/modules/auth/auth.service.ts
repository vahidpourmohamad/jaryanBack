import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.is_enabled === false) {
      throw new UnauthorizedException('حساب کاربری غیرفعال است');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password_hash, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user: any = await this.validateUser(loginDto.email, loginDto.password);

    // ─── اگر توزیع‌کننده است، اطلاعات توزیع‌کننده را بارگذاری کن
    let distributor: any = null;
    if (user.user_type === 'distributor') {
      if (!user.global_distributor_id) {
        throw new UnauthorizedException('حساب توزیع‌کننده ناقص است');
      }
      const rows = await this.dataSource.query(
        `SELECT id, code, name, is_verified, is_enabled
         FROM global_distributors
         WHERE id = $1`,
        [user.global_distributor_id],
      );
      if (!rows.length || !rows[0].is_enabled) {
        throw new UnauthorizedException('توزیع‌کننده غیرفعال است');
      }
      distributor = rows[0];
    }

    const payload: any = {
      sub: user.id,
      email: user.email,
      name: user.name,
      user_type: user.user_type || 'company',
      companyIds: user.user_type === 'distributor' ? [] : (user.company_ids || []),
    };
    if (distributor) {
      payload.distributor_id = distributor.id;
    }

    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: {
        ...user,
        user_type: user.user_type || 'company',
        ...(distributor ? { distributor } : {}),
      },
    };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refresh_token } = refreshTokenDto;
    try {
      const payload = this.jwtService.verify(refresh_token);
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }

      const user: any = await this.usersService.findById(payload.sub);

      const newPayload: any = {
        sub: user.id,
        email: user.email,
        name: user.name,
        user_type: user.user_type || 'company',
        companyIds: [],
      };
      if (user.user_type === 'distributor' && user.global_distributor_id) {
        newPayload.distributor_id = user.global_distributor_id;
      }

      const newAccessToken = this.jwtService.sign(newPayload, {
        expiresIn: '7d',
      });

      return { access_token: newAccessToken, expires_in: 3600 };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: string, companyId: string) {
    return this.usersService.findOne(userId, companyId);
  }

  async getDistributorProfile(userId: string) {
    const rows = await this.dataSource.query(
      `SELECT u.id, u.name, u.email, u.user_type, u.global_distributor_id,
              gd.code AS distributor_code,
              gd.name AS distributor_name,
              gd.is_verified AS distributor_verified,
              gd.default_payment_terms,
              gd.default_shipping_type,
              gd.default_is_returnable,
              gd.default_return_percent,
              gd.default_min_order_amount,
              gd.policy_notes
       FROM users u
       LEFT JOIN global_distributors gd ON gd.id = u.global_distributor_id
       WHERE u.id = $1 AND u.is_enabled = true`,
      [userId],
    );
    if (!rows.length) throw new UnauthorizedException('کاربر یافت نشد');
    return rows[0];
  }
}