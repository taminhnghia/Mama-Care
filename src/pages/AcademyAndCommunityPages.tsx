import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Flag, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMMUNITY_GROUPS } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';
import type { CommunityPost } from '../types/domain';
import { parseJsonSafe, readApiResponse } from '../lib/api';

export const AcademyPage: React.FC<{ categorySlug?: string; section?: 'videos' | 'experts' | 'workshops' }> = ({
  categorySlug,
  section,
}) => {
  const { articles, navigate } = useApp();
  const filtered = categorySlug ? articles.filter((a) => a.categorySlug === categorySlug) : articles;

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">Mama Academy · Biên tập có kiểm duyệt</p>
          <h1 className="text-2xl md:text-3xl font-bold">
            {section === 'videos'
              ? 'Thư viện Video (Chờ cấu hình)'
              : section === 'experts'
                ? 'Hội đồng Chuyên gia'
                : section === 'workshops'
                  ? 'Workshop & Sự kiện'
                  : 'Kiến thức đồng hành cùng mẹ'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['/academy', 'Bài viết'],
            ['/academy/videos', 'Video'],
            ['/academy/experts', 'Chuyên gia'],
            ['/academy/workshops', 'Workshop'],
          ].map(([href, label]) => (
            <button
              key={href}
              type="button"
              onClick={() => navigate(href)}
              className="px-3.5 py-1.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-xs font-medium hover:bg-[#F1E8DF] dark:hover:bg-[#232D27]"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {section === 'videos' || section === 'experts' || section === 'workshops' ? (
        <div className="p-10 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] text-center space-y-3">
          <BookOpen className="w-7 h-7 text-[#426D58] mx-auto" />
          <p className="text-sm font-semibold">
            {section === 'experts'
              ? 'Hồ sơ chuyên gia chỉ được hiển thị sau khi xác thực thông tin hành nghề thật.'
              : 'Nội dung mục này đang ở trạng thái Pending Configuration.'}
          </p>
          <p className="text-xs text-[#786F65] max-w-md mx-auto">
            Mama Care 360 không tạo hồ sơ chuyên gia hoặc lịch sự kiện giả. Vui lòng xem các bài viết tham khảo đã duyệt bên dưới.
          </p>
          <button type="button" onClick={() => navigate('/academy')} className="px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs font-medium">
            Xem bài viết
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((art) => (
            <article
              key={art.id}
              onClick={() => navigate(`/academy/article/${art.slug}`)}
              className="cursor-pointer rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] overflow-hidden bg-[#FFFCF7] dark:bg-[#1C2420] hover:border-[#426D58] transition-colors flex flex-col"
            >
              <SafeImage src={art.image} alt={art.title} aspectClass="aspect-[16/9]" />
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#786F65] dark:text-[#A9A39A]">
                  {art.categoryName} · {art.readTimeMin} phút đọc · {art.updatedAt}
                </p>
                <h2 className="mt-2 text-lg font-semibold leading-snug">{art.title}</h2>
                <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">{art.excerpt}</p>
                <p className="mt-auto pt-4 text-xs text-[#426D58] dark:text-[#98BBA9] font-medium">
                  Trạng thái duyệt: {art.reviewStatus} · Người duyệt: {art.reviewerName}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const ArticleDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { articles, navigate } = useApp();
  const article = articles.find((a) => a.slug === slug);
  if (!article) {
    return (
      <div className="max-w-[760px] mx-auto px-4 py-16 text-center">
        <p className="text-sm text-[#786F65]">Không tìm thấy bài viết.</p>
        <button type="button" onClick={() => navigate('/academy')} className="mt-4 px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm">Quay lại Academy</button>
      </div>
    );
  }
  return (
    <article className="max-w-[820px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <p className="text-xs text-[#786F65]">
        <button type="button" onClick={() => navigate('/academy')} className="hover:underline">Mama Academy</button>
        {' / '}{article.categoryName}
      </p>
      <h1 className="text-2xl md:text-4xl font-bold leading-tight">{article.title}</h1>
      <p className="text-xs text-[#786F65] dark:text-[#A9A39A] pb-4 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        Tác giả: {article.authorName} · Duyệt: {article.reviewerName} · Cập nhật: {article.updatedAt} · {article.reviewStatus}
      </p>
      <div className="rounded-lg overflow-hidden border border-[#E3DBD0] dark:border-[#2C3932]">
        <SafeImage src={article.image} alt={article.title} aspectClass="aspect-[16/9]" />
      </div>
      <div className="space-y-4 text-base leading-relaxed text-[#26382E] dark:text-[#EAE5DD]">
        {article.content.map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <div className="p-4 rounded-md bg-[#F1E8DF]/65 dark:bg-[#1E2622] border border-[#E3DBD0] dark:border-[#2C3932] text-xs text-[#786F65] dark:text-[#B9B2A8]">
        <strong>Nguồn tham khảo:</strong> {article.sourceNote}
      </div>
    </article>
  );
};

export const CommunityPage: React.FC<{ groupSlug?: string }> = ({ groupSlug }) => {
  const { notify, navigate } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [alias, setAlias] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetGroup, setTargetGroup] = useState(groupSlug || COMMUNITY_GROUPS[0].slug);

  const loadPosts = () => {
    setLoading(true);
    fetch('/api/community')
      .then((r) => (r.ok ? parseJsonSafe<{ items?: CommunityPost[] }>(r) : null))
      .then((d) => setPosts(d?.items || []))
      .catch(() => null)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const visible = groupSlug ? posts.filter((p) => p.groupSlug === groupSlug) : posts;

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupSlug: targetGroup, authorAlias: alias, title, body }),
      });
      const data = await readApiResponse<{ post: CommunityPost }>(res, 'Không thể đăng bài');
      setPosts((prev) => [data.post, ...prev]);
      setTitle('');
      setBody('');
      notify('Đã đăng bài viết bằng tên hiển thị trong phiên Demo.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Lỗi đăng bài', 'error');
    }
  };

  const reportPost = async (id: string) => {
    const res = await fetch(`/api/community/posts/${id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Báo cáo kiểm duyệt từ người dùng' }),
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      notify('Đã gửi báo cáo tới quản trị viên.', 'info');
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        <div className="flex items-center gap-2 text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Mama Community · Không tạo bài viết giả</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold">Cộng đồng có kiểm duyệt</h1>
        <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">
          Sử dụng tên hiển thị riêng thay cho tên thật. Không công khai thông tin thai kỳ hoặc sức khỏe mặc định.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => navigate('/community')} className={`px-3 py-1.5 rounded-md border text-xs font-medium ${!groupSlug ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]' : 'border-[#E3DBD0] dark:border-[#2C3932]'}`}>Tất cả nhóm</button>
        {COMMUNITY_GROUPS.map((g) => (
          <button key={g.slug} type="button" onClick={() => navigate(`/community/group/${g.slug}`)} className={`px-3 py-1.5 rounded-md border text-xs font-medium ${groupSlug === g.slug ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]' : 'border-[#E3DBD0] dark:border-[#2C3932]'}`}>
            {g.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={submitPost} className="lg:col-span-5 p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-3 h-fit">
          <h2 className="text-base font-semibold">Đăng bài chia sẻ (ẩn danh)</h2>
          <input required value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Tên hiển thị (vd: Mẹ Bông)" className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          <select value={targetGroup} onChange={(e) => setTargetGroup(e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm">
            {COMMUNITY_GROUPS.map((g) => <option key={g.slug} value={g.slug}>{g.name}</option>)}
          </select>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề ngắn" className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Chia sẻ của bạn (không đăng thông tin cá nhân nhạy cảm)..." className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Đăng bài</button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <p className="text-sm text-[#786F65]">Đang tải bài viết...</p>
          ) : visible.length === 0 ? (
            <p className="text-sm text-[#786F65] p-8 border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg text-center">Chưa có bài viết trong nhóm này.</p>
          ) : (
            visible.map((p) => (
              <div key={p.id} className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-2">
                <div className="flex items-center justify-between text-xs text-[#786F65]">
                  <span>{p.authorAlias} · {p.createdAt}</span>
                  <button type="button" onClick={() => reportPost(p.id)} className="inline-flex items-center gap-1 hover:text-red-600">
                    <Flag className="w-3.5 h-3.5" /> Báo cáo
                  </button>
                </div>
                <h3 className="text-base font-semibold">{p.title}</h3>
                <p className="text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">{p.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const AssistantPage: React.FC = () => {
  const { aiConfigured } = useApp();
  const [mode, setMode] = useState<'product' | 'shopping' | 'order' | 'knowledge' | 'cskh' | 'partner' | 'escalation'>('knowledge');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; sources?: string[] }>>([
    {
      role: 'assistant',
      text: 'Xin chào! Tôi là Trợ lý Mama AI. Tôi chỉ trả lời dựa trên sản phẩm Demo, bài viết Mama Academy đã duyệt và chính sách của Mama Care 360. Tôi không chẩn đoán bệnh hoặc kê đơn — khi gặp dấu hiệu bất thường khẩn cấp, hãy liên hệ cơ sở y tế hoặc gọi 115.',
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = input.trim();
    if (!prompt || sending) return;
    setError('');
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text: prompt }];
    setMessages(nextHistory);
    setSending(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          mode,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await readApiResponse<{ reply: string; sources?: string[] }>(res, 'Lỗi phản hồi AI');
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply, sources: data.sources }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa thể kết nối trợ lý AI');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="pb-5 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        <div className="flex items-center gap-2 text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">
          <MessageSquare className="w-4 h-4" />
          <span>Mama AI Assistant · Server-side RAG</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold">Trợ lý AI Mama Care 360</h1>
        <p className="mt-1.5 text-xs text-[#786F65] dark:text-[#A9A39A]">
          Chỉ sử dụng nguồn đã duyệt (sản phẩm Demo, FAQ, Academy, chính sách). {aiConfigured ? 'Đã sẵn sàng kết nối máy chủ.' : 'Chờ cấu hình GEMINI_API_KEY ở máy chủ.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          ['knowledge', 'Kiến thức'],
          ['product', 'Thông tin sản phẩm'],
          ['shopping', 'Hỗ trợ mua sắm'],
          ['order', 'Hỗ trợ đơn hàng'],
          ['cskh', 'Chăm sóc khách hàng'],
          ['partner', 'Chính sách đối tác'],
          ['escalation', 'Chuyển nhân viên'],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k as typeof mode)}
            className={`px-3 py-1.5 rounded-md border text-xs font-medium ${
              mode === k
                ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]'
                : 'border-[#E3DBD0] dark:border-[#2C3932]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-3 rounded-lg text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#426D58] text-[#FFFCF7]'
                    : 'bg-[#F1E8DF] dark:bg-[#232D27] text-[#26382E] dark:text-[#F1ECE4]'
                }`}
              >
                <p>{m.text}</p>
                {m.sources && m.sources.length > 0 && (
                  <p className="mt-2 pt-2 border-t border-[#E3DBD0]/70 dark:border-[#34423A] text-[11px] opacity-80">
                    Nguồn tham khảo: {m.sources.join(' · ')}
                  </p>
                )}
              </div>
            </div>
          ))}
          {sending && <p className="text-xs text-[#786F65]">Đang tra cứu nguồn được duyệt...</p>}
        </div>

        {error && (
          <div className="mx-5 mb-2 p-2.5 rounded-md bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={sendMessage} className="p-3 border-t border-[#E3DBD0] dark:border-[#2C3932] flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Đặt câu hỏi về chính sách giao hàng, cách tính ngày dự sinh, sản phẩm..."
            className="flex-1 px-3.5 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm focus:outline-none focus:border-[#426D58]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] disabled:opacity-60"
          >
            <Send className="w-4 h-4" /> Gửi
          </button>
        </form>
      </div>
    </div>
  );
};
