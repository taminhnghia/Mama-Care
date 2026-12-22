import React, { useState } from 'react';
import { Award, Building2, CheckCircle2, Copy, Handshake, LogOut, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVnd } from '../lib/format';
import { readApiResponse } from '../lib/api';

export const RewardsPage: React.FC<{ tab?: 'overview' | 'benefits' | 'redeem' }> = ({ tab = 'overview' }) => {
  const { user, navigate, signInWithGoogle, googleAuthBusy } = useApp();
  const tiers = [
    { name: 'Mama Bronze', min: '0 điểm', benefit: 'Tích 1 điểm / 10.000đ đơn hợp lệ (cấu hình Demo)' },
    { name: 'Mama Silver', min: '500 điểm', benefit: 'Ưu đãi sinh nhật & hỗ trợ sớm (chờ kích hoạt)' },
    { name: 'Mama Gold', min: '1.500 điểm', benefit: 'Quà tri ân theo đợt & ưu tiên workshop' },
    { name: 'Mama Platinum', min: '3.000 điểm', benefit: 'Miễn phí giao tiêu chuẩn & chăm sóc riêng' },
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">Mama Rewards · Loyalty Engine</p>
          <h1 className="text-2xl md:text-3xl font-bold">Quyền lợi thành viên</h1>
        </div>
        <div className="flex gap-2">
          {[
            ['/rewards', 'Tổng quan'],
            ['/rewards/benefits', 'Hạng thành viên'],
            ['/rewards/redeem', 'Đổi ưu đãi'],
          ].map(([href, label]) => (
            <button key={href} type="button" onClick={() => navigate(href)} className="px-3.5 py-1.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-xs font-medium hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors whitespace-nowrap">
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/55 dark:bg-[#1E2622] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#786F65] dark:text-[#B9B2A8]">Hạng hiện tại: <strong>{user?.membershipTier || 'Chưa đăng nhập'}</strong></p>
          <p className="text-2xl font-bold tabular-nums mt-1">{user?.pointsBalance ?? 0} điểm</p>
          <p className="text-xs text-[#786F65] dark:text-[#B9B2A8] mt-1">Điểm chỉ ghi nhận khi đơn giao thành công và tự động đối ứng khi hủy / hoàn hàng.</p>
          {!user && (
            <button
              type="button"
              disabled={googleAuthBusy}
              onClick={async () => {
                const ok = await signInWithGoogle();
                if (ok) navigate('/account');
              }}
              className="mt-4 inline-flex items-center gap-2.5 px-4 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-xs font-semibold text-[#26382E] dark:text-[#F1ECE4] hover:border-[#426D58] transition-colors disabled:opacity-60"
            >
              <GoogleMark />
              {googleAuthBusy ? 'Đang kết nối...' : 'Tham gia 1 chạm với Google'}
            </button>
          )}
        </div>
        <Award className="w-9 h-9 text-[#426D58] dark:text-[#98BBA9] shrink-0" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiers.map((t) => (
          <div key={t.name} className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
            <h2 className="text-base font-semibold">{t.name}</h2>
            <p className="text-xs font-mono text-[#426D58] dark:text-[#98BBA9] mt-1">{t.min}</p>
            <p className="text-xs text-[#786F65] dark:text-[#B9B2A8] mt-3 leading-relaxed">{t.benefit}</p>
          </div>
        ))}
      </div>

      {tab === 'redeem' && (
        <div className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] text-sm text-[#786F65]">
          Danh mục đổi điểm đang ở chế độ Demo — chưa trừ điểm thật và sẽ đồng bộ với NEXO CRM khi cấu hình.
        </div>
      )}
    </div>
  );
};

const GoogleMark: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
  </svg>
);

export const AuthPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const { setSession, signInWithGoogle, googleAuthBusy, navigate, notify } = useApp();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [requestedRole, setRequestedRole] = useState('registered_customer');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogleLogin = async () => {
    setError('');
    const ok = await signInWithGoogle();
    if (ok) navigate('/account');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = mode === 'register' ? { displayName, email, password, requestedRole } : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await readApiResponse<any>(res, 'Chưa thể xác thực');
      setSession(data.token, data.user);
      notify(mode === 'register' ? 'Đăng ký thành công (phiên Demo)' : 'Đăng nhập thành công', 'success');
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi xác thực');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto px-4 py-14">
      <div className="p-7 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] space-y-5">
        <div>
          <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium">Mama Care 360 · Thành viên</p>
          <h1 className="text-2xl font-bold mt-1">{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản mới'}</h1>
          <p className="text-xs text-[#786F65] dark:text-[#B9B2A8] mt-1">
            Đăng ký thành viên 1 chạm qua Google ID — không cần mật khẩu, bảo mật dữ liệu riêng tư.
          </p>
        </div>

        {/* 1-Tap Google Sign-In */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleAuthBusy || busy}
          className="w-full py-3 px-4 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-white dark:bg-[#161E1A] text-sm font-semibold text-[#26382E] dark:text-[#F1ECE4] hover:border-[#426D58] hover:bg-[#F1E8DF]/40 dark:hover:bg-[#232D27] transition-all flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-60"
        >
          <GoogleMark />
          <span>
            {googleAuthBusy
              ? 'Đang xác thực Google...'
              : mode === 'register'
                ? 'Đăng ký 1 chạm với Google'
                : 'Tiếp tục với Google'}
          </span>
        </button>

        <div className="flex items-center gap-3 text-[11px] text-[#786F65] dark:text-[#A9A39A]">
          <span className="h-px flex-1 bg-[#E3DBD0] dark:bg-[#2C3932]" />
          <span>hoặc tài khoản Demo nội bộ</span>
          <span className="h-px flex-1 bg-[#E3DBD0] dark:bg-[#2C3932]" />
        </div>

        {error && <p className="text-xs text-red-600 p-2.5 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Tên hiển thị</label>
                <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Nhóm nhu cầu (tùy chọn)</label>
                <select value={requestedRole} onChange={(e) => setRequestedRole(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm">
                  <option value="registered_customer">Khách hàng cá nhân</option>
                  <option value="affiliate">Cộng tác viên (Affiliate)</option>
                  <option value="retailer">Đối tác bán lẻ</option>
                  <option value="pharmacy">Nhà thuốc</option>
                  <option value="distributor">Nhà phân phối</option>
                </select>
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Mật khẩu</label>
            <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          </div>
          <button type="submit" disabled={busy || googleAuthBusy} className="w-full py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947] transition-colors disabled:opacity-60">
            {busy ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập (Demo)' : 'Đăng ký (Demo)'}
          </button>
        </form>
        <div className="pt-3 border-t border-[#E3DBD0] dark:border-[#2C3932] flex items-center justify-between text-xs">
          <button type="button" onClick={() => navigate(mode === 'login' ? '/register' : '/login')} className="text-[#426D58] dark:text-[#98BBA9] hover:underline">
            {mode === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
          </button>
          <button type="button" onClick={() => navigate('/admin')} className="text-[#786F65] hover:underline">
            Admin Login
          </button>
        </div>
        <p className="text-[11px] text-[#786F65] dark:text-[#A9A39A]">
          Tài khoản Google được đồng bộ bảo mật vào Firestore (email tách riêng khỏi hồ sơ hiển thị). Không yêu cầu khai báo tình trạng thai kỳ.
        </p>
      </div>
    </div>
  );
};

export const AccountPage: React.FC<{ section?: string }> = ({ section }) => {
  const { user, signOutAll, setMarketingConsent, navigate, wishlist, products, lastOrder, notify } = useApp();
  const [subStatus, setSubStatus] = useState<'active' | 'paused' | 'cancelled'>('active');
  const [consentBusy, setConsentBusy] = useState(false);

  if (!user) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold">Vui lòng đăng nhập để xem tài khoản</h1>
        <p className="text-sm text-[#786F65]">Bạn vẫn có thể mua sắm và đặt hàng Demo dưới dạng khách (Guest Checkout).</p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => navigate('/login')} className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Đăng nhập</button>
          <button type="button" onClick={() => navigate('/shop')} className="px-5 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-sm font-medium">Mua sắm ngay</button>
        </div>
      </div>
    );
  }

  const handleConsentToggle = async (next: boolean) => {
    setConsentBusy(true);
    try {
      await setMarketingConsent(next);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Chưa thể cập nhật tùy chọn', 'error');
    } finally {
      setConsentBusy(false);
    }
  };

  const initial = (user.displayName || user.email || 'M').charAt(0).toUpperCase();

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        <div className="flex items-center gap-3.5">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-[#E3DBD0] dark:border-[#34423A] shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#426D58] text-[#FFFCF7] flex items-center justify-center text-lg font-semibold shrink-0">
              {initial}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold">{user.displayName}</h1>
            <p className="text-xs text-[#786F65] dark:text-[#B9B2A8]">
              {user.email} · {user.membershipTier} · {user.authProvider === 'google' ? 'Google ID' : 'Phiên Demo'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => { await signOutAll(); navigate('/'); }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-xs font-medium self-start hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Đăng xuất
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          ['/account', 'Tổng quan'],
          ['/account/profile', 'Hồ sơ'],
          ['/account/orders', 'Đơn hàng'],
          ['/account/favorites', 'Yêu thích'],
          ['/account/subscriptions', 'Đặt định kỳ'],
          ['/account/privacy', 'Quyền riêng tư'],
        ].map(([href, label]) => (
          <button key={href} type="button" onClick={() => navigate(href)} className="px-3.5 py-1.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-xs font-medium hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] transition-colors">
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] space-y-4">
        {section === 'favorites' ? (
          <>
            <h2 className="text-base font-semibold">Sản phẩm yêu thích ({wishlist.length})</h2>
            <div className="space-y-2">
              {products.filter((p) => wishlist.includes(p.id)).map((p) => (
                <button key={p.id} type="button" onClick={() => navigate(`/product/${p.slug}`)} className="block w-full text-left p-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-sm hover:border-[#426D58]">
                  {p.name}
                </button>
              ))}
              {wishlist.length === 0 && <p className="text-sm text-[#786F65]">Chưa lưu sản phẩm nào.</p>}
            </div>
          </>
        ) : section === 'orders' ? (
          <>
            <h2 className="text-base font-semibold">Đơn hàng gần đây (phiên Demo)</h2>
            {lastOrder ? (
              <div className="p-4 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] flex justify-between text-sm">
                <span className="font-mono font-semibold">{lastOrder.orderNumber}</span>
                <span className="tabular-nums">{formatVnd(lastOrder.totalVnd)} · {lastOrder.orderStatus}</span>
              </div>
            ) : (
              <p className="text-sm text-[#786F65]">Chưa có đơn hàng nào trong phiên hiện tại.</p>
            )}
          </>
        ) : section === 'subscriptions' ? (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Quản lý đặt mua định kỳ tự nguyện</h2>
            <p className="text-xs text-[#786F65]">Không tự động trừ tiền. Bạn có thể tạm dừng hoặc hủy dễ dàng bất cứ lúc nào.</p>
            <div className="p-4 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>Gói mẫu 30 ngày · Trạng thái: <strong>{subStatus}</strong></span>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setSubStatus('paused'); notify('Đã tạm dừng gói mẫu', 'info'); }} className="px-3 py-1.5 rounded-md border border-[#E3DBD0] text-xs">Tạm dừng</button>
                <button type="button" onClick={() => { setSubStatus('cancelled'); notify('Đã hủy gói mẫu', 'info'); }} className="px-3 py-1.5 rounded-md border border-red-300 text-red-600 text-xs">Hủy gói</button>
              </div>
            </div>
          </div>
        ) : section === 'privacy' ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold"><Shield className="w-4 h-4 text-[#426D58]" /> Quản lý dữ liệu cá nhân</div>
            <p className="text-xs text-[#786F65] dark:text-[#B9B2A8]">Dữ liệu hành trình & sức khỏe được tách biệt khỏi CRM Marketing. Email và tùy chọn liên hệ được lưu riêng biệt.</p>
            <label className="flex items-start gap-3 p-3.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/35 dark:bg-[#161E1A] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(user.marketingConsent)}
                disabled={consentBusy || user.authProvider !== 'google'}
                onChange={(e) => handleConsentToggle(e.target.checked)}
                className="mt-0.5 accent-[#426D58]"
              />
              <span className="text-xs text-[#26382E] dark:text-[#F1ECE4]">
                <strong>Đồng ý nhận bản tin kiến thức qua email</strong>
                <span className="block text-[#786F65] dark:text-[#A9A39A] mt-0.5">
                  {user.authProvider === 'google'
                    ? 'Tự nguyện hoàn toàn — đồng bộ bảo mật trực tiếp với tài khoản Google của bạn trên Firestore.'
                    : 'Đăng nhập bằng Google ID để đồng bộ tùy chọn này trên đám mây.'}
                </span>
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => notify('Đã ghi nhận yêu cầu xuất dữ liệu (Demo)', 'info')} className="px-4 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-xs font-medium">Yêu cầu xuất dữ liệu</button>
              <button type="button" onClick={() => notify('Đã ghi nhận yêu cầu xóa tài khoản (Demo)', 'info')} className="px-4 py-2 rounded-md border border-red-300 text-red-600 text-xs font-medium">Yêu cầu xóa dữ liệu</button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">Tổng quan tài khoản</h2>
            <p className="text-[#786F65] dark:text-[#B9B2A8]">Điểm thưởng: <strong className="tabular-nums text-[#26382E] dark:text-[#F1ECE4]">{user.pointsBalance}</strong></p>
            <p className="text-[#786F65] dark:text-[#B9B2A8]">Sản phẩm yêu thích: <strong className="tabular-nums text-[#26382E] dark:text-[#F1ECE4]">{wishlist.length}</strong></p>
            <p className="text-[#786F65] dark:text-[#B9B2A8]">
              Phương thức đăng nhập: <strong className="text-[#26382E] dark:text-[#F1ECE4]">{user.authProvider === 'google' ? 'Google ID (đồng bộ Firestore)' : 'Tài khoản Demo nội bộ'}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const AffiliatePage: React.FC<{ tab?: string }> = ({ tab }) => {
  const { notify, navigate, brandSettings } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState('');
  const [submittedCode, setSubmittedCode] = useState('');

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/affiliates/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, channel }),
      });
      const data = await readApiResponse<{ affiliate: { code: string } }>(res, 'Lỗi gửi hồ sơ');
      setSubmittedCode(data.affiliate.code);
      notify('Đã gửi hồ sơ cộng tác viên chờ duyệt.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Có lỗi xảy ra', 'error');
    }
  };

  const refUrl = `${brandSettings.domain.replace(/\/+$/, '')}/shop?ref=${submittedCode || 'MAMA-DEMO-A'}`;

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">Mama Affiliate · Minh bạch & Một tầng</p>
          <h1 className="text-2xl md:text-3xl font-bold">Cổng Cộng tác viên (Affiliate)</h1>
          <p className="mt-1 text-xs text-[#786F65]">Hoa hồng chỉ tính trên giao dịch hợp lệ đã duyệt. Tuyệt đối không trả thưởng tuyển dụng đa cấp.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['/affiliate', 'Tổng quan'],
            ['/affiliate/dashboard', 'Dashboard'],
            ['/affiliate/links', 'Link giới thiệu'],
            ['/affiliate/commission', 'Hoa hồng'],
            ['/affiliate/materials', 'Tài liệu'],
          ].map(([href, label]) => (
            <button key={href} type="button" onClick={() => navigate(href)} className="px-3 py-1.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-xs font-medium hover:bg-[#F1E8DF]">
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]"><p className="text-xs text-[#786F65]">Hoa hồng chờ duyệt (Demo)</p><p className="text-2xl font-bold mt-1">0 ₫</p></div>
        <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]"><p className="text-xs text-[#786F65]">Hoa hồng đã duyệt</p><p className="text-2xl font-bold mt-1">0 ₫</p></div>
        <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]"><p className="text-xs text-[#786F65]">Hoa hồng đảo ngược (hoàn hàng)</p><p className="text-2xl font-bold mt-1">0 ₫</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-4">
          <div className="flex items-center gap-2 font-semibold"><Handshake className="w-4 h-4 text-[#426D58]" /> Đăng ký tham gia CTV</div>
          {submittedCode ? (
            <div className="p-4 rounded-md bg-[#E9EFEA] dark:bg-[#1E2E26] text-sm space-y-1">
              <p className="font-semibold inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#426D58]" /> Hồ sơ đã gửi chờ Admin duyệt</p>
              <p className="text-xs font-mono">Mã dự kiến: {submittedCode}</p>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ tên đầy đủ" className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email liên hệ" className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
              <input required value={channel} onChange={(e) => setChannel(e.target.value)} placeholder="Kênh chia sẻ (Facebook, TikTok, Blog...)" className="w-full px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
              <button type="submit" className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Gửi đăng ký CTV</button>
            </form>
          )}
        </div>

        <div className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-4">
          <h2 className="font-semibold">Đường dẫn giới thiệu mẫu ({tab || 'links'})</h2>
          <div className="flex gap-2">
            <input readOnly value={refUrl} className="flex-1 px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#F1E8DF]/50 dark:bg-[#161E1A] text-xs font-mono" />
            <button type="button" onClick={() => { navigator.clipboard?.writeText(refUrl); notify('Đã sao chép đường dẫn mẫu', 'success'); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs">
              <Copy className="w-3.5 h-3.5" /> Sao chép
            </button>
          </div>
          <p className="text-xs text-[#786F65]">
            Cơ chế chống gian lận: Chặn tự giới thiệu, kiểm tra trùng attribution và đảo ngược hoa hồng khi đơn bị hủy/hoàn.
          </p>
        </div>
      </div>
    </div>
  );
};

export const B2BPage: React.FC<{ tab?: string }> = ({ tab }) => {
  const { products, notify, navigate } = useApp();
  const [businessName, setBusinessName] = useState('');
  const [accountType, setAccountType] = useState<'Nhà thuốc' | 'Cửa hàng mẹ và bé' | 'Đại lý' | 'Nhà phân phối' | 'Đối tác bán lẻ' | 'Đối tác tổ chức'>('Nhà thuốc');
  const [taxCode, setTaxCode] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [applied, setApplied] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/b2b/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessName, accountType, taxCode, contactName, phone }),
      });
      const data = await readApiResponse<any>(res, 'Chưa thể gửi đăng ký B2B');
      setApplied(true);
      notify('Đã gửi hồ sơ đăng ký đại lý / B2B chờ xác minh.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Có lỗi xảy ra', 'error');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">Mama B2B Distribution · NEXO ERP Ready</p>
          <h1 className="text-2xl md:text-3xl font-bold">Cổng phân phối B2B</h1>
          <p className="mt-1 text-xs text-[#786F65]">Hạn mức công nợ và giá hợp đồng chính thức sẽ đồng bộ từ NEXO ERP khi API kết nối. Không hiển thị dữ liệu thương mại của đối tác khác.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['/b2b', 'Tổng quan'],
            ['/b2b/catalog', 'Bảng giá sỉ (Demo)'],
            ['/b2b/receivables', 'Công nợ'],
            ['/b2b/register', 'Đăng ký B2B'],
          ].map(([href, label]) => (
            <button key={href} type="button" onClick={() => navigate(href)} className="px-3 py-1.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-xs font-medium hover:bg-[#F1E8DF]">
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Wholesale demo catalog table */}
      <section className="overflow-x-auto border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F1E8DF] dark:bg-[#232D27] text-xs">
            <tr>
              <th className="px-4 py-3 font-semibold">SKU</th>
              <th className="px-4 py-3 font-semibold">Sản phẩm (Demo)</th>
              <th className="px-4 py-3 font-semibold text-right">Giá lẻ mẫu</th>
              <th className="px-4 py-3 font-semibold text-right">Giá sỉ mẫu</th>
              <th className="px-4 py-3 font-semibold text-right">MOQ</th>
              <th className="px-4 py-3 font-semibold text-right">Tồn khả dụng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3DBD0] dark:divide-[#2C3932] tabular-nums">
            {products.flatMap((p) =>
              p.variants.map((v) => (
                <tr key={v.id} className="hover:bg-[#F1E8DF]/35 dark:hover:bg-[#1E2722]">
                  <td className="px-4 py-3 font-mono text-xs">{v.sku}</td>
                  <td className="px-4 py-3">{p.name} — {v.label}</td>
                  <td className="px-4 py-3 text-right">{formatVnd(v.priceVnd)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#426D58] dark:text-[#98BBA9]">{formatVnd(v.wholesalePriceVnd)}</td>
                  <td className="px-4 py-3 text-right">{v.moq}</td>
                  <td className="px-4 py-3 text-right">{v.stockAvailable}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {tab === 'receivables' && (
        <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/50 dark:bg-[#1E2622] text-sm">
          Trạng thái công nợ B2B: <strong>Not Connected (Chờ kết nối NEXO ERP API)</strong>.
        </div>
      )}

      <section className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] max-w-2xl space-y-4">
        <div className="flex items-center gap-2 font-semibold"><Building2 className="w-4 h-4 text-[#426D58]" /> Đăng ký mở tài khoản đối tác B2B</div>
        {applied ? (
          <p className="text-sm text-[#426D58] font-medium">Hồ sơ doanh nghiệp đã được ghi nhận ở trạng thái Chờ xác minh.</p>
        ) : (
          <form onSubmit={handleApply} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Tên nhà thuốc / doanh nghiệp" className="px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm sm:col-span-2" />
            <select value={accountType} onChange={(e) => setAccountType(e.target.value as typeof accountType)} className="px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm">
              <option value="Nhà thuốc">Nhà thuốc</option>
              <option value="Cửa hàng mẹ và bé">Cửa hàng mẹ và bé</option>
              <option value="Đại lý">Đại lý</option>
              <option value="Nhà phân phối">Nhà phân phối</option>
              <option value="Đối tác bán lẻ">Đối tác bán lẻ</option>
              <option value="Đối tác tổ chức">Đối tác tổ chức</option>
            </select>
            <input required value={taxCode} onChange={(e) => setTaxCode(e.target.value)} placeholder="Mã số thuế" className="px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
            <input required value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Người liên hệ" className="px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" className="px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
            <button type="submit" className="sm:col-span-2 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Gửi hồ sơ B2B</button>
          </form>
        )}
      </section>
    </div>
  );
};

export const InfoAndLegalPage: React.FC<{ pageKey: string }> = ({ pageKey }) => {
  const { brandSettings, notify } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const contentMap: Record<string, { title: string; paragraphs: string[] }> = {
    about: {
      title: `Về ${brandSettings.brandName}`,
      paragraphs: [
        `${brandSettings.companyName} xây dựng ${brandSettings.brandName} với sứ mệnh "${brandSettings.taglineVi}" — kết hợp trải nghiệm mua sắm, tiện ích chăm sóc cá nhân, kiến thức được kiểm duyệt và hệ sinh thái tăng trưởng đối tác.`,
        'Dự án được vận hành trên nền tảng Powered by NEXO ONE, kết nối sẵn kiến trúc NEXO ERP (nghiệp vụ trung tâm), VinaOffice AI (văn phòng số tích hợp trong NEXO) và Socivi (truyền thông đa kênh).',
      ],
    },
    stores: {
      title: 'Hệ thống cửa hàng & điểm phân phối',
      paragraphs: [
        'Danh sách cửa hàng và nhà thuốc đối tác chính thức sẽ được đồng bộ từ NEXO ERP khi triển khai Production.',
      ],
    },
    faq: {
      title: 'Câu hỏi thường gặp',
      paragraphs: [
        'Tôi có bắt buộc khai báo tình trạng thai kỳ khi mua hàng không? — Không. Mama Care 360 tôn trọng quyền riêng tư và cho phép đặt hàng tự do dưới dạng khách.',
        'Đơn hàng trong môi trường Demo có thu tiền thật không? — Không. Toàn bộ giá, tồn kho và đơn hàng hiện ở chế độ minh họa.',
      ],
    },
    privacy: {
      title: 'Chính sách bảo mật dữ liệu cá nhân',
      paragraphs: [
        'Dữ liệu nhật ký sức khỏe, tuần thai và lịch hẹn cá nhân được tách biệt khỏi hệ thống CRM Marketing và không được chia sẻ với nền tảng quảng cáo khi chưa có sự đồng ý rõ ràng.',
        'Trong môi trường Demo V1.0, các ghi chép Mama Journey không được lưu vào localStorage để đảm bảo an toàn trên thiết bị dùng chung.',
      ],
    },
    terms: {
      title: 'Điều khoản sử dụng',
      paragraphs: [
        'Bằng việc sử dụng Mama Care 360, người dùng hiểu rằng môi trường Demo V1.0 chỉ phục vụ trải nghiệm và kiểm thử quy trình.',
      ],
    },
    'shipping-policy': {
      title: 'Chính sách giao hàng',
      paragraphs: [
        'Kịch bản Demo áp dụng miễn phí giao tiêu chuẩn cho đơn từ 500.000đ. Thời gian và phí giao hàng thực tế sẽ được cập nhật khi kết nối hãng vận chuyển.',
      ],
    },
    'return-policy': {
      title: 'Chính sách đổi trả & hoàn tiền',
      paragraphs: [
        'Hỗ trợ gửi yêu cầu đổi/trả trong 7 ngày đối với sản phẩm nguyên tem niêm phong, lỗi nhà sản xuất hoặc giao sai quy cách. Điểm thưởng và hoa hồng đối tác sẽ được xử lý đối ứng tương ứng.',
      ],
    },
    'payment-policy': {
      title: 'Chính sách thanh toán',
      paragraphs: [
        'Hỗ trợ COD, Chuyển khoản ngân hàng và adapter VietQR. Nền tảng không bao giờ đánh dấu thanh toán trực tuyến thành công khi chưa nhận xác nhận từ cổng thanh toán.',
      ],
    },
    'community-guidelines': {
      title: 'Quy tắc cộng đồng',
      paragraphs: [
        'Nghiêm cấm quảng cáo trái phép, chia sẻ thông tin cá nhân người khác, quấy rối hoặc đưa ra lời khuyên y khoa thay thế bác sĩ.',
      ],
    },
    'medical-disclaimer': {
      title: 'Miễn trừ trách nhiệm y khoa',
      paragraphs: [
        'Các bài viết, tiện ích tính toán và trợ lý AI trên Mama Care 360 chỉ nhằm mục đích tham khảo và tổ chức thói quen sinh hoạt, KHÔNG phải chẩn đoán y khoa, kê đơn hay thay thế tư vấn bác sĩ.',
        'Trong trường hợp khẩn cấp, vui lòng liên hệ cơ sở y tế gần nhất hoặc gọi cấp cứu 115.',
      ],
    },
  };

  if (pageKey === 'contact') {
    const submitContact = async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      try {
        const data = await readApiResponse<{ message: string }>(res, 'Chưa gửi được tin nhắn');
        notify(data.message, 'success');
        setName(''); setEmail(''); setMessage('');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Chưa gửi được tin nhắn', 'error');
      }
    };
    return (
      <div className="max-w-[760px] mx-auto px-4 md:px-6 py-12 space-y-6">
        <h1 className="text-2xl md:text-3xl font-bold">Liên hệ {brandSettings.brandName}</h1>
        <p className="text-sm text-[#786F65]">Email: {brandSettings.supportEmail} · Hotline: {brandSettings.supportPhone}</p>
        <form onSubmit={submitContact} className="p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-4">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ và tên" className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email liên hệ" className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Nội dung cần hỗ trợ..." className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
          <button type="submit" className="px-5 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Gửi liên hệ</button>
        </form>
      </div>
    );
  }

  const info = contentMap[pageKey] || { title: 'Thông tin', paragraphs: ['Nội dung đang được cập nhật.'] };
  return (
    <div className="max-w-[820px] mx-auto px-4 md:px-6 py-12 space-y-5">
      <h1 className="text-2xl md:text-3xl font-bold">{info.title}</h1>
      <div className="space-y-4 text-base text-[#786F65] dark:text-[#C5CFC9] leading-relaxed">
        {info.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </div>
  );
};
