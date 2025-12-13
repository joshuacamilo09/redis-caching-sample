import { Injectable } from '@nestjs/common';
import { CACHE_DEFAULT_TTL } from 'src/common/constants';
import { FakeDB, Post } from 'src/database/fake-db';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class PostService {
    private readonly CACHE_KEY_ALL = 'posts:all'; 

    constructor(private readonly redis: RedisService) {}

    //cache-aside manual
    async findAll(): Promise<Post[]> {
        //tenta buscar no cache
        const cached = await this.redis.get<Post[]>(this.CACHE_KEY_ALL);
        if (cached){
            return cached;
        }
        else{
            //se nao existe, pega do DB
            const posts = await FakeDB.findAll();

            //armazena no cache
            await this.redis.set(this.CACHE_KEY_ALL, posts, CACHE_DEFAULT_TTL);
            return posts;
        }
    }

    async create(dto: {title: string; content: string}): Promise<Post> {
        const created = await FakeDB.create(dto as any);
        //invalida cache de listagem
        await this.redis.del(this.CACHE_KEY_ALL);
        return created;
    }
}
