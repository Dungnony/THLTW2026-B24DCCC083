import React, { useState } from 'react';
import { Layout, Menu, Table, Button, Modal, Form, Input, Select, Tag, Space, Statistic, Row, Col, Card, message, Drawer, List, Popconfirm, DatePicker, Switch, Avatar } from 'antd';
import { AppstoreOutlined, TeamOutlined, UserAddOutlined, BarChartOutlined, HistoryOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
const { Header, Content, Sider } = Layout;
const { Option } = Select;

interface Club {
  id: string;
  avatar: string; 
  name: string;
  date: string;
  desc: string; 
  president: string;
  active: boolean;
}
interface Application {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  address: string;
  skills: string;
  clubId: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  note: string;
}
interface HistoryLog {
  id: number;
  time: string;
  desc: string;
}

const initialClubs: Club[] = [
  { id: 'c1', avatar: 'data:image/jpeg;base64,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', name: 'CLB Lập trình Web', date: '2023-01-15', desc: '<strong>Học React, AntD, Node</strong>', president: 'Trần Văn A', active: true },
  { id: 'c2', avatar: 'data:image/jpeg;base64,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', name: 'CLB Trí tuệ nhân tạo', date: '2024-02-20', desc: '<em>AI, Machine Learning, Deep Learning</em>', president: 'Lê Thị B', active: true },
  { id: 'c3', avatar: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSr3gg-9F-P0JEMRLMTi8Trp33VoWr3QgJYvjVJ_AhlCg&s', name: 'CLB An toàn thông tin', date: '2023-05-10', desc: '<u>Nmap, Hydra, Security</u>', president: 'Hoàng Văn C', active: false },
];
const initialApps: Application[] = [
  { id: 'a1', name: 'Nguyễn Tiến Dũng', email: 'dung@student.edu.vn', phone: '0987654321', gender: 'Nam', address: 'Hà Nội', skills: 'ReactJS, Java', clubId: 'c1', reason: 'Đam mê lập trình', status: 'Approved', note: '' },
  { id: 'a2', name: 'Phạm Thị Mai', email: 'mai@gmail.com', phone: '0912345678', gender: 'Nữ', address: 'Hà Nội', skills: 'Python', clubId: 'c2', reason: 'Thích học AI', status: 'Pending', note: '' },
  { id: 'a3', name: 'Lê Văn Tuấn', email: 'tuan@gmail.com', phone: '0900000000', gender: 'Nam', address: 'Hải Phòng', skills: 'Bảo mật', clubId: 'c3', reason: 'Tìm hiểu mạng', status: 'Rejected', note: 'Chưa đủ yêu cầu' },
  { id: 'a4', name: 'Trần Văn D', email: 'd@gmail.com', phone: '0922222222', gender: 'Nam', address: 'Đà Nẵng', skills: 'HTML/CSS', clubId: 'c1', reason: 'Muốn học Web', status: 'Pending', note: '' },
];
export default function ClubManagementSystem() {
  const [currentTab, setCurrentTab] = useState<string>('1');
  const [clubs, setClubs] = useState<Club[]>(initialClubs);
  const [apps, setApps] = useState<Application[]>(initialApps);
  const [history, setHistory] = useState<HistoryLog[]>([]);
  const [historyDrawerVisible, setHistoryDrawerVisible] = useState<boolean>(false);

  // Ghi log thao tác
  const logAction = (action: string) => {
    const newLog: HistoryLog = {
      id: Date.now(),
      time: dayjs().format('HH:mm DD/MM/YYYY'),
      desc: action,
    };
    setHistory([newLog, ...history]);
  };

  const ClubManagement = () => {
    const [isClubModalVisible, setIsClubModalVisible] = useState(false);
    const [editingClub, setEditingClub] = useState<Club | null>(null);
    const [clubForm] = Form.useForm();

    const openAddModal = () => {
      setEditingClub(null);
      clubForm.resetFields();
      clubForm.setFieldsValue({ active: true });
      setIsClubModalVisible(true);
    };

    const openEditModal = (record: Club) => {
      setEditingClub(record);
      clubForm.setFieldsValue({ ...record, date: dayjs(record.date) });
      setIsClubModalVisible(true);
    };

    const handleDeleteClub = (id: string) => {
      setClubs(clubs.filter(c => c.id !== id));
      message.success('Đã xóa câu lạc bộ');
    };

    const handleSaveClub = (values: any) => {
      const formattedValues = {
        ...values,
        date: values.date ? values.date.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')
      };

      if (editingClub) {
        setClubs(clubs.map(c => c.id === editingClub.id ? { ...c, ...formattedValues } : c));
        message.success('Cập nhật CLB thành công');
      } else {
        const newClub = { id: `c${Date.now()}`, ...formattedValues };
        setClubs([...clubs, newClub]);
        message.success('Thêm CLB thành công');
      }
      setIsClubModalVisible(false);
    };
    const columns = [
      { title: 'Ảnh đại diện', dataIndex: 'avatar', key: 'avatar', render: (src: string) => <Avatar src={src} size="large" /> },
      { title: 'Tên CLB', dataIndex: 'name', key: 'name', sorter: (a: Club, b: Club) => a.name.localeCompare(b.name) },
      { title: 'Ngày thành lập', dataIndex: 'date', key: 'date' },
      { title: 'Chủ nhiệm', dataIndex: 'president', key: 'president' },
      { title: 'Mô tả', dataIndex: 'desc', key: 'desc', render: (html: string) => <div dangerouslySetInnerHTML={{ __html: html }} /> },
      { title: 'Hoạt động', dataIndex: 'active', key: 'active', render: (val: boolean) => <Tag color={val ? 'green' : 'red'}>{val ? 'Có' : 'Không'}</Tag> },
      {
        title: 'Thao tác', key: 'action', render: (_: any, record: Club) => (
          <Space>
            <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(record)}>Sửa</Button>
            <Popconfirm title="Bạn có chắc chắn muốn xóa CLB này?" onConfirm={() => handleDeleteClub(record.id)}>
              <Button type="text" danger icon={<DeleteOutlined />}>Xóa</Button>
            </Popconfirm>
          </Space>
        )
      },
    ];

    return (
      <div>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <h2>Danh sách Câu lạc bộ</h2>
          <Button type="primary" onClick={openAddModal}>Thêm CLB Mới</Button>
        </div>
        <Table columns={columns} dataSource={clubs} rowKey="id" />

        <Modal title={editingClub ? "Sửa Câu Lạc Bộ" : "Thêm Câu Lạc Bộ Mới"} visible={isClubModalVisible} onOk={() => clubForm.submit()} onCancel={() => setIsClubModalVisible(false)} width={600}>
          <Form form={clubForm} layout="vertical" onFinish={handleSaveClub}>
            <Form.Item name="avatar" label="URL Ảnh đại diện" rules={[{ required: true, message: 'Vui lòng nhập link ảnh!' }]}><Input placeholder="https://..." /></Form.Item>
            <Form.Item name="name" label="Tên CLB" rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}><Input /></Form.Item>
            <Form.Item name="date" label="Ngày thành lập"><DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" /></Form.Item>
            <Form.Item name="president" label="Chủ nhiệm" rules={[{ required: true, message: 'Vui lòng nhập tên chủ nhiệm!' }]}><Input /></Form.Item>
            <Form.Item name="desc" label="Mô tả (Hỗ trợ thẻ HTML)"><Input.TextArea rows={4} placeholder="Ví dụ: <strong>Mô tả in đậm</strong>" /></Form.Item>
            <Form.Item name="active" label="Hoạt động" valuePropName="checked"><Switch /></Form.Item>
          </Form>
        </Modal>
      </div>
    );
  };

  // ==========================================
  // COMPONENT 2: QUẢN LÝ ĐƠN ĐĂNG KÝ
  // ==========================================
  const ApplicationManagement = () => {
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [isRejectModalVisible, setIsRejectModalVisible] = useState<boolean>(false);
    const [rejectForm] = Form.useForm();

    const columns = [
      { title: 'Họ tên', dataIndex: 'name', key: 'name', fixed: 'left' as const, width: 150 },
      { title: 'Email', dataIndex: 'email', key: 'email', width: 200 },
      { title: 'SĐT', dataIndex: 'phone', key: 'phone', width: 120 },
      { title: 'Giới tính', dataIndex: 'gender', key: 'gender', width: 100 },
      { title: 'Địa chỉ', dataIndex: 'address', key: 'address', width: 150 },
      { title: 'Sở trường', dataIndex: 'skills', key: 'skills', width: 150 },
      { title: 'Câu lạc bộ', dataIndex: 'clubId', key: 'clubId', width: 180, render: (id: string) => <Tag color="blue">{clubs.find(c => c.id === id)?.name}</Tag> },
      { title: 'Lý do đăng ký', dataIndex: 'reason', key: 'reason', width: 200 },
      {
        title: 'Trạng thái', dataIndex: 'status', key: 'status', width: 120, render: (status: string) => {
          let color = status === 'Approved' ? 'green' : status === 'Rejected' ? 'red' : 'gold';
          return <Tag color={color}>{status}</Tag>;
        }
      },
      { title: 'Ghi chú', dataIndex: 'note', key: 'note', width: 200 },
      {
        title: 'Thao tác', key: 'action', fixed: 'right' as const, width: 150, render: (_: any, record: Application) => (
          <Space>
            <Button size="small" type="primary" disabled={record.status !== 'Pending'} onClick={() => handleApprove([record.id])}>Duyệt</Button>
            <Button size="small" danger disabled={record.status !== 'Pending'} onClick={() => openRejectModal([record.id])}>Từ chối</Button>
          </Space>
        )
      },
    ];

    const rowSelection = {
      selectedRowKeys,
      onChange: (newSelectedRowKeys: React.Key[]) => setSelectedRowKeys(newSelectedRowKeys),
      getCheckboxProps: (record: Application) => ({
        disabled: record.status !== 'Pending', // Chỉ cho phép chọn đơn Pending để duyệt/từ chối
      }),
    };

    const handleApprove = (ids: React.Key[]) => {
      const updatedApps = apps.map(app => ids.includes(app.id) ? { ...app, status: 'Approved' as const } : app);
      setApps(updatedApps);
      
      const timeStr = dayjs().format('HH[h] DD/MM/YYYY');
      logAction(`Admin đã Approved vào lúc ${timeStr} cho ${ids.length} đơn.`);
      
      setSelectedRowKeys([]);
      message.success(`Đã duyệt ${ids.length} đơn`);
    };

    const openRejectModal = (ids?: React.Key[]) => {
      rejectForm.setFieldsValue({ targetIds: ids || selectedRowKeys });
      setIsRejectModalVisible(true);
    };

    const handleRejectSubmit = (values: { targetIds: React.Key[]; reason: string }) => {
      const { targetIds, reason } = values;
      const updatedApps = apps.map(app => targetIds.includes(app.id) ? { ...app, status: 'Rejected' as const, note: reason } : app);
      setApps(updatedApps);
      
      const timeStr = dayjs().format('HH[h] DD/MM/YYYY');
      logAction(`Admin đã Rejected vào lúc ${timeStr} với lý do: ${reason}`);
      
      setIsRejectModalVisible(false);
      setSelectedRowKeys([]);
      rejectForm.resetFields();
      message.success(`Đã từ chối ${targetIds.length} đơn`);
    };

    const hasSelected = selectedRowKeys.length > 0;

    return (
      <div>
        <h2>Quản lý đơn đăng ký</h2>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button type="primary" disabled={!hasSelected} onClick={() => handleApprove(selectedRowKeys)}>
              {hasSelected ? `Duyệt ${selectedRowKeys.length} đơn đã chọn` : 'Duyệt đơn'}
            </Button>
            <Button danger disabled={!hasSelected} onClick={() => openRejectModal()}>
              {hasSelected ? `Không duyệt ${selectedRowKeys.length} đơn đã chọn` : 'Không duyệt đơn'}
            </Button>
          </Space>
        </div>
        <Table rowSelection={rowSelection} columns={columns} dataSource={apps} rowKey="id" scroll={{ x: 1600 }} />

        <Modal title="Lý do từ chối" visible={isRejectModalVisible} onOk={() => rejectForm.submit()} onCancel={() => setIsRejectModalVisible(false)}>
          <Form form={rejectForm} layout="vertical" onFinish={handleRejectSubmit}>
            <Form.Item name="targetIds" hidden><Input /></Form.Item>
            <Form.Item name="reason" label="Vui lòng nhập lý do từ chối" rules={[{ required: true, message: 'Lý do là bắt buộc!' }]}>
              <Input.TextArea rows={4} />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    );
  };

  // ==========================================
  // COMPONENT 3: QUẢN LÝ THÀNH VIÊN
  // ==========================================
  const MemberManagement = () => {
    const approvedMembers = apps.filter(app => app.status === 'Approved');
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [isChangeClubModalVisible, setIsChangeClubModalVisible] = useState<boolean>(false);
    const [changeClubForm] = Form.useForm();

    const columns = [
      { title: 'Họ tên', dataIndex: 'name', key: 'name' },
      { title: 'Email', dataIndex: 'email', key: 'email' },
      { title: 'SĐT', dataIndex: 'phone', key: 'phone' },
      { title: 'Câu lạc bộ hiện tại', dataIndex: 'clubId', key: 'clubId', render: (id: string) => <Tag color="blue">{clubs.find(c => c.id === id)?.name}</Tag> },
    ];

    const rowSelection = {
      selectedRowKeys,
      onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
    };

    const handleChangeClubSubmit = (values: { newClubId: string }) => {
      const { newClubId } = values;
      const updatedApps = apps.map(app => selectedRowKeys.includes(app.id) ? { ...app, clubId: newClubId } : app);
      
      setApps(updatedApps);
      setIsChangeClubModalVisible(false);
      setSelectedRowKeys([]);
      message.success('Chuyển câu lạc bộ thành công!');
    };

    return (
      <div>
        <h2>Quản lý thành viên chính thức</h2>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" disabled={selectedRowKeys.length === 0} onClick={() => setIsChangeClubModalVisible(true)}>
            {selectedRowKeys.length > 0 ? `Đổi CLB cho ${selectedRowKeys.length} thành viên` : 'Đổi CLB'}
          </Button>
        </div>
        <Table rowSelection={rowSelection} columns={columns} dataSource={approvedMembers} rowKey="id" />

        <Modal title={`Đổi CLB cho ${selectedRowKeys.length} thành viên`} visible={isChangeClubModalVisible} onOk={() => changeClubForm.submit()} onCancel={() => setIsChangeClubModalVisible(false)}>
          <Form form={changeClubForm} layout="vertical" onFinish={handleChangeClubSubmit}>
            <Form.Item name="newClubId" label="Chọn Câu lạc bộ muốn chuyển đến" rules={[{ required: true, message: 'Vui lòng chọn CLB!' }]}>
              <Select placeholder="-- Chọn từ danh sách CLB --">
                {clubs.map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    );
  };
  // ==========================================
  // COMPONENT 4: BÁO CÁO THỐNG KÊ
  // ==========================================
  const Dashboard = () => {
    const totalClubs = clubs.length;
    const pending = apps.filter(a => a.status === 'Pending').length;
    const approved = apps.filter(a => a.status === 'Approved').length;
    const rejected = apps.filter(a => a.status === 'Rejected').length;

    const statData = clubs.map(club => {
      const clubApps = apps.filter(a => a.clubId === club.id);
      return {
        id: club.id,
        name: club.name,
        Pending: clubApps.filter(a => a.status === 'Pending').length,
        Approved: clubApps.filter(a => a.status === 'Approved').length,
        Rejected: clubApps.filter(a => a.status === 'Rejected').length,
        Total: clubApps.length,
      };
    });

    const statColumns = [
      { title: 'Tên Câu lạc bộ', dataIndex: 'name', key: 'name', render: (text: string) => <strong>{text}</strong> },
      { title: 'Chờ duyệt', dataIndex: 'Pending', key: 'Pending', render: (val: number) => <Tag color="warning">{val}</Tag> },
      { title: 'Đã duyệt', dataIndex: 'Approved', key: 'Approved', render: (val: number) => <Tag color="success">{val}</Tag> },
      { title: 'Từ chối', dataIndex: 'Rejected', key: 'Rejected', render: (val: number) => <Tag color="error">{val}</Tag> },
      { title: 'Tổng đơn', dataIndex: 'Total', key: 'Total', render: (val: number) => <Tag color="processing">{val}</Tag> },
    ];

    return (
      <div>
        <h2>Báo cáo & Thống kê</h2>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}><Card><Statistic title="Tổng số CLB" value={totalClubs} prefix={<AppstoreOutlined />} /></Card></Col>
          <Col span={6}><Card><Statistic title="Chờ duyệt (Pending)" value={pending} valueStyle={{ color: '#faad14' }} /></Card></Col>
          <Col span={6}><Card><Statistic title="Đã duyệt (Approved)" value={approved} valueStyle={{ color: '#52c41a' }} /></Card></Col>
          <Col span={6}><Card><Statistic title="Từ chối (Rejected)" value={rejected} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
        </Row>
        <Card title="Thống kê chi tiết đơn đăng ký theo từng Câu lạc bộ">
          <Table columns={statColumns} dataSource={statData} rowKey="id" pagination={false} bordered />
        </Card>
      </div>
    );
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light">
        <div style={{ height: 32, margin: 16, background: '#a9b5c6', color: '#fff', textAlign: 'center', lineHeight: '32px', borderRadius: 6, fontWeight: 'bold' }}>
          CLUB ADMIN
        </div>
        <Menu mode="inline" selectedKeys={[currentTab]} onClick={(e) => setCurrentTab(e.key)}>
          <Menu.Item key="1" icon={<AppstoreOutlined />}>Quản lý CLB</Menu.Item>
          <Menu.Item key="2" icon={<UserAddOutlined />}>Đơn đăng ký</Menu.Item>
          <Menu.Item key="3" icon={<TeamOutlined />}>Thành viên</Menu.Item>
          <Menu.Item key="4" icon={<BarChartOutlined />}>Báo cáo</Menu.Item>
        </Menu>
      </Sider>
      
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Button type="dashed" icon={<HistoryOutlined />} onClick={() => setHistoryDrawerVisible(true)}>
            Lịch sử thao tác
          </Button>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', borderRadius: 8, overflow: 'initial' }}>
          {currentTab === '1' && <ClubManagement />}
          {currentTab === '2' && <ApplicationManagement />}
          {currentTab === '3' && <MemberManagement />}
          {currentTab === '4' && <Dashboard />}
        </Content>
      </Layout>

      <Drawer title="Lịch sử thao tác" placement="right" width={450} onClose={() => setHistoryDrawerVisible(false)} open={historyDrawerVisible}>
        <List
          dataSource={history}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta 
                avatar={<Avatar style={{ backgroundColor: '#1677ff' }} icon={<HistoryOutlined />} />}
                title={<span style={{ fontWeight: 'bold', color: '#8c8c8c' }}>{item.time}</span>} 
                description={<span style={{ color: '#000' }}>{item.desc}</span>} 
              />
            </List.Item>
          )}
        />
      </Drawer>
    </Layout>
  );
}