import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'mindurownbusiness',
    });
  }

  async validate(payload: any) {
    console.log('🔑 JWT payload:', payload);
  
    const user = await this.userRepo.findOne({ where: { id: payload.sub } });
    if (!user) {
      console.error('❌ No user found for ID:', payload.sub);
      throw new UnauthorizedException('User not found');
    }
  
    console.log('✅ Authenticated user:', user.email, 'role:', user.role);
  
    return user;
  }
}
