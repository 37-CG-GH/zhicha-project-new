'use client';

import { useState, useEffect, useCallback, useRef, forwardRef, useImperativeHandle } from 'react';
import { Heart, MessageCircle, Music, X, Play, Pause, ChevronLeft, ChevronRight, Image as ImageIcon, FileArchive, Wrench, Download, Eye, Upload, Zap, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ============ 樱花花瓣组件 ============
function SakuraPetal({ style, isFading }: { style: React.CSSProperties; isFading?: boolean }) {
  return (
    <div
      className={`sakura-petal ${isFading ? 'sakura-fade-out' : ''}`}
      style={{
        ...style,
        position: 'fixed',
        top: '-20px',
        width: '12px',
        height: '12px',
        backgroundColor: '#ffb7c5',
        borderRadius: '50% 0 50% 50%',
        opacity: 0.7,
        pointerEvents: 'none',
        willChange: 'transform',
        zIndex: 1,
      }}
    />
  );
}

function Sakura({ activeTab }: { activeTab: string }) {
  const [petals, setPetals] = useState<Array<{ id: number; left: number; animationDuration: number; animationDelay: number; size: number }>>([]);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (activeTab === 'campus') {
      // 校园墙板块 - 创建花瓣
      setIsFading(false);
      if (petals.length === 0) {
        const newPetals = Array.from({ length: 20 }, (_, i) => ({
          id: i,
          left: Math.random() * 100,
          animationDuration: 8 + Math.random() * 6,
          animationDelay: Math.random() * 5,
          size: 8 + Math.random() * 8,
        }));
        setPetals(newPetals);
      }
    } else {
      // 其他板块 - 淡出花瓣
      setIsFading(true);
      // 延迟清除花瓣，等待淡出动画完成
      const timer = setTimeout(() => {
        setPetals([]);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  return (
    <>
      <style>{`
        @keyframes sakuraFall {
          0% {
            transform: translateY(0) rotate(0deg) translateX(0);
            opacity: 0.7;
          }
          100% {
            transform: translateY(100vh) rotate(360deg) translateX(50px);
            opacity: 0;
          }
        }
        .sakura-petal {
          animation: sakuraFall linear infinite;
        }
        .sakura-fade-out {
          animation: sakuraFade 2s ease-out forwards !important;
        }
        @keyframes sakuraFade {
          0% {
            opacity: 0.7;
            transform: translateY(var(--current-y, 0)) rotate(var(--current-r, 0deg));
          }
          100% {
            opacity: 0;
            transform: translateY(var(--current-y, 0)) rotate(var(--current-r, 0deg)) scale(0.5);
          }
        }
      `}</style>
      {petals.map((petal) => (
        <SakuraPetal
          key={petal.id}
          isFading={isFading}
          style={{
            left: `${petal.left}%`,
            width: `${petal.size}px`,
            height: `${petal.size}px`,
            animationDuration: `${petal.animationDuration}s`,
            animationDelay: `${petal.animationDelay}s`,
          }}
        />
      ))}
    </>
  );
}

// ============ 音乐播放器组件 ============
interface MusicTrack {
  name: string;
  artist: string;
  url: string;
  picurl: string;
}

function MusicPlayer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [playlist, setPlaylist] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  const fetchMusicList = useCallback(async () => {
    try {
      const res = await fetch('/api/music');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setPlaylist(data.data);
        setLoading(false);
      }
    } catch (err) {
      console.error('获取歌曲失败:', err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMusicList();
  }, [fetchMusicList]);

  useEffect(() => {
    if (playlist.length > 0 && !audioRef.current?.src) {
      audioRef.current!.src = playlist[0].url;
      audioRef.current!.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    }
  }, [playlist]);

  const playTrack = useCallback((index: number) => {
    if (playlist.length === 0 || !audioRef.current) return;
    
    setCurrentTrack(index);
    audioRef.current.src = playlist[index].url;
    audioRef.current.play().catch(console.error);
    setIsPlaying(true);
  }, [playlist]);

  const handleNext = useCallback(() => {
    if (playlist.length === 0) return;
    const nextTrack = (currentTrack + 1) % playlist.length;
    playTrack(nextTrack);
  }, [currentTrack, playlist.length, playTrack]);

  const handlePrev = useCallback(() => {
    if (playlist.length === 0) return;
    const prevTrack = (currentTrack - 1 + playlist.length) % playlist.length;
    playTrack(prevTrack);
  }, [currentTrack, playlist.length, playTrack]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  return (
    <>
      <audio
        ref={audioRef}
        onEnded={handleNext}
        onError={(e) => {
          console.error('音频播放错误');
          handleNext();
        }}
      />
      
      {/* 悬浮按钮 */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 w-14 h-14 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg z-50 flex items-center justify-center transition-all duration-300"
        size="icon"
      >
        <Music className="w-6 h-6 text-white" />
      </Button>

      {/* 播放器面板 */}
      {isOpen && (
        <div className="fixed bottom-24 left-6 w-72 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl z-50 border border-pink-100">
          {/* 关闭按钮 */}
          <button
            onClick={() => setIsOpen(false)}
            className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-pink-100 hover:bg-pink-200 rounded-full flex items-center justify-center text-pink-600 border border-pink-200 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* 当前播放 */}
          <div className="p-4 border-b border-pink-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center">
                <Music className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-pink-900 truncate">
                  {playlist[currentTrack]?.name || '未选择'}
                </p>
                <p className="text-sm text-pink-600 truncate">
                  {playlist[currentTrack]?.artist || '未知歌手'}
                </p>
              </div>
            </div>

            {/* 控制按钮 */}
            <div className="flex items-center justify-center gap-4 mt-3">
              <button
                onClick={handlePrev}
                className="w-10 h-10 rounded-full bg-pink-100 hover:bg-pink-200 flex items-center justify-center text-pink-600 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 flex items-center justify-center text-white transition-all shadow-md"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-1" />
                )}
              </button>
              <button
                onClick={handleNext}
                className="w-10 h-10 rounded-full bg-pink-100 hover:bg-pink-200 flex items-center justify-center text-pink-600 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 歌曲列表 */}
          <div className="max-h-60 overflow-y-auto p-2">
            {loading ? (
              <p className="text-center text-pink-400 py-4">加载中...</p>
            ) : (
              playlist.map((track, index) => (
                <button
                  key={index}
                  onClick={() => playTrack(index)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                    index === currentTrack
                      ? 'bg-pink-100 text-pink-700'
                      : 'hover:bg-pink-50 text-gray-700'
                  }`}
                >
                  <span className="text-sm font-medium text-pink-400 w-5">
                    {index + 1}.
                  </span>
                  <span className="flex-1 truncate">{track.name}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ============ 校园墙板块 ============
interface Category {
  id: number;
  name: string;
}

interface Comment {
  id: number;
  confession_id: number;
  content: string;
  author_name: string | null;
  is_anonymous: boolean;
  created_at: string;
}

interface Confession {
  id: number;
  content: string;
  author_name: string | null;
  is_anonymous: boolean;
  image_url: string | null;
  likes_count: number;
  comments_count: number;
  views_count: number;
  category_id: number | null;
  created_at: string;
  categories?: { name: string };
}

function UserNoticeDialog() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-lg rounded-2xl border-2 border-blue-200 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-blue-600">
            用户须知
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <p className="text-gray-700 text-center text-lg">
            欢迎使用本程序，知差祝您天天开心哦！
          </p>
          <p className="text-gray-700 text-center">
            建议创建此网页的桌面快捷方式。
          </p>
          <div className="bg-blue-50 p-4 rounded-xl space-y-3">
            <p className="text-blue-800 font-medium">
              📢 技术合作或交流加Q群: <span className="text-blue-600">1036539324</span>
            </p>
            <p className="text-blue-800 font-medium">
              💰 反馈领红包加管理员微: <span className="text-blue-600">CG377777777</span> (8个"7")
            </p>
          </div>
        </div>
        <div className="flex justify-center">
          <Button 
            onClick={() => setIsOpen(false)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-2 rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            我已知晓
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CampusWall() {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());
  const [comments, setComments] = useState<{ [confessionId: number]: Comment[] }>({});
  const [commentsLoading, setCommentsLoading] = useState<Set<number>>(new Set());
  const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({});
  const [commentNames, setCommentNames] = useState<{ [key: number]: string }>({});
  const [commentAnon, setCommentAnon] = useState<{ [key: number]: boolean }>({});
  const [submittingComments, setSubmittingComments] = useState<Set<number>>(new Set());
  const [viewedIds, setViewedIds] = useState<Set<number>>(new Set());

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error('获取分类失败:', err);
    }
  }, []);

  const fetchConfessions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), pageSize: '10' });
      if (selectedCategory) {
        params.append('category_id', selectedCategory.toString());
      }
      const res = await fetch(`/api/confessions?${params}`);
      const data = await res.json();
      if (data.success) {
        setConfessions(data.data);
      }
    } catch (err) {
      console.error('获取表白列表失败:', err);
    }
    setLoading(false);
  }, [selectedCategory, page]);

  const loadLikedConfessions = () => {
    const stored = localStorage.getItem('likedConfessions');
    if (stored) {
      setLikedIds(new Set(JSON.parse(stored)));
    }
    // 加载已浏览的ID
    const viewedStored = localStorage.getItem('viewedConfessions');
    if (viewedStored) {
      setViewedIds(new Set(JSON.parse(viewedStored)));
    }
  };

  // 加载评论
  const loadComments = async (confessionId: number) => {
    setCommentsLoading(prev => new Set(prev).add(confessionId));
    try {
      const res = await fetch(`/api/confessions/${confessionId}/comments`);
      const data = await res.json();
      if (data.success) {
        setComments(prev => ({ ...prev, [confessionId]: data.data }));
      }
    } catch (err) {
      console.error('加载评论失败:', err);
    }
    setCommentsLoading(prev => {
      const newSet = new Set(prev);
      newSet.delete(confessionId);
      return newSet;
    });
  };

  // 更新浏览数
  const updateViewCount = async (confessionId: number) => {
    if (viewedIds.has(confessionId)) return;
    
    try {
      await fetch(`/api/confessions/${confessionId}/view`, { method: 'POST' });
      setViewedIds(prev => {
        const newSet = new Set(prev);
        newSet.add(confessionId);
        localStorage.setItem('viewedConfessions', JSON.stringify([...newSet]));
        return newSet;
      });
      setConfessions(prev =>
        prev.map(c => c.id === confessionId ? { ...c, views_count: (c.views_count || 0) + 1 } : c)
      );
    } catch (err) {
      console.error('更新浏览数失败:', err);
    }
  };

  // 提交评论
  const submitComment = async (confessionId: number) => {
    const content = commentInputs[confessionId]?.trim();
    if (!content) return;

    setSubmittingComments(prev => new Set(prev).add(confessionId));
    try {
      const res = await fetch(`/api/confessions/${confessionId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          author_name: commentAnon[confessionId] ? null : (commentNames[confessionId]?.trim() || null),
          is_anonymous: commentAnon[confessionId] !== false,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCommentInputs(prev => ({ ...prev, [confessionId]: '' }));
        setComments(prev => ({
          ...prev,
          [confessionId]: [...(prev[confessionId] || []), data.data],
        }));
        setConfessions(prev =>
          prev.map(c => c.id === confessionId ? { ...c, comments_count: (c.comments_count || 0) + 1 } : c)
        );
      } else {
        alert(data.error || '评论失败');
      }
    } catch (err) {
      console.error('评论失败:', err);
      alert('评论失败，请重试');
    }
    setSubmittingComments(prev => {
      const newSet = new Set(prev);
      newSet.delete(confessionId);
      return newSet;
    });
  };

  useEffect(() => {
    fetchCategories();
    fetchConfessions();
    loadLikedConfessions();
  }, [fetchCategories, fetchConfessions]);

  const handleLike = async (id: number) => {
    try {
      const isLiked = likedIds.has(id);
      const newLikedIds = new Set(likedIds);
      
      if (isLiked) {
        newLikedIds.delete(id);
      } else {
        newLikedIds.add(id);
      }
      setLikedIds(newLikedIds);
      localStorage.setItem('likedConfessions', JSON.stringify([...newLikedIds]));

      const res = await fetch(`/api/confessions/${id}/like`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setConfessions(prev =>
          prev.map(c => c.id === id ? { ...c, likes_count: data.data.likes_count } : c)
        );
      }
    } catch (err) {
      console.error('点赞失败:', err);
    }
  };

  const toggleComments = (id: number) => {
    setExpandedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
        // 展开时加载评论
        loadComments(id);
        // 更新浏览数
        updateViewCount(id);
      }
      return newSet;
    });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return '刚刚';
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const escapeHtml = (str: string) => {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  const getCategoryEmoji = (name: string) => {
    const emojis: { [key: string]: string } = {
      '暗恋': '🌙', '告白': '💌', '脱单': '💑', '失恋': '🌧️', '校园生活': '🎓',
    };
    return emojis[name] || '📝';
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pb-20">
      {/* 分类筛选 - 毛玻璃效果 */}
      <div className="sticky top-14 z-20 py-4 mb-6 backdrop-blur-xl bg-white/50 rounded-2xl shadow-sm border border-white/60">
        <div className="flex flex-wrap gap-2 px-4">
        <button
          onClick={() => { setSelectedCategory(null); setPage(1); }}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 ${
            selectedCategory === null
              ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-200/50'
              : 'bg-white text-pink-700 hover:bg-pink-50 shadow-sm'
          }`}
        >
          全部
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => { setSelectedCategory(cat.id); setPage(1); }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 ${
              selectedCategory === cat.id
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-200/50'
                : 'bg-white text-pink-700 hover:bg-pink-50 shadow-sm'
            }`}
          >
            {getCategoryEmoji(cat.name)} {cat.name}
          </button>
        ))}
      </div>
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="h-20 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
        </div>
      )}

      {/* 表白列表 */}
      <div className="space-y-4">
        {confessions.map((confession, index) => (
          <div
            key={confession.id}
            className="card-animate bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-pink-100/50 hover:shadow-xl hover:shadow-pink-100/50 transition-all duration-300 hover:-translate-y-1 group"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            {/* 分类标签 */}
            {confession.categories && (
              <div className="mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-pink-100 to-rose-100 text-pink-700 rounded-full text-xs font-medium shadow-sm">
                  {getCategoryEmoji(confession.categories.name)} {confession.categories.name}
                </span>
              </div>
            )}

            {/* 内容 */}
            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap mb-4 text-[15px]">
              {escapeHtml(confession.content)}
            </p>

            {/* 作者 */}
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white text-sm font-medium shadow-md">
                  {confession.is_anonymous ? '匿' : (confession.author_name?.charAt(0) || '游')[0]}
                </div>
                <div>
                  <span className="font-medium text-gray-700">{confession.is_anonymous ? '匿名用户' : (confession.author_name || '匿名用户')}</span>
                  <span className="mx-1.5 text-gray-300">·</span>
                  <span className="text-gray-400">{formatDate(confession.created_at)}</span>
                </div>
              </div>
            </div>

            {/* 操作栏 */}
            <div className="flex items-center gap-3 pt-3 border-t border-pink-100/50">
              <button
                onClick={() => handleLike(confession.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 ${
                  likedIds.has(confession.id)
                    ? 'bg-rose-100 text-rose-600 shadow-sm'
                    : 'hover:bg-pink-50 text-gray-500 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 transition-transform duration-200 ${likedIds.has(confession.id) ? 'fill-current scale-110' : 'group-hover:scale-110'}`} />
                <span className="text-sm font-medium">{confession.likes_count}</span>
              </button>
              <button
                onClick={() => toggleComments(confession.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 ${
                  expandedComments.has(confession.id)
                    ? 'bg-pink-100 text-pink-600 shadow-sm'
                    : 'hover:bg-pink-50 text-gray-500 hover:text-pink-500'
                }`}
              >
                <MessageCircle className={`w-4 h-4 transition-transform duration-200 ${expandedComments.has(confession.id) ? 'fill-current scale-110' : 'group-hover:scale-110'}`} />
                <span className="text-sm font-medium">{confession.comments_count}</span>
              </button>
              <div className="flex items-center gap-1.5 text-gray-400 ml-auto px-3 py-2 rounded-full bg-gray-50/50">
                <Eye className="w-4 h-4" />
                <span className="text-sm">{confession.views_count || 0}</span>
              </div>
            </div>

            {/* 展开的评论 */}
            {expandedComments.has(confession.id) && (
              <div className="mt-4 pt-4 border-t border-pink-100/50 space-y-3 animate-in slide-in-from-top-2 duration-300">
                {/* 评论列表 */}
                {commentsLoading.has(confession.id) ? (
                  <div className="text-center py-4">
                    <div className="w-5 h-5 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto" />
                  </div>
                ) : (
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {comments[confession.id]?.length > 0 ? (
                      comments[confession.id].map(comment => (
                        <div key={comment.id} className="bg-gradient-to-r from-pink-50 to-rose-50/50 rounded-xl p-3 shadow-sm">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-300 to-rose-400 flex items-center justify-center text-white text-xs shadow-sm">
                              {comment.is_anonymous ? '匿' : (comment.author_name?.charAt(0) || '游')[0]}
                            </div>
                            <span className="text-xs font-medium text-pink-700">
                              {comment.is_anonymous ? '匿名' : (comment.author_name || '匿名')}
                            </span>
                            <span className="text-xs text-gray-400">{formatDate(comment.created_at)}</span>
                          </div>
                          <p className="text-sm text-gray-700 ml-8">{escapeHtml(comment.content)}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-400 text-center py-3">暂无评论，快来抢沙发吧~</p>
                    )}
                  </div>
                )}

                {/* 评论输入框 */}
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id={`anon-${confession.id}`}
                      checked={commentAnon[confession.id] !== false}
                      onCheckedChange={(checked) => setCommentAnon(prev => ({ ...prev, [confession.id]: checked as boolean }))}
                    />
                    <Label htmlFor={`anon-${confession.id}`} className="text-xs text-gray-600 cursor-pointer">匿名</Label>
                    {!commentAnon[confession.id] && (
                      <Input
                        placeholder="你的昵称"
                        value={commentNames[confession.id] || ''}
                        onChange={(e) => setCommentNames(prev => ({ ...prev, [confession.id]: e.target.value }))}
                        className="w-24 h-7 text-xs"
                      />
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="写下你的评论..."
                      value={commentInputs[confession.id] || ''}
                      onChange={(e) => setCommentInputs(prev => ({ ...prev, [confession.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && submitComment(confession.id)}
                      className="flex-1"
                    />
                    <Button
                      onClick={() => submitComment(confession.id)}
                      disabled={submittingComments.has(confession.id) || !commentInputs[confession.id]?.trim()}
                      className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-md hover:shadow-lg transition-all"
                      size="sm"
                    >
                      {submittingComments.has(confession.id) ? '发送中' : '发送'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {confessions.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-pink-50 flex items-center justify-center">
            <Heart className="w-10 h-10 text-pink-300" />
          </div>
          <p className="text-gray-400">还没有表白内容，快来发布第一条吧！</p>
        </div>
      )}
    </div>
  );
}

// ============ 信息差板块 ============
interface InfoPost {
  id: number;
  title: string;
  content: string | null;
  author_name: string | null;
  is_anonymous: boolean;
  attachment_url: string | null;
  attachment_name: string | null;
  attachment_type: string | null;
  likes_count: number;
  views_count: number;
  created_at: string;
}

interface InfoSectionRef {
  refresh: () => void;
}

const InfoSection = forwardRef<InfoSectionRef>((_, ref) => {
  const [posts, setPosts] = useState<InfoPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [viewedIds, setViewedIds] = useState<Set<number>>(new Set());

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/infos?page=1&pageSize=50');
      const data = await res.json();
      if (data.success) {
        setPosts(data.data);
      }
    } catch (err) {
      console.error('获取信息失败:', err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPosts();
    const stored = localStorage.getItem('likedInfos');
    if (stored) {
      setLikedIds(new Set(JSON.parse(stored)));
    }
    const viewedStored = localStorage.getItem('viewedInfos');
    if (viewedStored) {
      setViewedIds(new Set(JSON.parse(viewedStored)));
    }
  }, [fetchPosts]);

  // 更新浏览数
  const updateViewCount = async (infoId: number) => {
    if (viewedIds.has(infoId)) return;
    
    try {
      await fetch(`/api/infos/${infoId}/view`, { method: 'POST' });
      setViewedIds(prev => {
        const newSet = new Set(prev);
        newSet.add(infoId);
        localStorage.setItem('viewedInfos', JSON.stringify([...newSet]));
        return newSet;
      });
      setPosts(prev =>
        prev.map(p => p.id === infoId ? { ...p, views_count: (p.views_count || 0) + 1 } : p)
      );
    } catch (err) {
      console.error('更新浏览数失败:', err);
    }
  };

  // 暴露刷新方法给父组件
  useImperativeHandle(ref, () => ({
    refresh: fetchPosts,
  }), [fetchPosts]);

  const handleLike = async (id: number) => {
    try {
      const isLiked = likedIds.has(id);
      const newLikedIds = new Set(likedIds);
      
      if (isLiked) {
        newLikedIds.delete(id);
      } else {
        newLikedIds.add(id);
      }
      setLikedIds(newLikedIds);
      localStorage.setItem('likedInfos', JSON.stringify([...newLikedIds]));

      const res = await fetch(`/api/infos/${id}/like`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setPosts(prev =>
          prev.map(p => p.id === id ? { ...p, likes_count: data.data.likes_count } : p)
        );
      }
    } catch (err) {
      console.error('点赞失败:', err);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN');
  };

  const escapeHtml = (str: string) => {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const getFileIcon = (type: string | null) => {
    if (type?.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
    if (type?.includes('zip') || type?.includes('rar') || type?.includes('tar')) return <FileArchive className="w-5 h-5" />;
    return <FileArchive className="w-5 h-5" />;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">信息差</h2>
        <p className="text-blue-500/80">分享有价值的信息、图片和资源</p>
      </div>

      {/* 信息列表 */}
      <div className="grid gap-4 md:grid-cols-2">
        {loading ? (
          <div className="col-span-2 text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="col-span-2 text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
              <FileText className="w-10 h-10 text-blue-300" />
            </div>
            <p className="text-blue-400">暂无信息，快来发布第一条吧！</p>
          </div>
        ) : (
          posts.map((post, index) => (
            <div
              key={post.id}
              className="card-animate bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-blue-100/50 hover:shadow-xl hover:shadow-blue-100/50 transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
              style={{ animationDelay: `${index * 80}ms` }}
              onClick={() => updateViewCount(post.id)}
            >
              <h3 className="text-lg font-semibold text-blue-900 mb-2 group-hover:text-blue-600 transition-colors">
                {escapeHtml(post.title)}
              </h3>
              {post.content && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {escapeHtml(post.content)}
                </p>
              )}
              
              {/* 附件 */}
              {post.attachment_url && (
                <a
                  href={post.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl mb-3 hover:from-blue-100 hover:to-cyan-100 transition-colors shadow-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  {getFileIcon(post.attachment_type)}
                  <span className="text-sm text-blue-700 truncate flex-1 font-medium">
                    {post.attachment_name || '附件'}
                  </span>
                  <Download className="w-4 h-4 text-blue-500" />
                </a>
              )}

              {/* 作者信息 */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white text-xs font-medium shadow-md">
                    {post.is_anonymous ? '匿' : (post.author_name?.charAt(0) || '游')[0]}
                  </div>
                  <span className="text-gray-600">{post.is_anonymous ? '匿名用户' : (post.author_name || '匿名用户')}</span>
                </div>
                <span className="text-gray-400">{formatDate(post.created_at)}</span>
              </div>

              {/* 操作栏 */}
              <div className="flex items-center gap-3 pt-3 border-t border-blue-100/50">
                <button
                  onClick={(e) => { e.stopPropagation(); handleLike(post.id); }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 ${
                    likedIds.has(post.id)
                      ? 'bg-blue-100 text-blue-600 shadow-sm'
                      : 'hover:bg-blue-50 text-gray-500 hover:text-blue-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 transition-transform duration-200 ${likedIds.has(post.id) ? 'fill-current scale-110' : 'group-hover:scale-110'}`} />
                  <span className="text-sm font-medium">{post.likes_count}</span>
                </button>
                <div className="flex items-center gap-1.5 text-gray-400 ml-auto px-3 py-2 rounded-full bg-gray-50/50">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">{post.views_count}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {posts.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
            <FileText className="w-10 h-10 text-blue-300" />
          </div>
          <p className="text-blue-400">暂无信息，快来发布第一条吧！</p>
        </div>
      )}
    </div>
  );
});

InfoSection.displayName = 'InfoSection';

// ============ 工具板块 ============
function ToolsSection() {
  return (
    <div className="max-w-2xl mx-auto px-4 pb-20 flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-100 to-green-100 flex items-center justify-center shadow-lg shadow-emerald-100">
          <Wrench className="w-12 h-12 text-emerald-500" />
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent mb-4">工具板块</h2>
        <p className="text-gray-500 text-lg mb-2">更多实用工具正在开发中...</p>
        <p className="text-emerald-500 font-medium">敬请期待！</p>
      </div>
    </div>
  );
}

// ============ 导航栏组件 ============
function Navbar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
  const tabs = [
    { id: 'campus', name: '校园墙', icon: Heart },
    { id: 'info', name: '信息差', icon: Zap },
    { id: 'tools', name: '工具', icon: Wrench },
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="知差" className="w-10 h-10 rounded-full object-cover shadow-md" />
            <div className="flex flex-col">
              <span className="text-lg font-bold text-gray-800 leading-tight">知差</span>
              <span className="text-[10px] text-gray-400 -mt-0.5">交流决定视野，信息决定成败</span>
            </div>
          </div>

          {/* 标签切换 */}
          <div className="flex items-center gap-1 bg-gray-100/80 backdrop-blur-sm p-1 rounded-xl">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {activeTab === tab.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg shadow-md" />
                  )}
                  <span className="relative flex items-center gap-1.5">
                    <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-white' : ''}`} />
                    {tab.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

// ============ 发布表白对话框 ============
function ConfessionDialog({ categories, onSuccess }: { categories: Category[]; onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    if (content.length > 2000) {
      alert('表白内容不能超过2000字');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/confessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          author_name: isAnonymous ? null : authorName.trim() || null,
          is_anonymous: isAnonymous,
          category_id: categoryId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setContent('');
        setAuthorName('');
        setIsAnonymous(true);
        setCategoryId(null);
        setOpen(false);
        onSuccess();
      } else {
        alert(data.error || '发布失败');
      }
    } catch (err) {
      alert('发布失败，请重试');
    }
    setSubmitting(false);
  };

  const escapeHtml = (str: string) => {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg z-50">
          <span className="text-2xl">+</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-pink-700">发布表白</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Textarea
              placeholder="说出你的心里话..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[120px] resize-none border-pink-200 focus:border-pink-400"
              maxLength={2000}
            />
            <p className="text-xs text-gray-400 text-right mt-1">{content.length}/2000</p>
          </div>

          <Select value={categoryId?.toString() || ''} onValueChange={(v) => setCategoryId(parseInt(v))}>
            <SelectTrigger className="border-pink-200">
              <SelectValue placeholder="选择分类" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Checkbox
              id="anonymous"
              checked={isAnonymous}
              onCheckedChange={(checked) => setIsAnonymous(checked as boolean)}
            />
            <Label htmlFor="anonymous" className="text-sm text-gray-600">匿名发布</Label>
          </div>

          {!isAnonymous && (
            <Input
              placeholder="你的昵称"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              maxLength={50}
              className="border-pink-200"
            />
          )}

          <Button
            onClick={handleSubmit}
            disabled={submitting || !content.trim()}
            className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
          >
            {submitting ? '发布中...' : '发布表白'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============ 发布信息对话框 ============
function InfoDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [infoType, setInfoType] = useState('text');

  const handleSubmit = async () => {
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/infos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim() || null,
          type: infoType,
          author_name: isAnonymous ? null : authorName.trim() || null,
          is_anonymous: isAnonymous,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTitle('');
        setContent('');
        setAuthorName('');
        setIsAnonymous(true);
        setOpen(false);
        onSuccess();
      } else {
        alert(data.error || '发布失败');
      }
    } catch (err) {
      alert('发布失败，请重试');
    }
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg z-50">
          <span className="text-2xl">+</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-blue-700">发布信息</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <select
            value={infoType}
            onChange={(e) => setInfoType(e.target.value)}
            className="w-full px-3 py-2 border border-blue-200 rounded-md focus:outline-none focus:border-blue-400"
          >
            <option value="text">文字信息</option>
            <option value="resource">资源分享</option>
            <option value="cooperation">寻求合作</option>
            <option value="help">求助</option>
          </select>

          <Input
            placeholder="信息标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            className="border-blue-200 focus:border-blue-400"
          />

          <div>
            <Textarea
              placeholder="详细信息（可选）..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[100px] resize-none border-blue-200 focus:border-blue-400"
              maxLength={5000}
            />
            <p className="text-xs text-gray-400 text-right mt-1">{content.length}/5000</p>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="info-anonymous"
              checked={isAnonymous}
              onCheckedChange={(checked) => setIsAnonymous(checked as boolean)}
            />
            <Label htmlFor="info-anonymous" className="text-sm text-gray-600">匿名发布</Label>
          </div>

          {!isAnonymous && (
            <Input
              placeholder="你的昵称"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              maxLength={50}
              className="border-blue-200"
            />
          )}

          <Button
            onClick={handleSubmit}
            disabled={submitting || !title.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
          >
            {submitting ? '发布中...' : '发布信息'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============ 主页面 ============
export default function HomePage() {
  const [activeTab, setActiveTab] = useState('campus');
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (data.success) setCategories(data.data);
      });
  }, []);

  // InfoSection 的 ref，用于局部刷新列表
  const infoSectionRef = useRef<InfoSectionRef>(null);

  const refreshConfessions = () => {
    window.location.reload();
  };

  const refreshInfos = () => {
    // 只刷新信息列表，不刷新整个页面
    infoSectionRef.current?.refresh();
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* 动态渐变背景 */}
      <div className="fixed inset-0 -z-10">
        {/* 校园墙背景 - 温暖的玫瑰粉渐变 */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${activeTab === 'campus' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-rose-100 via-pink-50 to-fuchsia-50" />
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-0 w-64 h-64 bg-fuchsia-100/20 rounded-full blur-3xl" />
        </div>
        
        {/* 信息差背景 - 现代的靛蓝渐变 */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${activeTab === 'info' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50" />
          <div className="absolute top-0 left-1/3 w-96 h-96 bg-cyan-200/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-0 w-80 h-80 bg-sky-200/20 rounded-full blur-3xl" />
          <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-blue-200/20 rounded-full blur-3xl" />
        </div>
        
        {/* 工具板块背景 - 清新绿色 */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${activeTab === 'tools' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50" />
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-green-200/20 rounded-full blur-3xl" />
        </div>
      </div>
      
      <Sakura activeTab={activeTab} />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 用户须知弹窗 */}
      <UserNoticeDialog />

      {/* 板块内容 */}
      {activeTab === 'campus' && (
        <>
          <CampusWall />
          <ConfessionDialog categories={categories} onSuccess={refreshConfessions} />
        </>
      )}
      {activeTab === 'info' && (
        <>
          <InfoSection ref={infoSectionRef} />
          <InfoDialog onSuccess={refreshInfos} />
        </>
      )}
      {activeTab === 'tools' && <ToolsSection />}

      <UserNoticeDialog />
      <MusicPlayer />
    </div>
  );
}
