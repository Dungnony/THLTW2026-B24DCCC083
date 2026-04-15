import { useState, useEffect } from 'react';
import {
  Card, Button, Table, Modal, Form, Input,
  InputNumber, Select, Space, message, Popconfirm, Upload, Tag, Avatar, Badge, Progress, Tooltip
} from 'antd';
import {
  EnvironmentOutlined, FundProjectionScreenOutlined, UserOutlined,
  PlusOutlined, DashboardOutlined, SettingOutlined, LogoutOutlined,
  EditOutlined, DeleteOutlined, StarFilled, RiseOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined, PictureOutlined, BellOutlined,
  GlobalOutlined, FireOutlined, CrownOutlined
} from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';

const { Option } = Select;

const getBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const typeConfig: Record<string, { color: string; label: string; icon: string }> = {
  beach: { color: '#06b6d4', label: 'Biển', icon: '🏖️' },
  mountain: { color: '#10b981', label: 'Núi', icon: '🏔️' },
  city: { color: '#f59e0b', label: 'Thành phố', icon: '🌆' },
};

export default function AdminApp() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'manage' | 'stats'>('dashboard');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('travel_destinations');
    if (saved) {
      setDestinations(JSON.parse(saved));
    } else {
      const initialData = [
        { id: '1', name: 'Vịnh Hạ Long', description: 'Di sản thiên nhiên thế giới', type: 'beach', image: 'https://cdn-media.sforum.vn/storage/app/media/anh-vinh-ha-long-7.jpg', rating: 5, costs: { food: 500000, stay: 1000000, travel: 500000 }, timeNeeded: 24 },
        { id: '2', name: 'Đà Lạt', description: 'Thành phố mộng mơ trên cao nguyên', type: 'mountain', image: 'https://hoanghamobile.com/tin-tuc/wp-content/webp-express/webp-images/uploads/2024/07/anh-da-lat-10.jpg.webp', rating: 4.5, costs: { food: 300000, stay: 600000, travel: 400000 }, timeNeeded: 48 },
        { id: '3', name: 'TP. Hồ Chí Minh', description: 'Thành phố năng động nhất Việt Nam', type: 'city', image: 'https://images.pexels.com/photos/32755076/pexels-photo-32755076.jpeg', rating: 4.7, costs: { food: 300000, stay: 700000, travel: 500000 }, timeNeeded: 72 },
      ];
      setDestinations(initialData);
      localStorage.setItem('travel_destinations', JSON.stringify(initialData));
    }
  }, []);

  const saveDestinations = (newData: any[]) => {
    try {
      setDestinations(newData);
      localStorage.setItem('travel_destinations', JSON.stringify(newData));
    } catch {
      message.error('Không thể lưu! Dung lượng ảnh có thể quá lớn.');
    }
  };

  const openModal = (record?: any) => {
    if (record) {
      setEditingId(record.id);
      form.setFieldsValue({ ...record, foodCost: record.costs.food, stayCost: record.costs.stay, travelCost: record.costs.travel });
      if (record.image) {
        setFileList([{ uid: '-1', name: 'image.png', status: 'done', url: record.image }]);
      } else {
        setFileList([]);
      }
    } else {
      setEditingId(null);
      form.resetFields();
      setFileList([]);
    }
    setIsModalVisible(true);
  };

  const handleFinish = async (values: any) => {
    let imageUrl = 'https://picsum.photos/400/200';
    if (fileList.length > 0) {
      const file = fileList[0];
      if (file.url) imageUrl = file.url;
      else if (file.originFileObj) imageUrl = await getBase64(file.originFileObj);
    }

    const newDest = {
      id: editingId || Date.now().toString(),
      name: values.name,
      description: values.description,
      type: values.type,
      image: imageUrl,
      rating: values.rating,
      costs: { food: values.foodCost, stay: values.stayCost, travel: values.travelCost },
      timeNeeded: values.timeNeeded,
    };

    if (editingId) {
      saveDestinations(destinations.map(d => d.id === editingId ? newDest : d));
      message.success('✅ Cập nhật thành công!');
    } else {
      saveDestinations([...destinations, newDest]);
      message.success('✅ Thêm mới thành công!');
    }
    setIsModalVisible(false);
  };

  const handleDelete = (id: string) => {
    saveDestinations(destinations.filter(d => d.id !== id));
    message.success('🗑️ Đã xóa điểm đến');
  };

  const avgRating = destinations.reduce((sum, d) => sum + d.rating, 0) / (destinations.length || 1);
  const avgCost = destinations.reduce((sum, d) => sum + d.costs.food + d.costs.stay + d.costs.travel, 0) / (destinations.length || 1);
  const totalCost = destinations.reduce((sum, d) => sum + d.costs.food + d.costs.stay + d.costs.travel, 0);

  const navItems = [
    { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: 'manage', icon: <EnvironmentOutlined />, label: 'Quản lý Điểm đến' },
    { key: 'stats', icon: <FundProjectionScreenOutlined />, label: 'Thống kê & Báo cáo' },
  ] as const;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0f172a', fontFamily: "'Inter', sans-serif" }}>
      {/* ===== SIDEBAR ===== */}
      <div style={{
        width: collapsed ? 72 : 240,
        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{
          padding: collapsed ? '20px 16px' : '24px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          whiteSpace: 'nowrap',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, fontSize: 18,
            boxShadow: '0 4px 15px rgba(99,102,241,0.4)',
          }}>✈️</div>
          {!collapsed && (
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: '1.2' }}>TravelAdmin</div>
              <div style={{ color: '#64748b', fontSize: 11 }}>Quản trị hệ thống</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {navItems.map(item => {
            const isActive = activeTab === item.key;
            return (
              <Tooltip key={item.key} title={collapsed ? item.label : ''} placement="right">
                <button
                  onClick={() => setActiveTab(item.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    width: '100%',
                    padding: collapsed ? '12px' : '12px 16px',
                    borderRadius: 10,
                    marginBottom: 4,
                    background: isActive ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))' : 'transparent',
                    border: isActive ? '1px solid rgba(99,102,241,0.4)' : '1px solid transparent',
                    color: isActive ? '#a5b4fc' : '#64748b',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    whiteSpace: 'nowrap',
                    fontSize: 14,
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{ fontSize: 18, flexShrink: 0, color: isActive ? '#818cf8' : '#475569' }}>{item.icon}</span>
                  {!collapsed && <span style={{ fontWeight: isActive ? 600 : 400 }}>{item.label}</span>}
                </button>
              </Tooltip>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <Tooltip title={collapsed ? 'Cài đặt' : ''} placement="right">
            <button style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: collapsed ? '10px' : '10px 16px', borderRadius: 8, background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer', justifyContent: collapsed ? 'center' : 'flex-start', fontFamily: 'inherit', fontSize: 14, marginBottom: 4 }}>
              <SettingOutlined style={{ fontSize: 16 }} />
              {!collapsed && 'Cài đặt'}
            </button>
          </Tooltip>
          <Tooltip title={collapsed ? 'Đăng xuất' : ''} placement="right">
            <button style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: collapsed ? '10px' : '10px 16px', borderRadius: 8, background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', justifyContent: collapsed ? 'center' : 'flex-start', fontFamily: 'inherit', fontSize: 14 }}>
              <LogoutOutlined style={{ fontSize: 16 }} />
              {!collapsed && 'Đăng xuất'}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{ flex: 1, marginLeft: collapsed ? 72 : 240, transition: 'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <header style={{
          background: 'rgba(15,23,42,0.95)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          padding: '0 24px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0, zIndex: 99,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={() => setCollapsed(!collapsed)}
              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 18, display: 'flex', padding: 8, borderRadius: 8 }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
            <div>
              <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 15 }}>
                {activeTab === 'dashboard' && 'Dashboard Tổng quan'}
                {activeTab === 'manage' && 'Quản lý Điểm đến'}
                {activeTab === 'stats' && 'Thống kê & Báo cáo'}
              </div>
              <div style={{ color: '#475569', fontSize: 12 }}>Hệ thống Quản trị Kế hoạch Du lịch</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge count={3} size="small">
              <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 10px', color: '#94a3b8', cursor: 'pointer', fontSize: 16 }}>
                <BellOutlined />
              </button>
            </Badge>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar
                size={36}
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', cursor: 'pointer' }}
                icon={<CrownOutlined />}
              />
              <div>
                <div style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600, lineHeight: '1.2' }}>Admin</div>
                <div style={{ color: '#475569', fontSize: 11 }}>Super Admin</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '28px', overflowY: 'auto' }}>

          {/* ===== DASHBOARD TAB ===== */}
          {activeTab === 'dashboard' && (
            <div>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ color: '#f1f5f9', fontSize: 24, fontWeight: 700, margin: 0 }}>Xin chào, Admin! 👋</h2>
                <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: 14 }}>Đây là tổng quan hệ thống du lịch hôm nay</p>
              </div>

              {/* Stat Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 28 }}>
                {[
                  {
                    title: 'Tổng điểm đến', value: destinations.length, suffix: 'địa điểm',
                    icon: <GlobalOutlined />, gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    shadow: 'rgba(99,102,241,0.4)', change: '+2 tuần này',
                  },
                  {
                    title: 'Lượt lên lịch trình', value: 128, suffix: 'lượt',
                    icon: <FundProjectionScreenOutlined />, gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                    shadow: 'rgba(6,182,212,0.4)', change: '+12% so với tháng trước',
                  },
                  {
                    title: 'Người dùng hoạt động', value: 15, suffix: 'người',
                    icon: <UserOutlined />, gradient: 'linear-gradient(135deg, #10b981, #059669)',
                    shadow: 'rgba(16,185,129,0.4)', change: '+3 người dùng mới',
                  },
                  {
                    title: 'Đánh giá TB', value: avgRating.toFixed(1), suffix: '/ 5.0 ⭐',
                    icon: <StarFilled />, gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    shadow: 'rgba(245,158,11,0.4)', change: 'Rất tốt',
                  },
                ].map((item, i) => (
                  <div key={i} style={{
                    background: '#1e293b',
                    borderRadius: 16,
                    padding: '20px',
                    border: '1px solid rgba(255,255,255,0.06)',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 30px ${item.shadow}`; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                  >
                    <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, background: item.gradient, borderRadius: '0 16px 0 80px', opacity: 0.15 }} />
                    <div style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: item.gradient,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20, color: '#fff', marginBottom: 16,
                      boxShadow: `0 4px 15px ${item.shadow}`,
                    }}>{item.icon}</div>
                    <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 4 }}>{item.title}</div>
                    <div style={{ color: '#f1f5f9', fontSize: 28, fontWeight: 700, lineHeight: 1 }}>{item.value}</div>
                    <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>{item.suffix}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12, color: '#10b981', fontSize: 12 }}>
                      <RiseOutlined /> {item.change}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom: Recent + Distribution */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
                {/* Recent destinations */}
                <div style={{ background: '#1e293b', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 15 }}>Điểm đến gần đây</div>
                    <Button type="link" size="small" style={{ color: '#818cf8', padding: 0 }} onClick={() => setActiveTab('manage')}>Xem tất cả →</Button>
                  </div>
                  {destinations.slice(0, 4).map(d => {
                    const cfg = typeConfig[d.type] || { color: '#6366f1', label: d.type, icon: '📍' };
                    return (
                      <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <img src={d.image} alt={d.name} style={{ width: 52, height: 40, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.name}</div>
                          <div style={{ color: '#64748b', fontSize: 12 }}>{d.description}</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                          <Tag style={{ background: `${cfg.color}22`, border: `1px solid ${cfg.color}55`, color: cfg.color, borderRadius: 6, fontSize: 11 }}>{cfg.icon} {cfg.label}</Tag>
                          <div style={{ color: '#fbbf24', fontSize: 12 }}>{'★'.repeat(Math.round(d.rating))} {d.rating}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Distribution */}
                <div style={{ background: '#1e293b', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: 24 }}>
                  <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 15, marginBottom: 20 }}>Phân bố loại hình</div>
                  {(['beach', 'mountain', 'city'] as const).map(type => {
                    const cfg = typeConfig[type];
                    const count = destinations.filter(d => d.type === type).length;
                    const pct = destinations.length ? Math.round((count / destinations.length) * 100) : 0;
                    return (
                      <div key={type} style={{ marginBottom: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ color: '#94a3b8', fontSize: 13 }}>{cfg.icon} {cfg.label}</span>
                          <span style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600 }}>{count} ({pct}%)</span>
                        </div>
                        <Progress percent={pct} showInfo={false} strokeColor={cfg.color} trailColor="rgba(255,255,255,0.05)" size="small" />
                      </div>
                    );
                  })}

                  <div style={{ marginTop: 24, padding: '16px', borderRadius: 12, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <div style={{ color: '#818cf8', fontSize: 12, marginBottom: 4 }}>💰 Chi phí trung bình</div>
                    <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 18 }}>{Math.round(avgCost).toLocaleString('vi-VN')} ₫</div>
                    <div style={{ color: '#64748b', fontSize: 11 }}>cho một điểm đến</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== MANAGE TAB ===== */}
          {activeTab === 'manage' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                  <h2 style={{ color: '#f1f5f9', fontSize: 22, fontWeight: 700, margin: 0 }}>Quản lý Điểm đến</h2>
                  <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: 13 }}>Tổng cộng {destinations.length} điểm đến trong hệ thống</p>
                </div>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => openModal()}
                  style={{
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    border: 'none',
                    borderRadius: 10,
                    height: 40,
                    paddingInline: 20,
                    fontWeight: 600,
                    boxShadow: '0 4px 15px rgba(99,102,241,0.4)',
                  }}
                >
                  Thêm Điểm Đến Mới
                </Button>
              </div>

              <div style={{ background: '#1e293b', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <Table
                  columns={[
                    {
                      title: 'Hình ảnh',
                      dataIndex: 'image',
                      key: 'image',
                      width: 100,
                      render: (img: string) => (
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <img src={img} alt="" style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 10, display: 'block' }} />
                          <div style={{ position: 'absolute', inset: 0, borderRadius: 10, border: '2px solid rgba(99,102,241,0.3)' }} />
                        </div>
                      ),
                    },
                    {
                      title: 'Địa điểm',
                      key: 'info',
                      render: (_: any, r: any) => (
                        <div>
                          <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>{r.name}</div>
                          <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>{r.description}</div>
                        </div>
                      ),
                    },
                    {
                      title: 'Loại hình',
                      dataIndex: 'type',
                      key: 'type',
                      render: (t: string) => {
                        const cfg = typeConfig[t] || { color: '#6366f1', label: t, icon: '📍' };
                        return <Tag style={{ background: `${cfg.color}22`, border: `1px solid ${cfg.color}55`, color: cfg.color, borderRadius: 8, padding: '2px 10px', fontSize: 12 }}>{cfg.icon} {cfg.label}</Tag>;
                      },
                    },
                    {
                      title: 'Đánh giá',
                      dataIndex: 'rating',
                      key: 'rating',
                      render: (r: number) => (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <StarFilled style={{ color: '#fbbf24', fontSize: 14 }} />
                          <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{r}</span>
                          <span style={{ color: '#64748b', fontSize: 11 }}>/5</span>
                        </div>
                      ),
                    },
                    {
                      title: 'Chi phí tổng',
                      key: 'cost',
                      render: (_: any, r: any) => {
                        const total = r.costs.food + r.costs.stay + r.costs.travel;
                        return <span style={{ color: '#34d399', fontWeight: 600 }}>{total.toLocaleString('vi-VN')} ₫</span>;
                      },
                    },
                    {
                      title: 'Thời gian',
                      dataIndex: 'timeNeeded',
                      key: 'timeNeeded',
                      render: (t: number) => <span style={{ color: '#94a3b8' }}>{t}h</span>,
                    },
                    {
                      title: 'Hành động',
                      key: 'action',
                      render: (_: any, record: any) => (
                        <Space>
                          <Tooltip title="Chỉnh sửa">
                            <Button
                              icon={<EditOutlined />}
                              onClick={() => openModal(record)}
                              style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', color: '#818cf8', borderRadius: 8 }}
                              size="small"
                            />
                          </Tooltip>
                          <Popconfirm
                            title="Bạn chắc chắn muốn xóa?"
                            description="Hành động này không thể hoàn tác!"
                            onConfirm={() => handleDelete(record.id)}
                            okText="Xóa"
                            cancelText="Hủy"
                          >
                            <Tooltip title="Xóa">
                              <Button
                                icon={<DeleteOutlined />}
                                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: 8 }}
                                size="small"
                              />
                            </Tooltip>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                  dataSource={destinations}
                  rowKey="id"
                  scroll={{ x: true }}
                  pagination={{ pageSize: 8, style: { paddingInline: 20, paddingBottom: 12 } }}
                  style={{ background: 'transparent' }}
                />
              </div>
            </div>
          )}

          {/* ===== STATS TAB ===== */}
          {activeTab === 'stats' && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ color: '#f1f5f9', fontSize: 22, fontWeight: 700, margin: 0 }}>Thống kê & Báo cáo</h2>
                <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: 13 }}>Phân tích dữ liệu toàn diện hệ thống</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 20 }}>
                {[
                  { title: 'Đánh giá trung bình', value: avgRating.toFixed(2), unit: '/ 5.0', sub: 'Dựa trên tất cả điểm đến', icon: '⭐', color: '#f59e0b' },
                  { title: 'Chi phí TBC / điểm', value: Math.round(avgCost).toLocaleString('vi-VN'), unit: 'VNĐ', sub: 'Tổng: food + stay + travel', icon: '💰', color: '#10b981' },
                  { title: 'Tổng chi phí hệ thống', value: Math.round(totalCost).toLocaleString('vi-VN'), unit: 'VNĐ', sub: 'Tổng cộng tất cả điểm đến', icon: '🏦', color: '#6366f1' },
                  { title: 'Thời gian TB / điểm', value: (destinations.reduce((s, d) => s + d.timeNeeded, 0) / (destinations.length || 1)).toFixed(0), unit: 'giờ', sub: 'Thời gian tham quan trung bình', icon: '⏱️', color: '#06b6d4' },
                ].map((item, i) => (
                  <div key={i} style={{ background: '#1e293b', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: 24 }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{item.icon}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 6 }}>{item.title}</div>
                    <div style={{ color: item.color, fontSize: 26, fontWeight: 800 }}>{item.value} <span style={{ fontSize: 14, fontWeight: 400, color: '#64748b' }}>{item.unit}</span></div>
                    <div style={{ color: '#475569', fontSize: 12, marginTop: 8 }}>{item.sub}</div>
                  </div>
                ))}
              </div>

              {/* Chi tiết từng điểm đến */}
              <div style={{ background: '#1e293b', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: 24 }}>
                <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 15, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FireOutlined style={{ color: '#f59e0b' }} /> Chi phí từng điểm đến
                </div>
                {destinations.map(d => {
                  const total = d.costs.food + d.costs.stay + d.costs.travel;
                  const pct = Math.round((total / (totalCost || 1)) * 100);
                  const cfg = typeConfig[d.type] || { color: '#6366f1', label: d.type, icon: '📍' };
                  return (
                    <div key={d.id} style={{ marginBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={d.image} alt="" style={{ width: 36, height: 28, borderRadius: 6, objectFit: 'cover' }} />
                          <div>
                            <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 13 }}>{d.name}</span>
                            <Tag style={{ marginLeft: 8, background: `${cfg.color}22`, border: `1px solid ${cfg.color}44`, color: cfg.color, borderRadius: 6, fontSize: 11 }}>{cfg.label}</Tag>
                          </div>
                        </div>
                        <span style={{ color: '#34d399', fontWeight: 700 }}>{total.toLocaleString('vi-VN')} ₫ ({pct}%)</span>
                      </div>
                      <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                        {[
                          { label: '🍜 Ăn', val: d.costs.food, color: '#f59e0b' },
                          { label: '🏨 Ở', val: d.costs.stay, color: '#6366f1' },
                          { label: '🚗 Đi lại', val: d.costs.travel, color: '#10b981' },
                        ].map(c => (
                          <span key={c.label} style={{ color: c.color, fontSize: 11, background: `${c.color}18`, borderRadius: 6, padding: '2px 8px', border: `1px solid ${c.color}30` }}>
                            {c.label}: {c.val.toLocaleString()} ₫
                          </span>
                        ))}
                      </div>
                      <Progress percent={pct} showInfo={false} strokeColor={cfg.color} trailColor="rgba(255,255,255,0.06)" size="small" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ===== MODAL ===== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
            <PictureOutlined style={{ color: '#818cf8' }} />
            {editingId ? 'Chỉnh sửa Điểm đến' : 'Thêm Điểm đến Mới'}
          </div>
        }
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        styles={{
          content: { background: '#1e293b', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', padding: 0 },
          header: { background: 'transparent', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '20px 24px 16px' },
          body: { padding: '20px 24px 24px' },
          mask: { backdropFilter: 'blur(8px)' },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item name="name" label={<span style={{ color: '#94a3b8' }}>Tên điểm đến</span>} rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}>
            <Input style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0' }} placeholder="Vd: Vịnh Hạ Long" />
          </Form.Item>
          <Form.Item name="description" label={<span style={{ color: '#94a3b8' }}>Mô tả</span>}>
            <Input style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0' }} placeholder="Mô tả ngắn gọn" />
          </Form.Item>
          <Form.Item name="type" label={<span style={{ color: '#94a3b8' }}>Loại hình</span>} rules={[{ required: true }]}>
            <Select style={{ borderRadius: 8 }} placeholder="Chọn loại hình">
              <Option value="beach">🏖️ Biển</Option>
              <Option value="mountain">🏔️ Núi</Option>
              <Option value="city">🌆 Thành phố</Option>
            </Select>
          </Form.Item>
          <Form.Item label={<span style={{ color: '#94a3b8' }}>Hình ảnh</span>}>
            <Upload
              listType="picture-card"
              fileList={fileList}
              onChange={({ fileList: fl }) => setFileList(fl)}
              beforeUpload={file => {
                const ok = file.size / 1024 / 1024 < 1;
                if (!ok) message.error('Ảnh phải nhỏ hơn 1MB!');
                return false;
              }}
              maxCount={1}
            >
              {fileList.length >= 1 ? null : (
                <div style={{ color: '#64748b' }}>
                  <PlusOutlined />
                  <div style={{ marginTop: 8, fontSize: 12 }}>Tải ảnh lên</div>
                </div>
              )}
            </Upload>
          </Form.Item>
          <Form.Item name="rating" label={<span style={{ color: '#94a3b8' }}>Rating (1-5)</span>} rules={[{ required: true }]}>
            <InputNumber min={1} max={5} step={0.1} style={{ width: '100%', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0' }} />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="foodCost" label={<span style={{ color: '#94a3b8' }}>🍜 Chi phí Ăn</span>} rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%', background: '#0f172a', borderRadius: 8 }} placeholder="500000" />
            </Form.Item>
            <Form.Item name="stayCost" label={<span style={{ color: '#94a3b8' }}>🏨 Chi phí Ở</span>} rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%', background: '#0f172a', borderRadius: 8 }} placeholder="1000000" />
            </Form.Item>
            <Form.Item name="travelCost" label={<span style={{ color: '#94a3b8' }}>🚗 Đi lại</span>} rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%', background: '#0f172a', borderRadius: 8 }} placeholder="300000" />
            </Form.Item>
          </div>
          <Form.Item name="timeNeeded" label={<span style={{ color: '#94a3b8' }}>⏱️ Thời gian tham quan (giờ)</span>} rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0' }} placeholder="24" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            block
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              border: 'none',
              borderRadius: 10,
              height: 44,
              fontWeight: 600,
              fontSize: 15,
              boxShadow: '0 4px 15px rgba(99,102,241,0.4)',
            }}
          >
            {editingId ? '💾 Cập nhật' : '✅ Thêm mới'}
          </Button>
        </Form>
      </Modal>

      {/* Global Dark Styles */}
      <style>{`
        .ant-table { background: transparent !important; }
        .ant-table-thead > tr > th {
          background: rgba(255,255,255,0.04) !important;
          color: #64748b !important;
          border-bottom: 1px solid rgba(255,255,255,0.06) !important;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .ant-table-tbody > tr > td {
          background: transparent !important;
          border-bottom: 1px solid rgba(255,255,255,0.04) !important;
          color: #94a3b8;
        }
        .ant-table-tbody > tr:hover > td {
          background: rgba(99,102,241,0.06) !important;
        }
        .ant-pagination-item { background: rgba(255,255,255,0.05) !important; border-color: rgba(255,255,255,0.1) !important; }
        .ant-pagination-item a { color: #94a3b8 !important; }
        .ant-pagination-item-active { background: rgba(99,102,241,0.3) !important; border-color: #6366f1 !important; }
        .ant-pagination-item-active a { color: #a5b4fc !important; }
        .ant-pagination-prev button, .ant-pagination-next button { background: rgba(255,255,255,0.05) !important; border-color: rgba(255,255,255,0.1) !important; color: #94a3b8 !important; }
        .ant-select-selector { background: #0f172a !important; border-color: rgba(255,255,255,0.1) !important; color: #e2e8f0 !important; border-radius: 8px !important; }
        .ant-select-arrow { color: #64748b !important; }
        .ant-select-dropdown { background: #1e293b !important; border: 1px solid rgba(255,255,255,0.1) !important; }
        .ant-select-item { color: #94a3b8 !important; }
        .ant-select-item-option-selected { background: rgba(99,102,241,0.2) !important; color: #a5b4fc !important; }
        .ant-select-item-option-active { background: rgba(255,255,255,0.05) !important; }
        .ant-form-item-label > label { color: #94a3b8 !important; }
        .ant-input-number { background: #0f172a !important; border-color: rgba(255,255,255,0.1) !important; color: #e2e8f0 !important; }
        .ant-input-number-input { color: #e2e8f0 !important; background: transparent !important; }
        .ant-input-number-handler-wrap { background: #1e293b !important; }
        .ant-input-number-handler { border-color: rgba(255,255,255,0.1) !important; color: #64748b !important; }
        .ant-upload-wrapper .ant-upload.ant-upload-select { background: rgba(99,102,241,0.08) !important; border-color: rgba(99,102,241,0.3) !important; border-radius: 10px !important; }
        .ant-modal-close { color: #64748b !important; }
        .ant-modal-close:hover { color: #94a3b8 !important; background: rgba(255,255,255,0.05) !important; }
        .ant-popover-inner { background: #1e293b !important; border: 1px solid rgba(255,255,255,0.1) !important; }
        .ant-popconfirm-title, .ant-popconfirm-description { color: #e2e8f0 !important; }
        .ant-badge-count { background: #ef4444 !important; }
        button:focus { outline: none; }
      `}</style>
    </div>
  );
}