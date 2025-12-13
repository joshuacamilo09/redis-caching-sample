import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleDestroy{
    private client: RedisClientType; 

    constructor(){
        const host = process.env.REDIS_HOST || '127.0.0.1';
        const port = Number(process.env.REDIS_PORT) || 6379;
        this.client = createClient({socket: {host, port}})

        this.client.on('error', err => console.error('Redis Client Error', err)); 
        this.client.connect().then(() => console.log('Connected to Redis')).catch(err => console.error(err)); 
    }

    async get<T = any>(key: string): Promise<T | null> {
        const data = await this.client.get(key)
        return data ? (JSON.parse(data) as T) : null;
    }

    async set<T = any>(key: string, value: T, ttlSeconds?: number) {
        const serialized = JSON.stringify(value); 
        if (ttlSeconds && ttlSeconds > 0){
            await this.client.set(key, serialized, {EX: ttlSeconds});
        } else {
            await this.client.set(key, serialized); 
        }
    }

    async del(key: string) {
        await this.client.del(key);
    }

    async exists(key: string){
        const v = await this.client.exists(key);
        return v === 1;
    }

    onModuleDestroy() {
        this.client.quit();
    }
}
