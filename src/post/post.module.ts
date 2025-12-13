import { Module } from '@nestjs/common';
import * as redisStore from 'cache-manager-redis-store';
import { PostController } from './post.controller';
import { PostService } from './post.service';
import { RedisModule } from '../redis/redis.module';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    // CacheModule para CacheInterceptor em controllers
    CacheModule.register({
      store: redisStore as any,
      socket: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 6379),
      },
      ttl: Number(process.env.CACHE_TTL || 600),
    }),
    RedisModule,
  ],
  controllers: [PostController],
  providers: [PostService],
})
export class PostsModule {}