//integracao usando Testcontainers
import { GenericContainer } from 'testcontainers';
import { createClient } from 'redis';
import { PostService } from './post.service';
import { FakeDB } from '../database/fake-db';

jest.setTimeout(60000);

describe('Posts Integration (redis)', () => {
  let container: any;
  let client: any;

  beforeAll(async () => {
    container = await new GenericContainer('redis:7').withExposedPorts(6379).start();
    const port = container.getMappedPort(6379);
    client = createClient({ socket: { host: '127.0.0.1', port } });
    await client.connect();
  });

  afterAll(async () => {
    await client.quit();
    await container.stop();
  });

  it('should cache posts and serve subsequent requests from redis', async () => {
    const redisKey = 'posts:all';
    // ensure empty
    await client.del(redisKey);

    // prime DB
    await FakeDB.clear();
    await FakeDB.create({ title: 't1', content: 'c1' } as any);

    // simulate PostsService using the redis client directly
    const postsService = new PostService({
      get: async (k: string) => {
        const r = await client.get(k);
        return r ? JSON.parse(r) : null;
      },
      set: async (k: string, v: any, ttl?: number) => {
        const s = JSON.stringify(v);
        if (ttl) await client.set(k, s, { EX: ttl });
        else await client.set(k, s);
      },
      del: async (k: string) => client.del(k),
    } as any);

    // first call should populate cache
    const first = await postsService.findAll();
    expect(first.length).toBeGreaterThan(0);

    // second call should read from cache (no DB latency)
    const start = Date.now();
    const second = await postsService.findAll();
    const elapsed = Date.now() - start;

    // cached call should be fast (< 200ms)
    expect(elapsed).toBeLessThan(200);
    expect(second.length).toEqual(first.length);
  });
});