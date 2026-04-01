import { useState } from 'react';
import { Tabs, Table, Button, Modal, Form, Select, DatePicker, Card, Statistic, Row, Col, Tag, message, Input, Space, Popconfirm, Rate } from 'antd';
import type { Dayjs } from 'dayjs';

const { Option } = Select;
const { TabPane } = Tabs;

interface Service { id: number; name: string; price: number; duration: number; }
interface Staff { id: number; name: string; schedule: string; limit: number; rating: number; }
interface Appointment { id: number; customer: string; serviceId: number; staffId: number; time: string; status: string; }

interface Review { id: number; appId: number; customer: string; staffId: number; rating: number; comment: string; reply: string; }

export default function BookingApp() {
  const [services] = useState<Service[]>([
    { id: 1, name: 'Cắt tóc nam', price: 50000, duration: 60 },
    { id: 2, name: 'Spa chăm sóc da', price: 200000, duration: 90 },
    { id: 3, name: 'Khám Bệnh', price: 150000, duration: 60 },
  ]);
  

  const [staff, setStaff] = useState<Staff[]>([
    { id: 1, name: 'Ngô Thành Đạt', schedule: '8h-17h', limit: 20, rating: 4.6 },
    { id: 2, name: 'Mai Linh', schedule: '8h-17h', limit: 10, rating: 4.9 },
    { id: 3, name: 'Đặng Minh Châu', schedule: '8h-17h', limit: 10, rating: 4.9 },
  ]);
  const [appointments, setAppointments] = useState<Appointment[]>([
    { id: 1, customer: 'Bách', serviceId: 1, staffId: 1, time: '2023-11-01 10:00', status: 'Hoàn thành' },
  ]);
  const [reviews, setReviews] = useState<Review[]>([
    { id: 1, appId: 1, customer: 'Bách', staffId: 1, rating: 5, comment: 'Rất nhiệt tình!', reply: '' },
  ]);

  
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isStaffModalVisible, setIsStaffModalVisible] = useState<boolean>(false);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState<boolean>(false);
  
  const [editingStaffId, setEditingStaffId] = useState<number | null>(null);
  const [reviewingApp, setReviewingApp] = useState<Appointment | null>(null);

  const [form] = Form.useForm();
  const [staffForm] = Form.useForm();
  const [reviewForm] = Form.useForm();

  const handleBook = (values: { customer: string; serviceId: number; staffId: number; time: Dayjs }) => {
    const timeStr = values.time.format('YYYY-MM-DD HH:mm');
    const isConflict = appointments.some(app => app.staffId === values.staffId && app.time === timeStr && app.status !== 'Hủy');
    
    if (isConflict) return message.error('Nhân viên đã có lịch hẹn vào giờ này!');
    
    const dailyAppointments = appointments.filter(app => app.staffId === values.staffId && app.time.startsWith(values.time.format('YYYY-MM-DD')));
    const staffInfo = staff.find(s => s.id === values.staffId);
    
    if (!staffInfo) return message.error('Lỗi: Không tìm thấy thông tin nhân viên!');
    if (dailyAppointments.length >= staffInfo.limit) return message.error('Nhân viên này đã đạt giới hạn phục vụ trong ngày!');

    const newApp: Appointment = {
      id: Date.now(), customer: values.customer, serviceId: values.serviceId, staffId: values.staffId, time: timeStr, status: 'Chờ duyệt',
    };
    setAppointments([...appointments, newApp]);
    message.success('Đặt lịch thành công!');
    setIsModalVisible(false);
    form.resetFields();
  };

  const updateStatus = (id: number, newStatus: string) => {
    setAppointments(appointments.map(app => app.id === id ? { ...app, status: newStatus } : app));
    message.success(`Đã cập nhật trạng thái thành: ${newStatus}`);
  };


  const openStaffModal = (staffRecord?: Staff) => {
    if (staffRecord) {
      setEditingStaffId(staffRecord.id);
      staffForm.setFieldsValue(staffRecord);
    } else {
      setEditingStaffId(null);
      staffForm.resetFields();
    }
    setIsStaffModalVisible(true);
  };

  const handleSaveStaff = (values: any) => {
    if (editingStaffId) {
      setStaff(staff.map(s => s.id === editingStaffId ? { ...s, ...values, limit: Number(values.limit) } : s));
      message.success('Cập nhật nhân viên thành công!');
    } else {
      const newStaff: Staff = { id: Date.now(), rating: 5.0, limit: Number(values.limit), ...values };
      setStaff([...staff, newStaff]);
      message.success('Thêm nhân viên mới thành công!');
    }
    setIsStaffModalVisible(false);
  };

  const handleDeleteStaff = (id: number) => {
    setStaff(staff.filter(s => s.id !== id));
    message.success('Đã xóa nhân viên!');
  };


  const openReviewModal = (app: Appointment) => {
    setReviewingApp(app);
    setIsReviewModalVisible(true);
  };

  const handleSubmitReview = (values: { rating: number; comment: string }) => {
    if (!reviewingApp) return;
    const newReview: Review = {
      id: Date.now(), appId: reviewingApp.id, customer: reviewingApp.customer,
      staffId: reviewingApp.staffId, rating: values.rating, comment: values.comment, reply: ''
    };
    
    const updatedReviews = [...reviews, newReview];
    setReviews(updatedReviews);


    const staffReviews = updatedReviews.filter(r => r.staffId === reviewingApp.staffId);
    const avgRating = staffReviews.reduce((sum, r) => sum + r.rating, 0) / staffReviews.length;
    
    setStaff(staff.map(s => s.id === reviewingApp.staffId ? { ...s, rating: Number(avgRating.toFixed(1)) } : s));

    message.success('Cảm ơn bạn đã đánh giá!');
    setIsReviewModalVisible(false);
    reviewForm.resetFields();
  };

  const handleReplyReview = (reviewId: number, replyText: string) => {
    if (!replyText.trim()) return;
    setReviews(reviews.map(r => r.id === reviewId ? { ...r, reply: replyText } : r));
    message.success('Đã gửi phản hồi!');
  };


  const appColumns = [
    { title: 'Khách hàng', dataIndex: 'customer' },
    { title: 'Dịch vụ', render: (_: any, r: Appointment) => services.find(s => s.id === r.serviceId)?.name },
    { title: 'Nhân viên', render: (_: any, r: Appointment) => staff.find(s => s.id === r.staffId)?.name },
    { title: 'Thời gian', dataIndex: 'time' },
    { title: 'Trạng thái', render: (_: any, r: Appointment) => (
        <Select value={r.status} onChange={(val: string) => updateStatus(r.id, val)} style={{ width: 120 }}>
          {['Chờ duyệt', 'Xác nhận', 'Hoàn thành', 'Hủy'].map(s => <Option key={s} value={s}>{s}</Option>)}
        </Select>
      )
    },
    { title: 'Hành động', render: (_: any, r: Appointment) => {
        const isReviewed = reviews.some(rev => rev.appId === r.id);
        return (r.status === 'Hoàn thành' && !isReviewed) ? (
          <Button size="small" type="primary" onClick={() => openReviewModal(r)}>Đánh giá</Button>
        ) : isReviewed ? <Tag color="green">Đã đánh giá</Tag> : null;
      }
    }
  ];

  const staffColumns = [
    { title: 'Tên nhân viên', dataIndex: 'name' },
    { title: 'Lịch làm việc', dataIndex: 'schedule' },
    { title: 'Giới hạn/ngày', dataIndex: 'limit' },
    { title: 'Đánh giá (⭐)', render: (_: any, r: Staff) => <Tag color="gold">{r.rating} ⭐</Tag> },
    { title: 'Hành động', render: (_: any, r: Staff) => (
        <Space>
          <Button size="small" onClick={() => openStaffModal(r)}>Sửa</Button>
          <Popconfirm title="Xóa nhân viên này?" onConfirm={() => handleDeleteStaff(r.id)} okText="Xóa" cancelText="Hủy">
            <Button size="small" danger>Xóa</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const reviewColumns = [
    { title: 'Khách hàng', dataIndex: 'customer' },
    { title: 'Nhân viên', render: (_: any, r: Review) => staff.find(s => s.id === r.staffId)?.name },
    { title: 'Điểm', render: (_: any, r: Review) => <Rate disabled defaultValue={r.rating} style={{ fontSize: 14 }} /> },
    { title: 'Nhận xét', dataIndex: 'comment' },
    { title: 'Phản hồi', dataIndex: 'reply', render: (text: string, r: Review) => text ? (
        <i>"{text}"</i>
      ) : (
        <Input.Search placeholder="Nhập phản hồi..." enterButton="Gửi" onSearch={(val) => handleReplyReview(r.id, val)} />
      )
    },
  ];

  const totalRevenue = appointments
    .filter(a => a.status === 'Hoàn thành')
    .reduce((sum, app) => sum + (services.find(s => s.id === app.serviceId)?.price || 0), 0);
  const completedApps = appointments.filter(a => a.status === 'Hoàn thành').length;

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <h2>Hệ thống Quản lý Dịch vụ & Đặt lịch</h2>

      <Tabs defaultActiveKey="1">
        <TabPane tab="Quản lý Lịch hẹn" key="1">
          <Button type="primary" onClick={() => setIsModalVisible(true)} style={{ marginBottom: 16 }}>+ Đặt lịch mới</Button>
          <Table dataSource={appointments} columns={appColumns} rowKey="id" pagination={{ pageSize: 5 }} />
        </TabPane>

        <TabPane tab="Nhân viên & Dịch vụ" key="2">
          <Row gutter={16}>
            <Col span={14}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h4 style={{ margin: 0 }}>Danh sách Nhân viên</h4>
                <Button type="dashed" onClick={() => openStaffModal()}>+ Thêm nhân viên</Button>
              </div>
              <Table dataSource={staff} columns={staffColumns} rowKey="id" pagination={false} size="small" />
            </Col>
            <Col span={10}>
              <h4 style={{ marginBottom: 16 }}>Danh sách Dịch vụ</h4>
              <Table dataSource={services} rowKey="id" pagination={false} size="small" columns={[
                { title: 'Tên DV', dataIndex: 'name' },
                { title: 'Giá (VND)', dataIndex: 'price' },
                { title: 'TG (phút)', dataIndex: 'duration' }
              ]} />
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="Đánh giá & Phản hồi" key="3">
          <Table dataSource={reviews} columns={reviewColumns} rowKey="id" pagination={{ pageSize: 5 }} />
        </TabPane>

        <TabPane tab="Thống kê & Báo cáo" key="4">
          <Row gutter={16} style={{ marginTop: 20 }}>
            <Col span={8}><Card><Statistic title="Tổng số lịch đã lên" value={appointments.length} /></Card></Col>
            <Col span={8}><Card><Statistic title="Lịch hẹn hoàn thành" value={completedApps} valueStyle={{ color: '#3f8600' }} /></Card></Col>
            <Col span={8}><Card><Statistic title="Doanh thu dự kiến (VND)" value={totalRevenue} suffix="₫" valueStyle={{ color: '#cf1322' }}/></Card></Col>
          </Row>
        </TabPane>
      </Tabs>

      {/* MODAL ĐẶT LỊCH */}
      <Modal title="Tạo Lịch Hẹn Mới" visible={isModalVisible} onCancel={() => setIsModalVisible(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleBook}>
          <Form.Item name="customer" label="Tên khách hàng" rules={[{ required: true }]}><Input placeholder="Nhập tên khách hàng" /></Form.Item>
          <Form.Item name="serviceId" label="Dịch vụ" rules={[{ required: true }]}>
            <Select placeholder="Chọn dịch vụ">{services.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="staffId" label="Nhân viên" rules={[{ required: true }]}>
            <Select placeholder="Chọn nhân viên">{staff.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="time" label="Giờ hẹn" rules={[{ required: true }]}><DatePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>

      <Modal title={editingStaffId ? "Sửa Nhân Viên" : "Thêm Nhân Viên"} visible={isStaffModalVisible} onCancel={() => setIsStaffModalVisible(false)} onOk={() => staffForm.submit()}>
        <Form form={staffForm} layout="vertical" onFinish={handleSaveStaff}>
          <Form.Item name="name" label="Tên nhân viên" rules={[{ required: true }]}><Input placeholder="Nhập tên" /></Form.Item>
          <Form.Item name="schedule" label="Lịch làm việc (VD: 8h-17h)" rules={[{ required: true }]}><Input placeholder="Nhập lịch làm việc" /></Form.Item>
          <Form.Item name="limit" label="Giới hạn khách/ngày" rules={[{ required: true }]}><Input type="number" placeholder=" " /></Form.Item>
        </Form>
      </Modal>

      <Modal title="Đánh giá dịch vụ" visible={isReviewModalVisible} onCancel={() => setIsReviewModalVisible(false)} onOk={() => reviewForm.submit()}>
        <Form form={reviewForm} layout="vertical" onFinish={handleSubmitReview}>
          <Form.Item name="rating" label="Điểm đánh giá" rules={[{ required: true, message: 'Vui lòng chọn số sao' }]}>
            <Rate />
          </Form.Item>
          <Form.Item name="comment" label="Nhận xét" rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="Nhập nhận xét của bạn về dịch vụ/nhân viên..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}