import React, { useEffect, useState } from 'react';
import { parseJsonSafe, readApiResponse } from '../lib/api';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Boxes,
  Building2,
  Download,
  FileText,
  Handshake,
  LayoutDashboard,
  Link2,
  Lock,
  MessageSquare,
  ScrollText,
  Settings,
  Shield,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateVi, formatShortVnd, formatVnd } from '../lib/format';
import type {
  AcademyArticle,
  AffiliateRecord,
  AuditLogEntry,
  B2BAccountRecord,
  BusinessPlanScenario,
  CommunityPost,
  IntegrationConnection,
  OrderRecord,
} from '../types/domain';

interface AdminOverviewData {
  businessPlan: BusinessPlanScenario;
  demoOrderCount: number;
  demoOrdersRevenueVnd: number;
  productCount: number;
  wmsBatches: Array<{
    sku: string;
    productName: string;
    warehouse: string;
    lotCode: string;
    mfgDate: string;
    expiryDate: string;
    qtyAvailable: number;
    status: string;
    sellable: boolean;
  }>;
  orders: OrderRecord[];
  affiliates: AffiliateRecord[];
  b2bAccounts: B2BAccountRecord[];
  articles: AcademyArticle[];
  communityPosts: CommunityPost[];
  integrations: IntegrationConnection[];
  auditLogs: AuditLogEntry[];
  newsletterCount: number;
  dataNotice: string;
}

