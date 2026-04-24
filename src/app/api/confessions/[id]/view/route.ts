import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const client = getSupabaseClient();

// 增加浏览数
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

    // 增加浏览数
    const { data, error } = await client
      .from('confessions')
      .select('views_count')
      .eq('id', confessionId)
      .maybeSingle();

    if (error) throw new Error(`查询失败: ${error.message}`);

    const newViewsCount = (data?.views_count || 0) + 1;

    await client
      .from('confessions')
      .update({ views_count: newViewsCount })
      .eq('id', confessionId);

    return NextResponse.json({
      success: true,
      data: { views_count: newViewsCount },
    });
  } catch (error: any) {
    console.error('增加浏览数失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
