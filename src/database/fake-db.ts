// Simula um repositório (source of truth). Em um app real, substitua por TypeORM/Prisma/etc.
export type Post = { id: string; title: string; content: string; updatedAt: string };

const posts: Post[] = [
  { id: '1', title: 'First', content: 'First post', updatedAt: new Date().toISOString() },
  { id: '2', title: 'Second', content: 'Second post', updatedAt: new Date().toISOString() },
];

export const FakeDB = {
  async findAll(): Promise<Post[]> {
    // simula latência
    await new Promise(r => setTimeout(r, 50));
    return posts;
  },
  
  async create(data: Omit<Post, 'id' | 'updatedAt'>) {
    const newPost: Post = { id: String(Date.now()), updatedAt: new Date().toISOString(), ...data } as Post;
    posts.push(newPost);
    return newPost;
  },
   
  async clear() {
    posts.length = 0;
  }
};