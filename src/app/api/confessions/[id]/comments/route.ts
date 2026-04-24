import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const client = getSupabaseClient();

// 内容安全过滤
function sanitizeContent(content: string): string {
  return content
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

// 获取评论列表
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // ID 校验
    const confessionId = parseInt(id);
    if (isNaN(confessionId) || confessionId < 1) {
      return NextResponse.json(
        { success: false, error: '无效的表白ID' },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from('comments')
      .select('*')
      .eq('confession_id', confessionId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(`查询评论失败: ${error.message}`);

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error: any) {
    console.error('获取评论失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 添加评论
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // ID 校验
    const confessionId = parseInt(id);
    if (isNaN(confessionId) || confessionId < 1) {
      return NextResponse.json(
        { success: false, error: '无效的表白ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    let { content, author_name, is_anonymous } = body;

    // 内容校验
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { success: false, error: '评论内容不能为空' },
        { status: 400 }
      );
    }

    content = content.trim();
    if (content.length === 0) {
      return NextResponse.json(
        { success: false, error: '评论内容不能为空' },
        { status: 400 }
      );
    }

    if (content.length > 500) {
      return NextResponse.json(
        { success: false, error: '评论不能超过500字' },
        { status: 400 }
      );
    }

    // 安全过滤
    content = sanitizeContent(content);

    // 昵称校验
    if (author_name && typeof author_name === 'string') {
      author_name = author_name.trim().slice(0, 50);
    }

    // 检查表白是否存在
    const { data: confession, error: confessionError } = await client
      .from('confessions')
      .select('id, comments_count')
      .eq('id', confessionId)
      .maybeSingle();

    if (confessionError) throw new Error(`查询失败: ${confessionError.message}`);
    if (!confession) {
      return NextResponse.json(
        { success: false, error: '表白不存在' },
        { status: 404 }
      );
    }

    const { data, error } = await client
      .from('comments')
      .insert({
        confession_id: confessionId,
        content,
        author_name: is_anonymous ? null : (author_name || null),
        is_anonymous: is_anonymous ?? true,
      })
      .select()
      .single();

    if (error) throw new Error(`评论失败: ${error.message}`);

    // 更新评论数
    await client
      .from('confessions')
      .update({ comments_count: (confession.comments_count || 0) + 1 })
      .eq('id', confessionId);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error('评论失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
