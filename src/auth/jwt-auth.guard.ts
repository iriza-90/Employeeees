import {
    Injectable,
    ExecutionContext,
    UnauthorizedException,
  } from '@nestjs/common';
  import { AuthGuard } from '@nestjs/passport';
  
  @Injectable()
  export class JwtAuthGuard extends AuthGuard('jwt') {
    canActivate(context: ExecutionContext) {
      console.log(' JwtAuthGuard triggered');
      return super.canActivate(context);
    }
  
    handleRequest(err, user, info, context: ExecutionContext) {
      const req = context.switchToHttp().getRequest();
  
    
      console.log('🔍 Incoming headers:', req.headers);
  
     
      if (req.headers['authorization']) {
        console.log(
          '🔑 Auth header received:',
          req.headers['authorization'],
        );
      } else {
        console.error('🚨 No Authorization header found at all!');
      }
  
      if (err || !user) {
        console.error('❌ JwtAuthGuard blocked request:', {
          err,
          user,
          info,
        });
        throw err || new UnauthorizedException('Unauthorized');
      }
  
      console.log('JwtAuthGuard passed, user:', user.email);
      return user;
    }
  }
  