import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from './post.service';

const mockRedis = () => ({
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
});

describe('PostsService (unit)', () => {
  let service: PostService;
  let redis: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        { provide: 'RedisService', useFactory: mockRedis },
      ],
    }).compile();

    service = module.get<PostService>(PostService);
    redis = module.get('RedisService');
  });

  it('should read from cache when present', async () => {
    const payload = [{ id: '1', title: 'cached', content: 'x', updatedAt: new Date().toISOString() }];
    // simulate parsed return (PostsService expects parsed object)
    redis.get.mockResolvedValueOnce(payload);

    const result = await service.findAll();
    expect(result).toBeDefined();
    expect(redis.get).toHaveBeenCalled();
  });
});