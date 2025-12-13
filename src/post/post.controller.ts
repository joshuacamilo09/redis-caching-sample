import { CACHE_MANAGER, CacheInterceptor, CacheKey, CacheTTL } from "@nestjs/cache-manager";
import { Body, Controller, Get, Inject, Post, UseInterceptors } from "@nestjs/common";
import { PostService } from "./post.service";
import { CreatePostDto } from "./DTO/postDTO";


@Controller('post')
@UseInterceptors(CacheInterceptor) //exemplifica  cacheModule + cacheInterceptor (com Cachemodule configurado)
export class PostController{

    constructor(private readonly postService: PostService){}

    //este endpoint tambem pode usar cache padrao do cacheModule - mas nosso service tambem usa cache-aside
    @Get()
    @CacheKey('http_posts_all')
    @CacheTTL(10)
    async findAll(){
        return this.postService.findAll(); 
    }

    @Post()
    async create(@Body() body: CreatePostDto){
        return this.postService.create(body as any);
    }
}