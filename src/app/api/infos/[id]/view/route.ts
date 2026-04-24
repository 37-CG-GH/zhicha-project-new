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
    const infoId = parseInt(id);
    if (isNaN(infoId) || infoId < 1) {
      return NextResponse.json(
        { success: false, error: '无效的信息ID' },
        { status: 400 }
      );
    }

    // 增加浏览数
    const { data, error } = await client
      .from('infos')
      .select('views_count')
      .eq('id', infoId)
      .maybeSingle();

    if (error) throw new Error(`查询失败: ${error.message}`);

    const newViewsCount = (data?.views_count || 0) + 1;

    await client
      .from('infos')
      .update({ views_count: newViewsCount })
      .eq('id', infoId);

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
