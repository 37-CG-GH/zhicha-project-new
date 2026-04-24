import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { infos } from '@/storage/database/shared/schema';
import { eq, and } from 'drizzle-orm';

const client = getSupabaseClient();

// 获取客户端IP的哈希值
function getIpHash(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
  
  let hash = 0;
  for (let i = 0; i < ip.length; i++) {
    const char = ip.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).slice(0, 64);
}

// 点赞/取消点赞
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const infoId = parseInt(id, 10);
    const ipHash = getIpHash(request);

    if (isNaN(infoId) || infoId <= 0) {
      return NextResponse.json({ success: false, error: '无效的ID' }, { status: 400 });
    }

    // 检查是否已点赞
    const { data: existingLike } = await client
      .from('info_likes')
      .select('id')
      .eq('info_id', infoId)
      .eq('ip_hash', ipHash)
      .single();

    let isLiked = false;

    if (existingLike) {
      // 取消点赞
      await client
        .from('info_likes')
        .delete()
        .eq('id', existingLike.id);

      // 减少点赞数
      const { data: info } = await client
        .from('infos')
        .select('likes_count')
        .eq('id', infoId)
        .single();

      if (info && info.likes_count > 0) {
        await client
          .from('infos')
          .update({ likes_count: info.likes_count - 1 })
          .eq('id', infoId);
      }
      
      isLiked = false;
    } else {
      // 添加点赞
      await client
        .from('info_likes')
        .insert({ info_id: infoId, ip_hash: ipHash });

      // 增加点赞数
      const { data: info } = await client
        .from('infos')
        .select('likes_count')
        .eq('id', infoId)
        .single();

      await client
        .from('infos')
        .update({ likes_count: (info?.likes_count || 0) + 1 })
        .eq('id', infoId);

      isLiked = true;
    }

    // 获取最新点赞数
    const { data: updatedInfo } = await client
      .from('infos')
      .select('likes_count')
      .eq('id', infoId)
      .single();

    return NextResponse.json({
      success: true,
      data: {
        is_liked: isLiked,
        likes_count: updatedInfo?.likes_count || 0,
      },
    });
  } catch (err) {
    console.error('点赞操作异常:', err);
    return NextResponse.json({ success: false, error: '服务器错误' }, { status: 500 });
  }
}

// 获取点赞状态
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const infoId = parseInt(id, 10);
    const ipHash = getIpHash(request);

    if (isNaN(infoId) || infoId <= 0) {
      return NextResponse.json({ success: false, error: '无效的ID' }, { status: 400 });
    }

    const { data: existingLike } = await client
      .from('info_likes')
      .select('id')
      .eq('info_id', infoId)
      .eq('ip_hash', ipHash)
      .single();

    const { data: info } = await client
      .from('infos')
      .select('likes_count')
      .eq('id', infoId)
      .single();

    return NextResponse.json({
      success: true,
      data: {
        is_liked: !!existingLike,
        likes_count: info?.likes_count || 0,
      },
    });
  } catch (err) {
    console.error('获取点赞状态异常:', err);
    return NextResponse.json({ success: false, error: '服务器错误' }, { status: 500 });
  }
}
