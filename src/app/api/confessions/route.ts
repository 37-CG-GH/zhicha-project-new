import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const client = getSupabaseClient();

// 内容安全过滤（防止XSS）
function sanitizeContent(content: string): string {
  return content
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

// 获取表白列表
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    let categoryId = searchParams.get('category_id');
    let page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    // 参数校验
    page = isNaN(page) || page < 1 ? 1 : page;
    const safePageSize = isNaN(pageSize) || pageSize < 1 || pageSize > 50 ? 10 : pageSize;
    const offset = (page - 1) * safePageSize;

    // 分类ID安全处理
    if (categoryId && categoryId !== 'all') {
      const parsedCatId = parseInt(categoryId);
      if (isNaN(parsedCatId) || parsedCatId < 1) {
        categoryId = 'all';
      }
    }

    let query = client
      .from('confessions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + safePageSize - 1);

    if (categoryId && categoryId !== 'all') {
      query = query.eq('category_id', parseInt(categoryId));
    }

    const { data, error, count } = await query;

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 获取每条表白的点赞和评论状态
    const confessions = data || [];
    const confessionIds = confessions.map((c: any) => c.id);

    // 获取分类信息
    let categoriesMap: Record<number, any> = {};
    if (confessionIds.length > 0) {
      const catIds = [...new Set(confessions.map((c: any) => c.category_id).filter(Boolean))];
      if (catIds.length > 0) {
        const { data: categoriesData } = await client
          .from('categories')
          .select('*')
          .in('id', catIds);
        categoriesData?.forEach((cat: any) => {
          categoriesMap[cat.id] = cat;
        });
      }
    }

    if (confessionIds.length > 0) {
      // 获取点赞数
      const { data: likesData } = await client
        .from('likes')
        .select('confession_id')
        .in('confession_id', confessionIds);

      const likesCountMap: Record<number, number> = {};
      likesData?.forEach((like: any) => {
        likesCountMap[like.confession_id] = (likesCountMap[like.confession_id] || 0) + 1;
      });

      // 获取评论数
      const { data: commentsData } = await client
        .from('comments')
        .select('confession_id')
        .in('confession_id', confessionIds);

      const commentsCountMap: Record<number, number> = {};
      commentsData?.forEach((comment: any) => {
        commentsCountMap[comment.confession_id] = (commentsCountMap[comment.confession_id] || 0) + 1;
      });

      // 合并数据
      confessions.forEach((confession: any) => {
        confession.likes_count = likesCountMap[confession.id] || 0;
        confession.comments_count = commentsCountMap[confession.id] || 0;
      });
    }

    // 添加分类信息
    confessions.forEach((confession: any) => {
      if (confession.category_id && categoriesMap[confession.category_id]) {
        confession.categories = { name: categoriesMap[confession.category_id].name };
      }
    });

    return NextResponse.json({
      success: true,
      data: confessions,
      total: count || 0,
      page,
      pageSize: safePageSize,
    });
  } catch (error: any) {
    console.error('获取表白列表失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 发布表白
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { content, author_name, is_anonymous, category_id } = body;

    // 内容校验
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { success: false, error: '内容不能为空' },
        { status: 400 }
      );
    }

    // 内容长度限制
    content = content.trim();
    if (content.length === 0) {
      return NextResponse.json(
        { success: false, error: '内容不能为空' },
        { status: 400 }
      );
    }

    if (content.length > 2000) {
      return NextResponse.json(
        { success: false, error: '内容不能超过2000字' },
        { status: 400 }
      );
    }

    // 安全过滤
    content = sanitizeContent(content);

    // 昵称校验（如果提供）
    if (author_name && typeof author_name === 'string') {
      author_name = author_name.trim().slice(0, 50); // 限制长度
      if (author_name.length > 50) {
        return NextResponse.json(
          { success: false, error: '昵称不能超过50字' },
          { status: 400 }
        );
      }
    }

    // 分类ID校验
    let safeCategoryId = null;
    if (category_id) {
      safeCategoryId = parseInt(category_id);
      if (isNaN(safeCategoryId) || safeCategoryId < 1) {
        safeCategoryId = null;
      }
    }

    const { data, error } = await client
      .from('confessions')
      .insert({
        content,
        author_name: is_anonymous ? null : (author_name || null),
        is_anonymous: is_anonymous ?? true,
        image_url: null,
        likes_count: 0,
        comments_count: 0,
        category_id: safeCategoryId,
      })
      .select()
      .single();

    if (error) throw new Error(`发布失败: ${error.message}`);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error('发布表白失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
