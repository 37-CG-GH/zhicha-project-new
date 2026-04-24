import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { infos } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';

const client = getSupabaseClient();

// 获取信息详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const infoId = parseInt(id, 10);

    if (isNaN(infoId) || infoId <= 0) {
      return NextResponse.json({ success: false, error: '无效的ID' }, { status: 400 });
    }

    const { data, error } = await client
      .from('infos')
      .select('*')
      .eq('id', infoId)
      .single();

    if (error || !data) {
      return NextResponse.json({ success: false, error: '信息不存在' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('获取信息详情异常:', err);
    return NextResponse.json({ success: false, error: '服务器错误' }, { status: 500 });
  }
}
