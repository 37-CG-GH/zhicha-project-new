import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const client = getSupabaseClient();

// 获取分类列表
export async function GET() {
  try {
    const { data, error } = await client
      .from('categories')
      .select('*')
      .order('id', { ascending: true });

    if (error) throw new Error(`查询分类失败: ${error.message}`);

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error: any) {
    console.error('获取分类失败:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
