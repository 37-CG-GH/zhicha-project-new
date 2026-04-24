import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const client = getSupabaseClient();

// 获取真实IP（防止IP伪造）
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  
  if (forwarded) {
    // x-forwarded-for 可能包含多个IP，取第一个
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  if (realIP) {
    return realIP.slice(0, 64);
  }
  return 'unknown';
}

// 点赞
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

    const ipHash = getClientIP(request);

    // 检查表白是否存在
    const { data: confession, error: confessionError } = await client
      .from('confessions')
      .select('id, likes_count')
      .eq('id', confessionId)
      .maybeSingle();

    if (confessionError) throw new Error(`查询失败: ${confessionError.message}`);
    if (!confession) {
      return NextResponse.json(
        { success: false, error: '表白不存在' },
        { status: 404 }
      );
    }

    // 检查是否已经点赞
    const { data: existingLike } = await client
      .from('likes')
      .select('id')
      .eq('confession_id', confessionId)
      .eq('ip_hash', ipHash)
      .maybeSingle();

    if (existingLike) {
      // 取消点赞
      await client.from('likes').delete().eq('id', existingLike.id);

      // 更新点赞数
      const newLikesCount = Math.max(0, (confession.likes_count || 1) - 1);
      await client
        .from('confessions')
        .update({ likes_count: newLikesCount })
        .eq('id', confessionId);

      return NextResponse.json({
        success: true,
        data: { likes_count: newLikesCount },
      });
    }

    // 添加点赞
    const { error: likeError } = await client.from('likes').insert({
      confession_id: confessionId,
      ip_hash: ipHash,
    });

    if (likeError) throw new Error(`点赞失败: ${likeError.message}`);

    // 更新点赞数
    const newLikesCount = (confession.likes_count || 0) + 1;
    await client
      .from('confessions')
      .update({ likes_count: newLikesCount })
      .eq('id', confessionId);

    return NextResponse.json({
      success: true,
      data: { likes_count: newLikesCount },
    });
  } catch (error: any) {
    console.error('点赞操作失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 获取当前用户是否点赞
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

    const ipHash = getClientIP(request);

    const { data } = await client
      .from('likes')
      .select('id')
      .eq('confession_id', confessionId)
      .eq('ip_hash', ipHash)
      .maybeSingle();

    return NextResponse.json({
      success: true,
      liked: !!data,
    });
  } catch (error: any) {
    console.error('获取点赞状态失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
