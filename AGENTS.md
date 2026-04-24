# 井冈山大学表白墙 - 项目规范

## 项目概览

- **项目名称**: 井冈山大学表白墙
- **技术栈**: Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4
- **数据库**: Supabase PostgreSQL
- **功能**: 匿名表白墙，支持发布、点赞、评论、分类筛选、音乐播放、樱花动画

## 功能特性

1. **发布表白** - 支持文字内容、选择分类、可选匿名/实名
2. **表白列表** - 按时间排序，支持分页加载
3. **分类筛选** - 暗恋、告白、脱单、失恋、校园生活（带图标）
4. **点赞功能** - 基于IP去重，防止重复点赞
5. **评论功能** - 支持匿名/实名评论，可自定义昵称
6. **联系方式** - 底部标注"技术合作或交流加：CG377777777"
7. **樱花飘落动画** - 浪漫的樱花飘落效果
8. **音乐播放器** - 左侧可展开的音乐播放器，支持播放/暂停、切歌

## 数据库表结构

### categories (分类表)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 主键 |
| name | varchar(50) | 分类名称 |
| created_at | timestamp | 创建时间 |

### confessions (表白表)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 主键 |
| content | text | 表白内容 |
| author_name | varchar(50) | 作者昵称 |
| is_anonymous | boolean | 是否匿名 |
| image_url | text | 图片URL |
| likes_count | integer | 点赞数 |
| comments_count | integer | 评论数 |
| category_id | integer | 分类ID |
| created_at | timestamp | 创建时间 |

### likes (点赞表)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 主键 |
| confession_id | integer | 表白ID |
| ip_hash | varchar(64) | IP哈希值 |
| created_at | timestamp | 创建时间 |

### comments (评论表)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 主键 |
| confession_id | integer | 表白ID |
| content | text | 评论内容 |
| author_name | varchar(50) | 作者昵称 |
| is_anonymous | boolean | 是否匿名 |
| created_at | timestamp | 创建时间 |

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| /api/categories | GET | 获取分类列表 |
| /api/confessions | GET | 获取表白列表（支持分类筛选、分页） |
| /api/confessions | POST | 发布表白 |
| /api/confessions/[id] | GET | 获取表白详情 |
| /api/confessions/[id]/like | POST | 点赞/取消点赞 |
| /api/confessions/[id]/like | GET | 获取点赞状态 |
| /api/confessions/[id]/comments | GET | 获取评论列表 |
| /api/confessions/[id]/comments | POST | 添加评论 |

## 安全措施

1. **XSS防护**: 所有用户输入内容进行HTML转义
2. **参数校验**: 所有ID和参数进行类型和范围校验
3. **IP安全**: IP哈希值限制长度（64字符）
4. **内容长度限制**: 表白内容≤2000字，评论≤500字，昵称≤50字
5. **错误信息脱敏**: 面向用户的错误信息不暴露内部细节

## 开发命令

```bash
# 安装依赖
pnpm install

# 开发环境
pnpm dev

# 构建生产版本
pnpm build

# 生产环境
pnpm start
```

## 注意事项

1. 静态检查: `pnpm lint`, `pnpm ts-check`
2. 日志位置: `/app/work/logs/bypass/`
3. 服务端口: 5000