const SIDEBAR_ITEMS = [
  { route: '/admin', label: 'Executive Overview', icon: LayoutDashboard },
  { route: '/admin/analytics', label: 'Business Plan & KPI', icon: BarChart3 },
  { route: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { route: '/admin/products', label: 'Products', icon: Boxes },
  { route: '/admin/inventory', label: 'Inventory & FEFO', icon: AlertTriangle },
  { route: '/admin/partners', label: 'B2B Partners', icon: Building2 },
  { route: '/admin/affiliates', label: 'Affiliates', icon: Handshake },
  { route: '/admin/content', label: 'Content & Academy', icon: FileText },
  { route: '/admin/community', label: 'Community', icon: MessageSquare },
  { route: '/admin/integrations', label: 'Integrations', icon: Link2 },
  { route: '/admin/settings', label: 'Settings & Flags', icon: Settings },
  { route: '/admin/users', label: 'Users & Roles', icon: Users },
  { route: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
];

const COMPLIANCE_CHECKLIST = [
  'Thương mại điện tử: Thông báo website / ứng dụng theo quy định trước Production',
  'Bảo vệ dữ liệu cá nhân: Ghi nhận consent rõ ràng cho marketing & Mama Journey',
  'Quảng cáo thực phẩm / dinh dưỡng mẹ & bé: Không tuyên bố phòng/chữa bệnh',
  'Công bố sản phẩm: Đính kèm tài liệu chính thức trên từng SKU trước khi mở bán',
  'Hóa đơn, thuế & đổi trả: Chốt quy trình xuất HĐĐT và hoàn tiền / đảo điểm',
  'Affiliate: Không trả thưởng đa cấp; chống tự giới thiệu & gian lận attribution',
];

export const AdminPortal: React.FC<{ subRoute: string }> = ({ subRoute }) => {
  const {
    user,
    token,
    setSession,
    adminClaimed,
    setAdminClaimed,
    navigate,
    brandSettings,
    setBrandSettings,
    featureFlags,
    setFeatureFlags,
    products,
    notify,
  } = useApp();

  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);

  const isAdmin =
    user?.roles.some((r) =>
      ['platform_super_admin', 'company_admin', 'company_manager', 'marketing_staff', 'content_reviewer', 'warehouse_staff', 'finance_staff'].includes(r)
    ) ?? false;

  const fetchOverview = async (activeToken: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const json = await readApiResponse<any>(res, 'Không có quyền truy cập Admin');
      setData(json);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Lỗi tải Admin', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && token) {
      fetchOverview(token);
    }
  }, [isAdmin, token]);

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/admin-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const json = await readApiResponse<any>(res, 'Xác thực thất bại');
      setAdminClaimed(true);
      setSession(json.token, json.user);
      setPasscode('');
      notify('Đã mở phiên quản trị viên', 'success');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Lỗi xác thực');
    }
  };

  if (!isAdmin || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#FFFCF7] dark:bg-[#161E1A]">
        <div className="w-full max-w-md p-7 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] space-y-5">
          <div className="flex items-center gap-2 text-xs text-[#426D58] dark:text-[#98BBA9] font-medium">
            <Lock className="w-4 h-4" />
            <span>Mama Care 360 · Admin Security Gate</span>
          </div>
          <h1 className="text-xl font-bold">
            {adminClaimed ? 'Đăng nhập Admin Portal' : 'Thiết lập mật khẩu Admin lần đầu'}
          </h1>
          <p className="text-xs text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
            {adminClaimed
              ? 'Nhập mật khẩu quản trị viên đã thiết lập (hoặc ADMIN_PASSCODE trong biến môi trường máy chủ).'
              : 'Trong chế độ Preview khi chưa cấu hình ADMIN_PASSCODE, hãy tự đặt mật khẩu quản trị (tối thiểu 6 ký tự) để bảo vệ phiên hiện tại.'}
          </p>
          {authError && <p className="text-xs text-red-600 p-2.5 rounded-md bg-red-50 dark:bg-red-950/40">{authError}</p>}
          <form onSubmit={handleAdminClaim} className="space-y-4">
            <input
              type="password"
              required
              minLength={6}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Mật khẩu quản trị (≥ 6 ký tự)"
              className="w-full px-3.5 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium hover:bg-[#355947]">
              {adminClaimed ? 'Mở Admin Portal' : 'Thiết lập & Truy cập'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs text-[#786F65] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại storefront
          </button>
        </div>
      </div>
    );
  }

  const updateOrderStatus = async (id: string, orderStatus: string) => {
    const res = await fetch(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      notify('Đã cập nhật trạng thái đơn', 'success');
      fetchOverview(token);
    }
  };

  const toggleFlag = async (key: string) => {
    const next = { ...featureFlags, [key]: !(featureFlags as unknown as Record<string, boolean>)[key] };
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ featureFlags: next }),
    });
    if (res.ok) {
      const json = await parseJsonSafe<any>(res);
      if (json?.featureFlags) setFeatureFlags(json.featureFlags);
      notify(`Đã cập nhật feature flag: ${key}`, 'success');
    }
  };

  const saveBrandSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ brandSettings }),
    });
    if (res.ok) notify('Đã lưu cấu hình thương hiệu', 'success');
  };

  const downloadExport = async (id: string) => {
    const res = await fetch(`/api/admin/integrations/${id}/export`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const json = await parseJsonSafe<any>(res);
    if (!json) return;
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mamacare360-${id}-export-package.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất gói dữ liệu Export Package JSON', 'success');
  };

  const reviewArticle = async (id: string, reviewStatus: string) => {
    const res = await fetch(`/api/admin/articles/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reviewStatus }),
    });
    if (res.ok) {
      notify(`Đã chuyển bài viết sang ${reviewStatus}`, 'success');
      fetchOverview(token);
    }
  };

  const reviewAffiliate = async (id: string, status: 'approved' | 'rejected') => {
    const res = await fetch(`/api/admin/affiliates/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Đã cập nhật CTV: ${status}`, 'success');
      fetchOverview(token);
    }
  };

  const reviewB2B = async (id: string, status: 'approved' | 'suspended') => {
    const res = await fetch(`/api/admin/b2b/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status, creditLimitVnd: status === 'approved' ? 50_000_000 : 0 }),
    });
    if (res.ok) {
      notify(`Đã cập nhật đối tác B2B: ${status}`, 'success');
      fetchOverview(token);
    }
  };

  const activeSection = subRoute || '/admin';
  const plan = data?.businessPlan;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FFFCF7] dark:bg-[#161E1A]">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/55 dark:bg-[#1B241F] p-4 flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#E3DBD0] dark:border-[#2C3932]">
          <div>
            <p className="text-sm font-bold">{brandSettings.brandName}</p>
            <p className="text-[11px] text-[#786F65]">Admin Portal · Demo Mode</p>
          </div>
          <button type="button" onClick={() => navigate('/')} className="text-xs text-[#426D58] dark:text-[#98BBA9] hover:underline">
            Storefront
          </button>
        </div>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#426D58] text-[#FFFCF7]'
                    : 'text-[#26382E] dark:text-[#E5E0D8] hover:bg-[#F1E8DF] dark:hover:bg-[#232D27]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="hidden lg:block mt-auto pt-4 border-t border-[#E3DBD0] dark:border-[#2C3932] text-[11px] text-[#786F65] dark:text-[#A9A39A]">
          Powered by <span className="font-semibold text-[#426D58] dark:text-[#98BBA9]">NEXO ONE</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E3DBD0] dark:border-[#2C3932]">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">
              {SIDEBAR_ITEMS.find((i) => i.route === activeSection)?.label || 'Admin Portal'}
            </h1>
            <p className="text-xs text-[#786F65]">
              Tenant: <span className="font-mono">{brandSettings.tenantId}</span> · Người dùng: {user?.displayName}
            </p>
          </div>
          <span className="text-xs text-[#C59C83] font-medium">Môi trường Demo — chưa nối NEXO ERP thật</span>
        </div>

        {loading && !data ? (
          <p className="text-sm text-[#786F65]">Đang tải dữ liệu quản trị...</p>
        ) : activeSection === '/admin' || activeSection === '/admin/analytics' ? (
          <div className="space-y-6">
            <div className="p-4 rounded-lg border border-[#C59C83]/60 bg-[#F1E8DF]/60 dark:bg-[#25221E] text-xs leading-relaxed">
              <strong>Phân biệt dữ liệu:</strong> Các chỉ tiêu 6 tháng bên dưới là <strong>GIẢ ĐỊNH KẾ HOẠCH (PLAN_ASSUMPTION)</strong> để lập ngân sách, KHÔNG phải doanh thu hoặc lợi nhuận thực tế. Đơn hàng thực tế chỉ hiển thị từ dữ liệu Demo phát sinh trong phiên.
            </div>

            {plan && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 tabular-nums">
                  {[
                    ['Mục tiêu Doanh thu 6T', formatShortVnd(plan.targetRevenueVnd), 'PLAN_ASSUMPTION'],
                    ['Ngân sách MKT đề xuất', formatShortVnd(plan.proposedMarketingBudgetVnd), 'PLAN_ASSUMPTION'],
                    ['Đóng góp trước MKT', formatShortVnd(plan.expectedContributionBeforeMktVnd), 'PLAN_ASSUMPTION'],
                    ['Đóng góp sau MKT', formatShortVnd(plan.expectedContributionAfterMktVnd), 'PLAN_ASSUMPTION'],
                    ['Marketing ROI dự kiến', `${plan.expectedMarketingRoiPct}%`, 'PLAN_ASSUMPTION'],
                  ].map(([label, val, tag]) => (
                    <div key={label} className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
                      <p className="text-[11px] text-[#786F65]">{label}</p>
                      <p className="text-xl font-bold mt-1">{val}</p>
                      <p className="text-[10px] font-mono text-[#C59C83] mt-1">{tag}</p>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
                  <h2 className="text-sm font-semibold mb-4">Biểu đồ kế hoạch doanh thu & ngân sách marketing 6 tháng (VND — Giả định)</h2>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={plan.monthlyTargets}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E3DBD0" />
                        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                        <YAxis tickFormatter={(v) => `${Math.round(v / 1_000_000)}tr`} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(val) => formatVnd(Number(val))} />
                        <Bar dataKey="targetRevenueVnd" name="Mục tiêu doanh thu" fill="#426D58" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="marketingBudgetVnd" name="Ngân sách MKT" fill="#C59C83" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg">
                  <table className="w-full text-sm text-left tabular-nums">
                    <thead className="bg-[#F1E8DF] dark:bg-[#232D27] text-xs">
                      <tr>
                        <th className="px-4 py-3">Tháng</th>
                        <th className="px-4 py-3 text-right">Mục tiêu DT</th>
                        <th className="px-4 py-3 text-right">Ngân sách MKT</th>
                        <th className="px-4 py-3 text-right">Thực tế (ERP)</th>
                        <th className="px-4 py-3">Nguồn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3DBD0] dark:divide-[#2C3932]">
                      {plan.monthlyTargets.map((m) => (
                        <tr key={m.month}>
                          <td className="px-4 py-2.5 font-medium">{m.label}</td>
                          <td className="px-4 py-2.5 text-right">{formatVnd(m.targetRevenueVnd)}</td>
                          <td className="px-4 py-2.5 text-right">{formatVnd(m.marketingBudgetVnd)}</td>
                          <td className="px-4 py-2.5 text-right text-[#786F65]">Chưa kết nối</td>
                          <td className="px-4 py-2.5 text-xs font-mono text-[#786F65]">{m.dataTag}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
              <div className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
                <p className="text-xs text-[#786F65]">Đơn Demo trong phiên</p>
                <p className="text-2xl font-bold mt-1">{data?.demoOrderCount ?? 0}</p>
              </div>
              <div className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
                <p className="text-xs text-[#786F65]">Giá trị đơn Demo</p>
                <p className="text-2xl font-bold mt-1">{formatVnd(data?.demoOrdersRevenueVnd ?? 0)}</p>
              </div>
              <div className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
                <p className="text-xs text-[#786F65]">Đăng ký bản tin (Demo)</p>
                <p className="text-2xl font-bold mt-1">{data?.newsletterCount ?? 0}</p>
              </div>
            </div>
          </div>
        ) : activeSection === '/admin/orders' ? (
          <div className="overflow-x-auto border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F1E8DF] dark:bg-[#232D27] text-xs">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3 text-right">Tổng tiền</th>
                  <th className="px-4 py-3">Thanh toán</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DBD0] dark:divide-[#2C3932]">
                {(data?.orders || []).map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono text-xs">{o.orderNumber}</td>
                    <td className="px-4 py-3">{o.customerName}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatVnd(o.totalVnd)}</td>
                    <td className="px-4 py-3 text-xs">{o.paymentMethod} · {o.paymentStatus}</td>
                    <td className="px-4 py-3">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                        className="px-2 py-1 rounded border border-[#E3DBD0] dark:border-[#34423A] bg-transparent text-xs"
                      >
                        {['pending', 'confirmed', 'preparing', 'shipping', 'delivered', 'cancelled', 'returned'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {!data?.orders.length && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-[#786F65]">Chưa có đơn hàng Demo nào được tạo.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : activeSection === '/admin/inventory' || activeSection === '/admin/products' ? (
          <div className="overflow-x-auto border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg">
            <table className="w-full text-sm text-left tabular-nums">
              <thead className="bg-[#F1E8DF] dark:bg-[#232D27] text-xs">
                <tr>
                  <th className="px-4 py-3">SKU / Lô</th>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">NSX / HSD</th>
                  <th className="px-4 py-3 text-right">Tồn</th>
                  <th className="px-4 py-3">FEFO / Trạng thái bán</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DBD0] dark:divide-[#2C3932]">
                {(data?.wmsBatches || []).map((b) => (
                  <tr key={b.lotCode}>
                    <td className="px-4 py-3 font-mono text-xs">{b.sku} · {b.lotCode}</td>
                    <td className="px-4 py-3">{b.productName}</td>
                    <td className="px-4 py-3 text-xs">{b.mfgDate} → {b.expiryDate}</td>
                    <td className="px-4 py-3 text-right">{b.qtyAvailable}</td>
                    <td className={`px-4 py-3 text-xs font-medium ${b.sellable ? 'text-[#426D58] dark:text-[#98BBA9]' : 'text-red-600'}`}>
                      {b.sellable ? (b.status === 'near_expiry' ? 'Cận hạn — cảnh báo FEFO' : 'Được phép bán') : 'CHẶN BÁN (Hết hạn)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="p-3 text-xs text-[#786F65]">Tổng sản phẩm catalog Demo: {products.length}.</p>
          </div>
        ) : activeSection === '/admin/partners' ? (
          <div className="space-y-3">
            {(data?.b2bAccounts || []).map((acc) => (
              <div key={acc.id} className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">{acc.businessName} · {acc.accountType}</p>
                  <p className="text-xs text-[#786F65]">MST: {acc.taxCode} · Trạng thái: {acc.status} · Hạn mức: {formatVnd(acc.creditLimitVnd)}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => reviewB2B(acc.id, 'approved')} className="px-3 py-1.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs">Duyệt</button>
                  <button type="button" onClick={() => reviewB2B(acc.id, 'suspended')} className="px-3 py-1.5 rounded-md border border-red-300 text-red-600 text-xs">Tạm khóa</button>
                </div>
              </div>
            ))}
          </div>
        ) : activeSection === '/admin/affiliates' ? (
          <div className="space-y-3">
            {(data?.affiliates || []).map((a) => (
              <div key={a.id} className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">{a.name} ({a.code})</p>
                  <p className="text-xs text-[#786F65]">{a.email} · {a.channel} · Trạng thái: {a.status}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => reviewAffiliate(a.id, 'approved')} className="px-3 py-1.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs">Duyệt</button>
                  <button type="button" onClick={() => reviewAffiliate(a.id, 'rejected')} className="px-3 py-1.5 rounded-md border border-red-300 text-red-600 text-xs">Từ chối</button>
                </div>
              </div>
            ))}
          </div>
        ) : activeSection === '/admin/content' ? (
          <div className="space-y-4">
            <div className="space-y-3">
              {(data?.articles || []).map((art) => (
                <div key={art.id} className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm">{art.title}</p>
                    <p className="text-xs text-[#786F65]">{art.categoryName} · {art.reviewStatus} · Cập nhật {art.updatedAt}</p>
                  </div>
                  <select
                    value={art.reviewStatus}
                    onChange={(e) => reviewArticle(art.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded border border-[#E3DBD0] dark:border-[#34423A] bg-transparent text-xs"
                  >
                    {['Draft', 'Editorial Review', 'Medical/Compliance Review', 'Approved', 'Scheduled', 'Published', 'Archived'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-2">
              <h2 className="text-sm font-semibold flex items-center gap-2"><Shield className="w-4 h-4 text-[#426D58]" /> Regulatory Compliance Checklist (Việt Nam)</h2>
              <ul className="space-y-1.5 text-xs text-[#786F65] list-disc pl-5">
                {COMPLIANCE_CHECKLIST.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </div>
        ) : activeSection === '/admin/integrations' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data?.integrations || []).map((conn) => (
              <div key={conn.id} className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">{conn.name}</h2>
                    <p className="text-xs text-[#786F65]">{conn.category}</p>
                  </div>
                  <span className="text-xs font-mono text-[#C59C83]">{conn.status}</span>
                </div>
                <p className="text-xs text-[#786F65] leading-relaxed">{conn.description}</p>
                <p className="text-[11px] text-[#786F65]">URL: {conn.url}</p>
                <div className="pt-2 border-t border-[#E3DBD0] dark:border-[#2C3932] flex justify-between items-center">
                  <span className="text-[11px] text-[#786F65]">{conn.capabilities.slice(0, 3).join(' · ')}</span>
                  <button
                    type="button"
                    onClick={() => downloadExport(conn.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" /> Export JSON
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : activeSection === '/admin/settings' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={saveBrandSettings} className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-3">
              <h2 className="text-sm font-semibold">White-Label Brand Settings</h2>
              <input value={brandSettings.brandName} onChange={(e) => setBrandSettings({ ...brandSettings, brandName: e.target.value })} placeholder="Brand name" className="w-full px-3 py-2 rounded border border-[#E3DBD0] dark:border-[#34423A] bg-transparent text-sm" />
              <input value={brandSettings.companyName} onChange={(e) => setBrandSettings({ ...brandSettings, companyName: e.target.value })} placeholder="Company name" className="w-full px-3 py-2 rounded border border-[#E3DBD0] dark:border-[#34423A] bg-transparent text-sm" />
              <input value={brandSettings.taglineVi} onChange={(e) => setBrandSettings({ ...brandSettings, taglineVi: e.target.value })} placeholder="Vietnamese tagline" className="w-full px-3 py-2 rounded border border-[#E3DBD0] dark:border-[#34423A] bg-transparent text-sm" />
              <input value={brandSettings.domain} onChange={(e) => setBrandSettings({ ...brandSettings, domain: e.target.value })} placeholder="Domain" className="w-full px-3 py-2 rounded border border-[#E3DBD0] dark:border-[#34423A] bg-transparent text-sm" />
              <button type="submit" className="px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs font-medium">Lưu cấu hình</button>
            </form>

            <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-2.5">
              <h2 className="text-sm font-semibold">Feature Flags</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(featureFlags).map(([k, v]) => (
                  <label key={k} className="flex items-center justify-between gap-2 p-2.5 rounded border border-[#E3DBD0] dark:border-[#2C3932] text-xs cursor-pointer">
                    <span className="truncate">{k}</span>
                    <input type="checkbox" checked={v} onChange={() => toggleFlag(k)} className="accent-[#426D58]" />
                  </label>
                ))}
              </div>
            </div>
          </div>
        ) : activeSection === '/admin/audit' ? (
          <div className="overflow-x-auto border border-[#E3DBD0] dark:border-[#2C3932] rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F1E8DF] dark:bg-[#232D27]">
                <tr>
                  <th className="px-4 py-2.5">Thời gian</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Resource</th>
                  <th className="px-4 py-2.5">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DBD0] dark:divide-[#2C3932]">
                {(data?.auditLogs || []).map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-2 font-mono">{formatDateVi(log.at)}</td>
                    <td className="px-4 py-2">{log.actor}</td>
                    <td className="px-4 py-2 font-mono">{log.action}</td>
                    <td className="px-4 py-2">{log.resource}</td>
                    <td className="px-4 py-2 text-[#786F65]">{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-2 text-sm text-[#786F65]">
            <p className="font-semibold text-[#26382E] dark:text-[#F1ECE4]">Module {activeSection} — Pending Configuration / Demo</p>
            <p>Phân quyền 19 vai trò và đồng bộ chi tiết NEXO ERP / VinaOffice / Socivi đã được thiết kế schema trong db/schema.sql và adapter server-side.</p>
          </div>
        )}
      </main>
    </div>
  );
};
