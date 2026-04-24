// XSS防护：转义HTML特殊字符
export function sanitizeContent(content: string): string {
  if (!content) return '';
  return content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 验证ID是否为有效数字
export function validateId(id: unknown): number | null {
  if (typeof id === 'string') {
    const parsed = parseInt(id, 10);
    return isNaN(parsed) || parsed <= 0 ? null : parsed;
  }
  if (typeof id === 'number' && id > 0) {
    return Math.floor(id);
  }
  return null;
}

// 验证内容长度
export function validateContentLength(content: string, maxLength: number): boolean {
  return content.length > 0 && content.length <= maxLength;
}

// 验证昵称
export function validateNickname(nickname: string | null): string | null {
  if (!nickname) return null;
  const trimmed = nickname.trim();
  if (trimmed.length === 0 || trimmed.length > 50) return null;
  return sanitizeContent(trimmed);
}

// 获取客户端IP哈希
export function getIpHash(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
  // 简单哈希，实际应用中建议使用更安全的方式
  let hash = 0;
  for (let i = 0; i < ip.length; i++) {
    const char = ip.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).slice(0, 64);
}

import { NextRequest } from 'next/server';
