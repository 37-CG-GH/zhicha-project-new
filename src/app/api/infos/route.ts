import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { infos } from '@/storage/database/shared/schema';
import { eq, desc, sql } from 'drizzle-orm';
import { sanitizeContent } from '@/lib/security';

const client = getSupabaseClient();

// 获取信息列表
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    let page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    // 参数校验
    page = isNaN(page) || page < 1 ? 1 : page;
    const safePageSize = isNaN(pageSize) || pageSize < 1 || pageSize > 50 ? 20 : pageSize;
    const offset = (page - 1) * safePageSize;

    // 获取信息列表
    const { data, error } = await client
      .from('infos')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + safePageSize - 1);

    if (error) {
      console.error('获取信息列表失败:', error);
      return NextResponse.json({ success: false, error: '获取信息列表失败' }, { status: 500 });
    }

    // 获取总数
    const { count } = await client
      .from('infos')
      .select('*', { count: 'exact', head: true });

    return NextResponse.json({
      success: true,
      data: data || [],
      total: count || 0,
      page,
      pageSize: safePageSize,
    });
  } catch (err) {
    console.error('获取信息列表异常:', err);
    return NextResponse.json({ success: false, error: '服务器错误' }, { status: 500 });
  }
}

// 发布信息
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, type, is_anonymous, author_name } = body;

    // 内容长度校验
    if (!content || content.length > 2000) {
      return NextResponse.json({ success: false, error: '内容长度需在1-2000字之间' }, { status: 400 });
    }

    if (title && title.length > 100) {
      return NextResponse.json({ success: false, error: '标题长度不能超过100字' }, { status: 400 });
    }

    // 类型校验
    const validTypes = ['text', 'image', 'file', 'mixed'];
    if (type && !validTypes.includes(type)) {
      return NextResponse.json({ success: false, error: '无效的信息类型' }, { status: 400 });
    }

    // 插入数据
    const insertData: Record<string, unknown> = {
      content: sanitizeContent(content),
      type: type || 'text',
      is_anonymous: Boolean(is_anonymous),
      likes_count: 0,
    };

    if (title) {
      insertData.title = sanitizeContent(title);
    }

    if (!is_anonymous && author_name) {
      insertData.author_name = sanitizeContent(author_name).slice(0, 50);
    }

    const { data, error } = await client
      .from('infos')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('发布信息失败:', error);
      return NextResponse.json({ success: false, error: '发布失败' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (err) {
    console.error('发布信息异常:', err);
    return NextResponse.json({ success: false, error: '服务器错误' }, { status: 500 });
  }
}
