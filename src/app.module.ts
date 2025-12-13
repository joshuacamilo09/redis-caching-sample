import { Module } from '@nestjs/common';
import { PostsModule } from './post/post.module';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostController } from './post/post.controller';
import { RedisModule } from './redis/redis.module';
import { PostService } from './post/post.service';

/*
  Uma boa prática será que aqui estaremos a usar o modulo de cache interno CacheModule 
  com um store Redis. isso vai simplificar para cache de respostas.

  exemplo de configuração de cache:
*/
@Module({
  imports: [
    //com isso ja podemos usar interceptors ou decorators de cache de endpoint
    CacheModule.register({
      store: redisStore as any,
      socket: {
        host: 'localhost',
        port: 6379,
      },
      ttl: 600, //tempo padrao em segundos
    }),
    PostsModule,
    RedisModule,
    //resto de imports
  ],
  controllers: [AppController, PostController],
  providers: [AppService, PostService],
})
export class AppModule {}
