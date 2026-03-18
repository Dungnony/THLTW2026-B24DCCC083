import { DifficultyLevel, KhoiKienThuc, MonHoc, CauHoi } from './types';

export const SK = {
  KHOI: 'qb_khoi',
  MON: 'qb_mon',
  CH: 'qb_ch',
  MAU: 'qb_mau',
  DE: 'qb_de',
};

export const load = <T,>(k: string, fb: T): T => {
  try {
    const r = localStorage.getItem(k);
    return r ? JSON.parse(r) : fb;
  } catch {
    return fb;
  }
};

export const save = <T,>(k: string, d: T) => localStorage.setItem(k, JSON.stringify(d));

export const uid = () => Math.random().toString(36).slice(2, 10);

export const SEED_KHOI: KhoiKienThuc[] = [
   { id: 'k1', ten: 'Lý thuyết nền tảng', moTa: 'Định nghĩa, khái niệm và nguyên lý cơ bản' },
   { id: 'k2', ten: 'Thực hành & Công nghệ', moTa: 'Kỹ năng lập trình, áp dụng công cụ và framework' },
   { id: 'k3', ten: 'Phân tích & Ứng dụng', moTa: 'Giải quyết vấn đề, phân tích thuật toán và tình huống thực tế' },
];

export const SEED_MON: MonHoc[] = [
   { id: 'm1', maMon: 'ECO101', tenMon: 'Kinh tế học đại cương', soTinChi: 2 },
   { id: 'm2', maMon: 'REACT201', tenMon: 'Phát triển Web với React', soTinChi: 3 },
   { id: 'm3', maMon: 'SEC301', tenMon: 'An toàn và Bảo mật thông tin', soTinChi: 5},
   { id: 'm4', maMon: 'AI401', tenMon: 'Nhập môn Trí tuệ nhân tạo', soTinChi: 4 },
   { id: 'm5', maMon: 'JAV101', tenMon: 'Lập trình hướng đối tượng Java', soTinChi: 3 },
];

export const SEED_CH: CauHoi[] = [
{ id: 'q1', maCauHoi: 'Q001', monHocId: 'm1', noiDung: 'Nêu định nghĩa về chi phí cơ hội. Cho ví dụ minh họa trong việc quyết định đầu tư.', mucDoKho: 'Dễ', khoiKienThucId: 'k1', createdAt: new Date().toISOString() },
  { id: 'q2', maCauHoi: 'Q002', monHocId: 'm1', noiDung: 'Phân tích tác động của việc tăng thuế xuất khẩu đối với thặng dư tiêu dùng và thặng dư sản xuất.', mucDoKho: 'Trung bình', khoiKienThucId: 'k3', createdAt: new Date().toISOString() },
  

  { id: 'q3', maCauHoi: 'Q003', monHocId: 'm2', noiDung: 'Giải thích sự khác biệt cơ bản giữa State và Props trong React component.', mucDoKho: 'Dễ', khoiKienThucId: 'k1', createdAt: new Date().toISOString() },
  { id: 'q4', maCauHoi: 'Q004', monHocId: 'm2', noiDung: 'Xây dựng một custom hook `useFetch` để lấy dữ liệu từ API, tích hợp xử lý trạng thái loading và error.', mucDoKho: 'Khó', khoiKienThucId: 'k2', createdAt: new Date().toISOString() },
  { id: 'q5', maCauHoi: 'Q005', monHocId: 'm2', noiDung: 'Trình bày cách sử dụng hook `useEffect` để mô phỏng lại các lifecycle methods (componentDidMount, componentDidUpdate, componentWillUnmount).', mucDoKho: 'Trung bình', khoiKienThucId: 'k2', createdAt: new Date().toISOString() },
  

  { id: 'q6', maCauHoi: 'Q006', monHocId: 'm3', noiDung: 'Phân biệt hai phương thức mã hóa đối xứng và mã hóa bất đối xứng. Nêu ưu nhược điểm của từng loại.', mucDoKho: 'Trung bình', khoiKienThucId: 'k1', createdAt: new Date().toISOString() },
  { id: 'q7', maCauHoi: 'Q007', monHocId: 'm3', noiDung: 'Trình bày kịch bản tấn công SQL Injection và đề xuất các biện pháp lập trình an toàn để phòng chống.', mucDoKho: 'Khó', khoiKienThucId: 'k3', createdAt: new Date().toISOString() },
  

  { id: 'q8', maCauHoi: 'Q008', monHocId: 'm4', noiDung: 'Trí tuệ nhân tạo (AI) là gì? Nêu các phương pháp Học máy (Machine Learning) cơ bản.', mucDoKho: 'Dễ', khoiKienThucId: 'k1', createdAt: new Date().toISOString() },
  { id: 'q9', maCauHoi: 'Q009', monHocId: 'm4', noiDung: 'Xây dựng thuật toán tìm kiếm A* (A-star) và phân tích độ phức tạp thời gian/không gian của thuật toán này.', mucDoKho: 'Rất khó', khoiKienThucId: 'k3', createdAt: new Date().toISOString() },

  { id: 'q10', maCauHoi: 'Q010', monHocId: 'm5', noiDung: 'Phân biệt `Abstract Class` và `Interface` trong lập trình hướng đối tượng Java. Khi nào nên dùng cái nào?', mucDoKho: 'Trung bình', khoiKienThucId: 'k1', createdAt: new Date().toISOString() },
];

export const DIFF_COLOR: Record<DifficultyLevel, string> = {
  'Dễ': 'success',
  'Trung bình': 'warning',
  'Khó': 'orange',
  'Rất khó': 'error',
};

export const DIFF_LEVELS: DifficultyLevel[] = ['Dễ', 'Trung bình', 'Khó', 'Rất khó'];

export const NAV_ITEMS = [
  { key: 'khoi', icon: 'AppstoreOutlined', label: 'Khối Kiến Thức' },
  { key: 'mon', icon: 'BookOutlined', label: 'Môn Học' },
  { key: 'cauhoi', icon: 'QuestionCircleOutlined', label: 'Câu Hỏi' },
  { key: 'dethi', icon: 'FileTextOutlined', label: 'Đề Thi' },
];