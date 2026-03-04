import React, { useState, useEffect } from 'react';
import { Layout, Tabs, Button, Table, Modal, Form, Input, Select, DatePicker, Progress, Card, Space, Popconfirm, message, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, CheckCircleOutlined, BookOutlined, HistoryOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

interface StudySession {
  id: number;
  category: string;
  date: string;
  duration: number;
  content: string;
  note?: string;
}

const StudyApp: React.FC = () => {

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : ['Toán', 'Văn', 'Anh', 'Khoa học', 'Công nghệ'];
  });

  const [sessions, setSessions] = useState<StudySession[]>(() => {
    const saved = localStorage.getItem('sessions');
    return saved ? JSON.parse(saved) : [];
  });

  const [goals, setGoals] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('goals');
    return saved ? JSON.parse(saved) : {};
  });


  const [newCategoryName, setNewCategoryName] = useState<string>('');
  
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();


  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
    localStorage.setItem('sessions', JSON.stringify(sessions));
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [categories, sessions, goals]);


  const handleSaveSession = (values: any) => {
    const data = {
      ...values,
      date: values.date.format('YYYY-MM-DD HH:mm'),
      duration: Number(values.duration)
    };

    if (editingId) {
      setSessions(sessions.map((s: StudySession) => s.id === editingId ? { ...data, id: s.id } : s));
      message.success('Đã cập nhật tiến độ!');
    } else {
      setSessions([...sessions, { ...data, id: Date.now() }]);
      message.success('Đã thêm tiến độ mới!');
    }
    handleCancel();
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  const handleAddCategory = (value: string) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      message.warning('Vui lòng nhập tên môn học!');
      return;
    }
    if (categories.includes(trimmedValue)) {
      message.warning('Môn học này đã tồn tại!');
      return;
    }
    setCategories([...categories, trimmedValue]);
    setNewCategoryName(''); 
    message.success('Đã thêm môn học mới');
  };

  // --- LOGIC TÍNH TOÁN ---
  const currentMonth = dayjs().format('YYYY-MM');
  const totalHours = sessions
    .filter((s: StudySession) => s.date.startsWith(currentMonth))
    .reduce((acc: number, curr: StudySession) => acc + curr.duration, 0);
  
  const monthlyGoal = goals[currentMonth] || 0;
  const progressPercent = monthlyGoal > 0 ? Number(((totalHours / monthlyGoal) * 100).toFixed(1)) : 0;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#001529', textAlign: 'center', height: 'auto', padding: '10px 0' }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>QUẢN LÝ TIẾN ĐỘ HỌC TẬP</Title>
      </Header>
      
      <Content style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        <Tabs defaultActiveKey="1">
          <Tabs.TabPane tab={<span><HistoryOutlined /> Tiến độ & Mục tiêu</span>} key="1">
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <Card title={`Mục tiêu tháng ${currentMonth}`}>
                <Space align="center" wrap size={50}>
                  <Progress 
                    type="dashboard" 
                    percent={progressPercent} 
                    strokeColor={progressPercent >= 100 ? '#52c41a' : '#1890ff'} 
                  />
                  <div>
                    <Text strong>Đặt mục tiêu (giờ): </Text>
                    <Input 
                      type="number" 
                      style={{ width: 100, marginLeft: 10 }}
                      value={goals[currentMonth] || ''}
                      onChange={(e) => setGoals({...goals, [currentMonth]: Number(e.target.value)})}
                    />
                    <div style={{ marginTop: 10 }}>
                      <Text>Đã học: <Text strong>{totalHours} giờ</Text> / {monthlyGoal} giờ</Text>
                    </div>
                  </div>
                </Space>
              </Card>

              <Card 
                title="Nhật ký học tập" 
                extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>Thêm buổi học</Button>}
              >
                <Table 
                  dataSource={sessions} 
                  rowKey="id"
                  columns={[
                    { title: 'Môn học', dataIndex: 'category', key: 'category' },
                    { title: 'Thời gian', dataIndex: 'date', key: 'date' },
                    { title: 'Thời lượng (h)', dataIndex: 'duration', key: 'duration' },
                    { 
                      title: 'Hành động', 
                      render: (_: any, record: StudySession) => (
                        <Space>
                          <Button type="link" icon={<EditOutlined />} onClick={() => {
                            setEditingId(record.id);
                            form.setFieldsValue({ ...record, date: dayjs(record.date) });
                            setIsModalOpen(true);
                          }} />
                          <Popconfirm title="Xóa bản ghi này?" onConfirm={() => setSessions(sessions.filter(s => s.id !== record.id))}>
                            <Button type="link" danger icon={<DeleteOutlined />} />
                          </Popconfirm>
                        </Space>
                      ) 
                    },
                  ]}
                />
              </Card>
            </Space>
          </Tabs.TabPane>

       
          <Tabs.TabPane tab={<span><BookOutlined /> Danh mục môn học</span>} key="2">
            <Card title="Cài đặt môn học">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Input.Search
                  placeholder="Nhập tên môn học mới..."
                  enterButton="Thêm môn học"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onSearch={handleAddCategory}
                />
                <Table 
                  style={{ marginTop: 20 }}
                  dataSource={categories.map((c: string) => ({ name: c }))}
                  rowKey="name"
                  columns={[
                    { title: 'Tên môn học', dataIndex: 'name', key: 'name' },
                    { 
                      render: (_: any, record: { name: string }) => (
                        <Popconfirm title="Xóa môn này?" onConfirm={() => setCategories(categories.filter(c => c !== record.name))}>
                          <Button type="link" danger icon={<DeleteOutlined />}>Xóa</Button>
                        </Popconfirm>
                      ) 
                    }
                  ]}
                />
              </Space>
            </Card>
          </Tabs.TabPane>
        </Tabs>
      </Content>

      <Modal 
        title={editingId ? "Cập nhật buổi học" : "Thêm buổi học mới"} 
        visible={isModalOpen} 
        onCancel={handleCancel}
        onOk={() => form.submit()}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSaveSession}>
          <Form.Item name="category" label="Môn học" rules={[{ required: true }]}>
            <Select placeholder="Chọn môn học">
              {categories.map((c: string) => <Select.Option key={c} value={c}>{c}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="date" label="Ngày giờ học" rules={[{ required: true }]}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="duration" label="Thời lượng (giờ)" rules={[{ required: true }]}>
            <Input type="number" min={0.1} />
          </Form.Item>
          <Form.Item name="content" label="Nội dung đã học" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default StudyApp;