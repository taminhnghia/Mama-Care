import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Droplets, Plus, Shield, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateDueDateFromLmp, formatDateVi, formatVnd } from '../lib/format';

export const JourneyPage: React.FC<{ stage?: 'pre-pregnancy' | 'pregnancy' | 'postpartum' | 'my-plan'; week?: number }> = ({
  stage,
  week,
}) => {
  const { journey, setJourney, articles, navigate, notify } = useApp();
  const calc = journey.lmpDate ? calculateDueDateFromLmp(journey.lmpDate, journey.cycleLength) : null;

  const filteredArticles = articles.filter((a) => {
    if (!stage || stage === 'my-plan') return true;
    return a.stage === stage;
  });

  const stageTitle =
    week !== undefined
      ? `Tuần thai thứ ${week} (Tham khảo)`
      : stage === 'pre-pregnancy'
        ? 'Chuẩn bị mang thai'
        : stage === 'pregnancy'
          ? 'Trong thai kỳ'
          : stage === 'postpartum'
            ? 'Sau sinh & gia đình'
            : stage === 'my-plan'
              ? 'Kế hoạch cá nhân của tôi'
              : 'Hành trình làm mẹ (Mama Journey)';

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        <div>
          <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">
            Mama Journey · Tự nguyện & Bảo vệ quyền riêng tư
          </p>
          <h1 className="text-2xl md:text-3xl font-bold">{stageTitle}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['', '/journey', 'Tổng quan'],
            ['pre-pregnancy', '/journey/pre-pregnancy', 'Chuẩn bị'],
            ['pregnancy', '/journey/pregnancy', 'Thai kỳ'],
            ['postpartum', '/journey/postpartum', 'Sau sinh'],
            ['my-plan', '/journey/my-plan', 'Kế hoạch của tôi'],
          ].map(([key, href, label]) => (
            <button
              key={href}
              type="button"
              onClick={() => navigate(href)}
              className={`px-3 py-1.5 rounded-md border text-xs font-medium ${
                (stage || '') === key && week === undefined
                  ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]'
                  : 'border-[#E3DBD0] dark:border-[#2C3932]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/55 dark:bg-[#1E2622] flex gap-3 text-xs text-[#26382E] dark:text-[#E5E0D8]">
        <Shield className="w-4 h-4 text-[#426D58] dark:text-[#98BBA9] shrink-0 mt-0.5" />
        <p>
          <strong>Privacy by Design:</strong> Thông tin giai đoạn, nhật ký và ngày dự sinh ở môi trường Demo chỉ giữ trong bộ nhớ tạm của phiên hiện tại — KHÔNG ghi vào localStorage và KHÔNG chia sẻ cho CRM quảng cáo.
        </p>
      </div>

      {/* Voluntary stage selector & personal dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] space-y-4">
          <h2 className="text-base font-semibold">Tùy chọn giai đoạn cá nhân</h2>
          <div className="space-y-2">
            {[
              ['pre-pregnancy', 'Chuẩn bị mang thai'],
              ['pregnancy', 'Đang mang thai'],
              ['postpartum', 'Sau sinh'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setJourney((j) => ({ ...j, stage: val as typeof j.stage }));
                  notify(`Đã cập nhật giai đoạn trong phiên: ${label}`, 'success');
                }}
                className={`w-full px-4 py-2.5 rounded-md border text-left text-sm flex items-center justify-between ${
                  journey.stage === val
                    ? 'border-[#426D58] bg-[#E9EFEA] dark:bg-[#1E2E26]'
                    : 'border-[#E3DBD0] dark:border-[#2C3932]'
                }`}
              >
                <span>{label}</span>
                {journey.stage === val && <Check className="w-4 h-4 text-[#426D58]" />}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E3DBD0] dark:border-[#2C3932]">
            <label className="inline-flex items-start gap-2 text-xs text-[#786F65] dark:text-[#B9B2A8]">
              <input
                type="checkbox"
                checked={journey.familySharingConsent}
                onChange={(e) => setJourney((j) => ({ ...j, familySharingConsent: e.target.checked }))}
                className="accent-[#426D58] mt-0.5"
              />
              Cho phép chia sẻ danh sách nhắc việc với thành viên gia đình (chỉ bật khi bạn tự nguyện đồng ý).
            </label>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
            <p className="text-xs text-[#786F65]">Nước uống hôm nay (phiên)</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{journey.waterGlasses} / {journey.waterGoal} ly</p>
            <button
              type="button"
              onClick={() => navigate('/tools/water-tracker')}
              className="mt-3 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] hover:underline"
            >
              Mở theo dõi nước →
            </button>
          </div>
          <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
            <p className="text-xs text-[#786F65]">Ước tính tuần thai tham khảo</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {calc ? `Tuần ${calc.weeks} + ${calc.daysRemainder} ngày` : 'Chưa nhập ngày'}
            </p>
            <button
              type="button"
              onClick={() => navigate('/tools/due-date')}
              className="mt-3 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] hover:underline"
            >
              Mở công cụ tính →
            </button>
          </div>
          <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
            <p className="text-xs text-[#786F65]">Ghi chép nhật ký (phiên)</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{journey.journals.length} mục</p>
            <button
              type="button"
              onClick={() => navigate('/tools/mom-journal')}
              className="mt-3 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] hover:underline"
            >
              Viết nhật ký →
            </button>
          </div>
          <div className="p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932]">
            <p className="text-xs text-[#786F65]">Nhắc lịch khám</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{journey.reminders.length} lịch hẹn</p>
            <button
              type="button"
              onClick={() => navigate('/tools/appointment-reminder')}
              className="mt-3 text-xs font-medium text-[#426D58] dark:text-[#98BBA9] hover:underline"
            >
              Quản lý lịch hẹn →
            </button>
          </div>
        </div>
      </div>

      {/* Week switcher */}
      <section className="pt-6 border-t border-[#E3DBD0] dark:border-[#2C3932]">
        <h2 className="text-base font-semibold mb-3">Xem nhanh theo tuần thai tham khảo</h2>
        <div className="flex flex-wrap gap-1.5">
          {[4, 8, 12, 16, 20, 24, 28, 32, 36, 40].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => navigate(`/journey/week/${w}`)}
              className={`px-3 py-1.5 rounded-md border text-xs tabular-nums ${
                week === w
                  ? 'bg-[#426D58] text-[#FFFCF7] border-[#426D58]'
                  : 'border-[#E3DBD0] dark:border-[#2C3932] hover:bg-[#F1E8DF]/60'
              }`}
            >
              Tuần {w}
            </button>
          ))}
        </div>
        {week !== undefined && (
          <div className="mt-4 p-5 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420]">
            <p className="text-sm font-semibold">Gợi ý thông tin tuần {week} (Tam cá nguyệt {week < 14 ? 1 : week < 28 ? 2 : 3})</p>
            <p className="mt-2 text-sm text-[#786F65] dark:text-[#B9B2A8]">
              Đây là nội dung cấu trúc mẫu cho hành trình theo tuần. Mẹ vui lòng trao đổi với bác sĩ sản khoa về các mốc khám định kỳ và lưu ý riêng theo thể trạng.
            </p>
          </div>
        )}
      </section>

      <section className="pt-6 border-t border-[#E3DBD0] dark:border-[#2C3932]">
        <h2 className="text-lg font-semibold mb-4">Bài viết phù hợp giai đoạn</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => navigate(`/academy/article/${art.slug}`)}
              className="p-4 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] text-left hover:border-[#426D58]"
            >
              <p className="text-xs text-[#786F65]">{art.categoryName} · {art.readTimeMin} phút đọc</p>
              <p className="mt-1 text-sm font-semibold">{art.title}</p>
              <p className="mt-1 text-xs text-[#786F65] line-clamp-2">{art.excerpt}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

// All 15 Smart Mama Tools
type ToolKey =
  | 'pregnancy-calculator'
  | 'due-date'
  | 'calendar'
  | 'mom-journal'
  | 'nutrition-diary'
  | 'water-tracker'
  | 'sleep'
  | 'hospital-bag'
  | 'mom-essentials'
  | 'baby-essentials'
  | 'appointment-reminder'
  | 'doctor-questions'
  | 'budget'
  | 'shopping-list'
  | 'cost';

const TOOLS_LIST: Array<{ key: ToolKey; num: string; label: string; route?: string }> = [
  { key: 'pregnancy-calculator', num: '01', label: 'Tính tuần thai', route: '/tools/pregnancy-calculator' },
  { key: 'due-date', num: '02', label: 'Ước tính ngày dự sinh', route: '/tools/due-date' },
  { key: 'calendar', num: '03', label: 'Lịch thai kỳ tham khảo' },
  { key: 'mom-journal', num: '04', label: 'Nhật ký của mẹ', route: '/tools/mom-journal' },
  { key: 'nutrition-diary', num: '05', label: 'Nhật ký ăn uống', route: '/tools/nutrition-diary' },
  { key: 'water-tracker', num: '06', label: 'Theo dõi lượng nước', route: '/tools/water-tracker' },
  { key: 'sleep', num: '07', label: 'Nhật ký giấc ngủ' },
  { key: 'hospital-bag', num: '08', label: 'Checklist đi sinh', route: '/tools/hospital-bag' },
  { key: 'mom-essentials', num: '09', label: 'Đồ dùng cho mẹ' },
  { key: 'baby-essentials', num: '10', label: 'Đồ dùng cho bé' },
  { key: 'appointment-reminder', num: '11', label: 'Nhắc lịch khám', route: '/tools/appointment-reminder' },
  { key: 'doctor-questions', num: '12', label: 'Câu hỏi cho bác sĩ' },
  { key: 'budget', num: '13', label: 'Ngân sách chuẩn bị sinh' },
  { key: 'shopping-list', num: '14', label: 'Danh sách mua sắm' },
  { key: 'cost', num: '15', label: 'Chi phí dùng sản phẩm' },
];

export const MamaToolsPage: React.FC<{ initialTool?: ToolKey }> = ({ initialTool }) => {
  const { journey, setJourney, products, navigate } = useApp();
  const [activeTool, setActiveTool] = useState<ToolKey>(initialTool || 'pregnancy-calculator');
  const [journalInput, setJournalInput] = useState('');
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [shoppingItem, setShoppingItem] = useState('');
  const [shoppingList, setShoppingList] = useState<Array<{ id: string; text: string; done: boolean }>>([]);
  const [budgetRows, setBudgetRows] = useState([
    { label: 'Chi phí sinh & bệnh viện (dự kiến)', amount: 15000000 },
    { label: 'Đồ sơ sinh cho bé', amount: 6000000 },
    { label: 'Chăm sóc mẹ sau sinh', amount: 4500000 },
  ]);
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || 'prod-1');
  const [daysOfUse, setDaysOfUse] = useState(30);

  const calc = useMemo(
    () => (journey.lmpDate ? calculateDueDateFromLmp(journey.lmpDate, journey.cycleLength) : null),
    [journey.lmpDate, journey.cycleLength]
  );

  const addJournal = (type: 'mom' | 'nutrition' | 'doctor') => {
    if (!journalInput.trim()) return;
    setJourney((j) => ({
      ...j,
      journals: [{ id: `j-${Date.now()}`, date: new Date().toISOString().slice(0, 10), note: journalInput.trim(), type }, ...j.journals],
    }));
    setJournalInput('');
  };

  const addReminder = () => {
    if (!reminderTitle.trim() || !reminderDate) return;
    setJourney((j) => ({
      ...j,
      reminders: [{ id: `r-${Date.now()}`, title: reminderTitle.trim(), date: reminderDate, done: false }, ...j.reminders],
    }));
    setReminderTitle('');
    setReminderDate('');
  };

  const toggleCheck = (key: string) =>
    setJourney((j) => ({ ...j, checklist: { ...j.checklist, [key]: !j.checklist[key] } }));

  const costProd = products.find((p) => p.id === selectedProdId) || products[0];
  const costPrice = costProd ? (costProd.variants[0].promoPriceVnd ?? costProd.variants[0].priceVnd) : 0;

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
      <div className="pb-6 border-b border-[#E3DBD0] dark:border-[#2C3932]">
        <p className="text-xs text-[#426D58] dark:text-[#98BBA9] font-medium mb-1">15 Tiện ích thông minh</p>
        <h1 className="text-2xl md:text-3xl font-bold">Mama Smart Tools</h1>
        <p className="mt-2 text-xs text-[#786F65] dark:text-[#A9A39A] flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-[#C59C83]" />
          Các công cụ sức khỏe chỉ mang tính tham khảo cá nhân, không chẩn đoán y khoa và không lưu vào localStorage.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Tool Picker */}
        <div className="lg:col-span-4 space-y-1">
          {TOOLS_LIST.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setActiveTool(t.key);
                if (t.route) navigate(t.route);
              }}
              className={`w-full px-3.5 py-2.5 rounded-md text-left text-sm flex items-center gap-2.5 transition-colors ${
                activeTool === t.key
                  ? 'bg-[#426D58] text-[#FFFCF7] font-medium'
                  : 'hover:bg-[#F1E8DF] dark:hover:bg-[#232D27] text-[#26382E] dark:text-[#F1ECE4]'
              }`}
            >
              <span className="font-mono text-xs opacity-70">{t.num}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Active Tool Workspace */}
        <div className="lg:col-span-8 p-6 rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] bg-[#FFFCF7] dark:bg-[#1C2420] space-y-5">
          {(activeTool === 'pregnancy-calculator' || activeTool === 'due-date' || activeTool === 'calendar') && (
            <>
              <h2 className="text-xl font-semibold">
                {activeTool === 'calendar' ? 'Lịch thai kỳ tham khảo (3 tam cá nguyệt)' : 'Tính tuần thai & Ước tính ngày dự sinh (Quy tắc Naegele)'}
              </h2>
              <p className="text-xs text-[#786F65] dark:text-[#B9B2A8]">
                Phương pháp Naegele: Cộng 280 ngày từ ngày đầu kỳ kinh cuối (LMP), điều chỉnh theo độ dài chu kỳ. Kết quả chỉ mang tính tham khảo — siêu âm tam cá nguyệt 1 cùng bác sĩ mới là mốc xác định chuẩn.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Ngày đầu kỳ kinh cuối (LMP)</label>
                  <input
                    type="date"
                    value={journey.lmpDate}
                    onChange={(e) => setJourney((j) => ({ ...j, lmpDate: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Độ dài chu kỳ trung bình (ngày)</label>
                  <input
                    type="number"
                    min={21}
                    max={40}
                    value={journey.cycleLength}
                    onChange={(e) => setJourney((j) => ({ ...j, cycleLength: Number(e.target.value) || 28 }))}
                    className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm tabular-nums"
                  />
                </div>
              </div>
              {calc ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  <div className="p-4 rounded-md bg-[#E9EFEA] dark:bg-[#1E2E26]">
                    <p className="text-xs text-[#786F65] dark:text-[#A8BEB2]">Tuổi thai tham khảo</p>
                    <p className="text-xl font-bold mt-1 tabular-nums">Tuần {calc.weeks} + {calc.daysRemainder}n</p>
                  </div>
                  <div className="p-4 rounded-md bg-[#F1E8DF] dark:bg-[#232D27]">
                    <p className="text-xs text-[#786F65] dark:text-[#B9B2A8]">Ngày dự sinh ước tính</p>
                    <p className="text-xl font-bold mt-1 tabular-nums">{formatDateVi(calc.dueDateIso)}</p>
                  </div>
                  <div className="p-4 rounded-md bg-[#F1E8DF]/65 dark:bg-[#232D27]">
                    <p className="text-xs text-[#786F65] dark:text-[#B9B2A8]">Tam cá nguyệt</p>
                    <p className="text-xl font-bold mt-1 tabular-nums">Quý {calc.trimester}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#786F65]">Chọn ngày đầu kỳ kinh cuối để xem kết quả ước tính.</p>
              )}
              {activeTool === 'calendar' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E3DBD0] dark:border-[#2C3932] text-sm">
                  <div className="p-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932]">
                    <p className="font-semibold">Tam cá nguyệt 1 (Tuần 1–13)</p>
                    <p className="text-xs text-[#786F65] mt-1">Nghỉ ngơi, lập hồ sơ theo dõi thai kỳ cùng bác sĩ.</p>
                  </div>
                  <div className="p-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932]">
                    <p className="font-semibold">Tam cá nguyệt 2 (Tuần 14–27)</p>
                    <p className="text-xs text-[#786F65] mt-1">Lập kế hoạch ngân sách, theo dõi các mốc khám định kỳ.</p>
                  </div>
                  <div className="p-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932]">
                    <p className="font-semibold">Tam cá nguyệt 3 (Tuần 28–40)</p>
                    <p className="text-xs text-[#786F65] mt-1">Chuẩn bị giỏ đồ đi sinh và sắp xếp hỗ trợ sau sinh.</p>
                  </div>
                </div>
              )}
            </>
          )}

          {(activeTool === 'mom-journal' || activeTool === 'nutrition-diary' || activeTool === 'doctor-questions') && (
            <>
              <h2 className="text-xl font-semibold">
                {activeTool === 'nutrition-diary'
                  ? 'Nhật ký ăn uống hàng ngày'
                  : activeTool === 'doctor-questions'
                    ? 'Nhật ký câu hỏi dành cho bác sĩ'
                    : 'Nhật ký của mẹ'}
              </h2>
              <div className="flex gap-2">
                <input
                  value={journalInput}
                  onChange={(e) => setJournalInput(e.target.value)}
                  placeholder={activeTool === 'nutrition-diary' ? 'Ghi bữa ăn, cảm giác...' : activeTool === 'doctor-questions' ? 'Câu hỏi muốn hỏi trong lần khám tới...' : 'Viết ghi chép ngắn của mẹ...'}
                  className="flex-1 px-3.5 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    addJournal(activeTool === 'nutrition-diary' ? 'nutrition' : activeTool === 'doctor-questions' ? 'doctor' : 'mom')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
                >
                  <Plus className="w-4 h-4" /> Lưu
                </button>
              </div>
              <ul className="space-y-2 pt-2">
                {journey.journals
                  .filter((x) =>
                    activeTool === 'nutrition-diary'
                      ? x.type === 'nutrition'
                      : activeTool === 'doctor-questions'
                        ? x.type === 'doctor'
                        : x.type === 'mom'
                  )
                  .map((entry) => (
                    <li key={entry.id} className="p-3.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] flex justify-between gap-3 text-sm">
                      <div>
                        <p className="text-xs text-[#786F65]">{entry.date}</p>
                        <p className="mt-0.5">{entry.note}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setJourney((j) => ({ ...j, journals: j.journals.filter((k) => k.id !== entry.id) }))}
                        className="text-[#786F65] hover:text-red-600 p-1"
                        aria-label="Xóa ghi chép"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
              </ul>
            </>
          )}

          {activeTool === 'water-tracker' && (
            <>
              <h2 className="text-xl font-semibold">Theo dõi lượng nước (tạm trong phiên)</h2>
              <div className="flex items-center gap-4">
                <Droplets className="w-8 h-8 text-[#426D58]" />
                <div className="text-3xl font-bold tabular-nums">{journey.waterGlasses} / {journey.waterGoal} ly</div>
              </div>
              <div className="w-full h-3 rounded-md bg-[#F1E8DF] dark:bg-[#232D27] overflow-hidden">
                <div
                  className="h-full bg-[#426D58] transition-all"
                  style={{ width: `${Math.min(100, (journey.waterGlasses / journey.waterGoal) * 100)}%` }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setJourney((j) => ({ ...j, waterGlasses: j.waterGlasses + 1 }))}
                  className="px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
                >
                  + 1 ly (~250ml)
                </button>
                <button
                  type="button"
                  onClick={() => setJourney((j) => ({ ...j, waterGlasses: Math.max(0, j.waterGlasses - 1) }))}
                  className="px-4 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] text-sm"
                >
                  - 1 ly
                </button>
              </div>
            </>
          )}

          {activeTool === 'sleep' && (
            <>
              <h2 className="text-xl font-semibold">Nhật ký giấc ngủ</h2>
              <p className="text-sm text-[#786F65]">Số giờ ngủ ước tính hôm qua: <strong className="tabular-nums text-[#26382E] dark:text-[#F1ECE4]">{journey.sleepHours} giờ</strong></p>
              <input
                type="range"
                min={2}
                max={12}
                step={0.5}
                value={journey.sleepHours}
                onChange={(e) => setJourney((j) => ({ ...j, sleepHours: Number(e.target.value) }))}
                className="w-full accent-[#426D58]"
              />
            </>
          )}

          {(activeTool === 'hospital-bag' || activeTool === 'mom-essentials' || activeTool === 'baby-essentials') && (
            <>
              <h2 className="text-xl font-semibold">
                {activeTool === 'mom-essentials'
                  ? 'Checklist đồ dùng cho mẹ'
                  : activeTool === 'baby-essentials'
                    ? 'Checklist đồ dùng cho bé'
                    : 'Checklist chuẩn bị đi sinh'}
              </h2>
              <div className="space-y-2">
                {(activeTool === 'mom-essentials'
                  ? [['mom-1', 'Áo cài nút rộng thoáng'], ['mom-2', 'Khăn mặt, bình nước giữ nhiệt'], ['mom-3', 'Vật dụng vệ sinh cá nhân'], ['mom-4', 'Tất mỏng & dép mềm']]
                  : activeTool === 'baby-essentials'
                    ? [['baby-1', 'Bộ đồ sơ sinh cotton mềm'], ['baby-2', 'Khăn sữa & khăn quấn muslin'], ['baby-3', 'Bao tay, bao chân, mũ mỏng'], ['baby-4', 'Tã sơ sinh cỡ nhỏ']]
                    : [['bag-id', 'CCCD / BHYT / Giấy tờ nhập viện'], ['bag-records', 'Hồ sơ khám thai & kết quả siêu âm'], ['bag-mom-clothes', 'Đồ thay cho mẹ (2–3 bộ)'], ['bag-baby-clothes', 'Đồ sơ sinh cho bé (3–4 bộ)'], ['bag-blanket', 'Chăn quấn & khăn sữa']]
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-3 p-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(journey.checklist[key])}
                      onChange={() => toggleCheck(key)}
                      className="accent-[#426D58]"
                    />
                    <span className={journey.checklist[key] ? 'line-through text-[#786F65]' : ''}>{label}</span>
                  </label>
                ))}
              </div>
            </>
          )}

          {activeTool === 'appointment-reminder' && (
            <>
              <h2 className="text-xl font-semibold">Nhắc lịch khám (trong phiên)</h2>
              <div className="flex flex-col sm:flex-row gap-2">
                <input value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)} placeholder="Nội dung lịch hẹn..." className="flex-1 px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
                <input type="date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} className="px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
                <button type="button" onClick={addReminder} className="px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium">Thêm</button>
              </div>
              <ul className="space-y-2">
                {journey.reminders.map((r) => (
                  <li key={r.id} className="p-3 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] flex justify-between text-sm">
                    <span>{r.title}</span>
                    <span className="text-xs text-[#786F65] tabular-nums">{formatDateVi(r.date)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {activeTool === 'budget' && (
            <>
              <h2 className="text-xl font-semibold">Công cụ lập ngân sách chuẩn bị sinh</h2>
              <div className="space-y-3">
                {budgetRows.map((row, idx) => (
                  <div key={row.label} className="flex items-center gap-3">
                    <span className="flex-1 text-sm">{row.label}</span>
                    <input
                      type="number"
                      min={0}
                      step={500000}
                      value={row.amount}
                      onChange={(e) => {
                        const next = [...budgetRows];
                        next[idx] = { ...row, amount: Number(e.target.value) || 0 };
                        setBudgetRows(next);
                      }}
                      className="w-40 px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm text-right tabular-nums"
                    />
                  </div>
                ))}
                <div className="pt-3 border-t border-[#E3DBD0] dark:border-[#2C3932] flex justify-between text-base font-bold tabular-nums">
                  <span>Tổng dự toán</span>
                  <span>{formatVnd(budgetRows.reduce((s, r) => s + r.amount, 0))}</span>
                </div>
              </div>
            </>
          )}

          {activeTool === 'shopping-list' && (
            <>
              <h2 className="text-xl font-semibold">Danh sách mua sắm gia đình</h2>
              <div className="flex gap-2">
                <input value={shoppingItem} onChange={(e) => setShoppingItem(e.target.value)} placeholder="Thêm món cần mua..." className="flex-1 px-3 py-2 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm" />
                <button
                  type="button"
                  onClick={() => {
                    if (!shoppingItem.trim()) return;
                    setShoppingList((l) => [...l, { id: `${Date.now()}`, text: shoppingItem.trim(), done: false }]);
                    setShoppingItem('');
                  }}
                  className="px-4 py-2 rounded-md bg-[#426D58] text-[#FFFCF7] text-sm font-medium"
                >
                  Thêm
                </button>
              </div>
              <ul className="space-y-2">
                {shoppingList.map((item) => (
                  <li key={item.id} className="p-2.5 rounded-md border border-[#E3DBD0] dark:border-[#2C3932] flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={item.done} onChange={() => setShoppingList((l) => l.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))} className="accent-[#426D58]" />
                    <span className={item.done ? 'line-through text-[#786F65]' : ''}>{item.text}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {activeTool === 'cost' && (
            <>
              <h2 className="text-xl font-semibold">Tính chi phí sử dụng sản phẩm theo ngày</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Chọn sản phẩm (giá minh họa)</label>
                  <select value={selectedProdId} onChange={(e) => setSelectedProdId(e.target.value)} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm">
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({formatVnd(p.variants[0].promoPriceVnd ?? p.variants[0].priceVnd)})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Số ngày sử dụng dự kiến</label>
                  <input type="number" min={1} max={365} value={daysOfUse} onChange={(e) => setDaysOfUse(Math.max(1, Number(e.target.value) || 30))} className="w-full px-3 py-2.5 rounded-md border border-[#E3DBD0] dark:border-[#34423A] bg-[#FFFCF7] dark:bg-[#161E1A] text-sm tabular-nums" />
                </div>
              </div>
              <div className="p-4 rounded-md bg-[#F1E8DF]/65 dark:bg-[#232D27] tabular-nums">
                <p className="text-xs text-[#786F65]">Chi phí ước tính mỗi ngày</p>
                <p className="text-2xl font-bold mt-1">{formatVnd(Math.round(costPrice / daysOfUse))} / ngày</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
