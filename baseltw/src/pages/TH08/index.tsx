import { useState, useMemo } from 'react';
import { 
  Layout, Menu, Card, Row, Col, Statistic, Table, Tag, Button, Modal, 
  Form, Input, Select, DatePicker, Popconfirm, Timeline, Drawer, Progress, 
  Segmented, InputNumber, Space, Typography, message 
} from 'antd';
import { 
  DashboardOutlined, CalendarOutlined, HeartOutlined, 
  TrophyOutlined, BookOutlined, PlusOutlined, DeleteOutlined, EditOutlined, EyeOutlined 
} from '@ant-design/icons';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);

const { Header, Content, Sider } = Layout;
const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

interface Workout {
  id: number;
  date: string;
  type: string;
  duration: number;
  calories: number;
  notes: string;
  status: string;
}

interface Metric {
  id: number;
  date: string;
  weight: number;
  height: number;
  heartRate: number;
  sleep: number;
}

interface Goal {
  id: number;
  name: string;
  type: string;
  target: number;
  current: number;
  deadline: string;
  status: string;
}

interface Exercise {
  id: number;
  name: string;
  muscle: string;
  difficulty: string;
  desc: string;
  caloriesHr: number;
}

export default function FitnessApp() {
  const [activeTab, setActiveTab] = useState<string>('1');
  const [workouts, setWorkouts] = useState<Workout[]>([
    { id: 1, date: '2026-04-25', type: 'Cardio', duration: 45, calories: 400, notes: 'Chạy bộ', status: 'Hoàn thành' },
    { id: 2, date: '2026-04-28', type: 'Strength', duration: 60, calories: 350, notes: 'Tập ngực', status: 'Hoàn thành' },
  ]);
  const [metrics, setMetrics] = useState<Metric[]>([
    { id: 1, date: '2026-04-25', weight: 70, height: 175, heartRate: 65, sleep: 7.5 },
    { id: 2, date: '2026-04-28', weight: 69.2, height: 175, heartRate: 62, sleep: 8 },
  ]);
  const [goals, setGoals] = useState<Goal[]>([
    { id: 1, name: 'Giảm mỡ bụng', type: 'Giảm cân', target: 65, current: 69.2, deadline: '2026-06-01', status: 'Đang thực hiện' },
  ]);
  const [exercises, setExercises] = useState<Exercise[]>([
    { id: 1, name: 'Push Up', muscle: 'Chest', difficulty: 'Dễ', desc: 'Hít đất cơ bản giúp phát triển cơ ngực và tay sau. Thực hiện 3 hiệp, mỗi hiệp 15 lần.', caloriesHr: 300 },
    { id: 2, name: 'Squat', muscle: 'Legs', difficulty: 'Trung bình', desc: 'Bài tập phần thân dưới, tác động vào đùi và mông. Giữ lưng thẳng khi hạ người.', caloriesHr: 400 },
  ]);

  // ================= 1. DASHBOARD =================
  const renderDashboard = () => {
    const totalWorkouts = workouts.filter(w => dayjs(w.date).month() === dayjs().month()).length;
    const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    
    const barData = [
      { name: 'Tuần 1', workouts: 2 }, { name: 'Tuần 2', workouts: 4 },
      { name: 'Tuần 3', workouts: 3 }, { name: 'Tuần 4', workouts: totalWorkouts },
    ];
    const lineData = [...metrics].sort((a, b) => dayjs(a.date).unix() - dayjs(b.date).unix());

    return (
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Row gutter={16}>
          <Col span={6}><Card><Statistic title="Tổng buổi tập (Tháng)" value={totalWorkouts} /></Card></Col>
          <Col span={6}><Card><Statistic title="Tổng calo đã đốt" value={totalCalories} suffix="kcal" /></Card></Col>
          <Col span={6}><Card><Statistic title="Streak hiện tại" value={3} suffix="ngày" /></Card></Col>
          <Col span={6}><Card><Statistic title="Mục tiêu hoàn thành" value={goals.length ? Math.round((goals[0].current / goals[0].target) * 100) : 0} suffix="%" /></Card></Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Card title="Số buổi tập theo tuần">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="workouts" fill="#1890ff" /></BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Biểu đồ cân nặng">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={lineData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis domain={['auto', 'auto']} /><Tooltip /><Line type="monotone" dataKey="weight" stroke="#52c41a" strokeWidth={2} /></LineChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>
        <Card title="5 buổi tập gần nhất">
          <Timeline>
            {[...workouts].sort((a, b) => dayjs(b.date).unix() - dayjs(a.date).unix()).slice(0, 5).map(w => (
              <Timeline.Item key={w.id} color={w.status === 'Hoàn thành' ? 'green' : 'red'}>
                <strong>{w.date}</strong> - {w.type} ({w.duration} phút) - {w.calories} kcal
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      </Space>
    );
  };

  // ================= 2. NHẬT KÝ TẬP LUYỆN =================
  const [workoutForm] = Form.useForm();
  const [isWorkoutModal, setIsWorkoutModal] = useState<boolean>(false);
  const [editingWorkoutId, setEditingWorkoutId] = useState<number | null>(null);
  const [woSearch, setWoSearch] = useState<string>('');
  const [woTypeFilter, setWoTypeFilter] = useState<string>('All');
  const [woDateRange, setWoDateRange] = useState<any>(null);

  const filteredWorkouts = useMemo(() => {
    return workouts.filter(w => {
      const matchSearch = w.notes?.toLowerCase().includes(woSearch.toLowerCase()) || w.type.toLowerCase().includes(woSearch.toLowerCase());
      const matchType = woTypeFilter === 'All' || w.type === woTypeFilter;
      const matchDate = !woDateRange ? true : dayjs(w.date).isBetween(woDateRange[0], woDateRange[1], 'day', '[]');
      return matchSearch && matchType && matchDate;
    });
  }, [workouts, woSearch, woTypeFilter, woDateRange]);

  const handleSaveWorkout = (vals: any) => {
    const payload = { ...vals, date: vals.date.format('YYYY-MM-DD') };
    if (editingWorkoutId) {
      setWorkouts(workouts.map(w => w.id === editingWorkoutId ? { ...payload, id: w.id } : w));
    } else {
      setWorkouts([...workouts, { ...payload, id: Date.now() }]);
    }
    setIsWorkoutModal(false);
    message.success('Đã lưu buổi tập!');
  };

  const renderWorkoutLog = () => (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Row justify="space-between">
        <Space>
          <Input.Search placeholder="Tìm theo ghi chú/loại" onSearch={setWoSearch} onChange={e => setWoSearch(e.target.value)} style={{ width: 200 }} />
          <Select value={woTypeFilter} onChange={setWoTypeFilter} style={{ width: 120 }} options={[{ value: 'All', label: 'Tất cả' }, { value: 'Cardio', label: 'Cardio' }, { value: 'Strength', label: 'Strength' }, { value: 'Yoga', label: 'Yoga' }, { value: 'HIIT', label: 'HIIT' }, { value: 'Other', label: 'Khác' }]} />
          <RangePicker onChange={setWoDateRange} />
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { workoutForm.resetFields(); setEditingWorkoutId(null); setIsWorkoutModal(true); }}>Thêm buổi tập</Button>
      </Row>
      <Table 
        dataSource={filteredWorkouts} rowKey="id"
        columns={[
          { title: 'Ngày', dataIndex: 'date' },
          { title: 'Loại', dataIndex: 'type', render: (t: string) => <Tag color="blue">{t}</Tag> },
          { title: 'Thời lượng (p)', dataIndex: 'duration' },
          { title: 'Calo', dataIndex: 'calories' },
          { title: 'Ghi chú', dataIndex: 'notes' },
          { title: 'Trạng thái', dataIndex: 'status', render: (s: string) => <Tag color={s === 'Hoàn thành' ? 'success' : 'error'}>{s}</Tag> },
          {
            title: 'Hành động',
            render: (_: any, r: Workout) => (
              <Space>
                <Button icon={<EditOutlined />} onClick={() => { workoutForm.setFieldsValue({ ...r, date: dayjs(r.date) }); setEditingWorkoutId(r.id); setIsWorkoutModal(true); }} />
                <Popconfirm title="Xóa buổi tập?" onConfirm={() => setWorkouts(workouts.filter(w => w.id !== r.id))}><Button danger icon={<DeleteOutlined />} /></Popconfirm>
              </Space>
            )
          }
        ]} 
      />
      <Modal title={editingWorkoutId ? "Sửa buổi tập" : "Thêm buổi tập"} visible={isWorkoutModal} onCancel={() => setIsWorkoutModal(false)} onOk={() => workoutForm.submit()}>
        <Form form={workoutForm} layout="vertical" onFinish={handleSaveWorkout}>
          <Form.Item name="date" label="Ngày tập" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }}/></Form.Item>
          <Form.Item name="type" label="Loại" rules={[{ required: true }]}><Select options={[{ value: 'Cardio', label: 'Cardio' }, { value: 'Strength', label: 'Strength' }, { value: 'Yoga', label: 'Yoga' }, { value: 'HIIT', label: 'HIIT' }, { value: 'Other', label: 'Other' }]} /></Form.Item>
          <Form.Item name="duration" label="Thời lượng (phút)"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="calories" label="Calo đốt (kcal)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}><Select options={[{ value: 'Hoàn thành', label: 'Hoàn thành' }, { value: 'Bỏ lỡ', label: 'Bỏ lỡ' }]} /></Form.Item>
          <Form.Item name="notes" label="Ghi chú"><Input.TextArea /></Form.Item>
        </Form>
      </Modal>
    </Space>
  );

  // ================= 3. NHẬT KÝ CHỈ SỐ =================
  const [metricForm] = Form.useForm();
  const [isMetricModal, setIsMetricModal] = useState<boolean>(false);
  const [editingMetricId, setEditingMetricId] = useState<number | null>(null);

  const handleSaveMetric = (vals: any) => {
    const payload = { ...vals, date: vals.date.format('YYYY-MM-DD') };
    if (editingMetricId) setMetrics(metrics.map(m => m.id === editingMetricId ? { ...payload, id: m.id } : m));
    else setMetrics([...metrics, { ...payload, id: Date.now() }]);
    setIsMetricModal(false);
  };

  const getBMITag = (w: number, h: number) => {
    const bmi = (w / Math.pow(h / 100, 2)).toFixed(1);
    const numBmi = parseFloat(bmi);
    if (numBmi < 18.5) return <Tag color="blue">{bmi} - Thiếu cân</Tag>;
    if (numBmi <= 24.9) return <Tag color="green">{bmi} - Bình thường</Tag>;
    if (numBmi <= 29.9) return <Tag color="gold">{bmi} - Thừa cân</Tag>;
    return <Tag color="red">{bmi} - Béo phì</Tag>;
  };

  const renderMetricsLog = () => (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Row justify="end"><Button type="primary" icon={<PlusOutlined />} onClick={() => { metricForm.resetFields(); setEditingMetricId(null); setIsMetricModal(true); }}>Thêm chỉ số</Button></Row>
      <Table 
        dataSource={metrics} rowKey="id"
        columns={[
          { title: 'Ngày', dataIndex: 'date' },
          { title: 'Cân nặng (kg)', dataIndex: 'weight' },
          { title: 'Chiều cao (cm)', dataIndex: 'height' },
          { title: 'BMI', render: (_: any, r: Metric) => getBMITag(r.weight, r.height) },
          { title: 'Nhịp tim (bpm)', dataIndex: 'heartRate' },
          { title: 'Giờ ngủ', dataIndex: 'sleep' },
          {
            title: 'Hành động',
            render: (_: any, r: Metric) => (
              <Space>
                <Button icon={<EditOutlined />} onClick={() => { metricForm.setFieldsValue({ ...r, date: dayjs(r.date) }); setEditingMetricId(r.id); setIsMetricModal(true); }} />
                <Popconfirm title="Xóa?" onConfirm={() => setMetrics(metrics.filter(m => m.id !== r.id))}><Button danger icon={<DeleteOutlined />} /></Popconfirm>
              </Space>
            )
          }
        ]} 
      />
      {/* Đổi open thành visible ở dòng dưới */}
      <Modal title={editingMetricId ? "Sửa chỉ số" : "Thêm chỉ số"} visible={isMetricModal} onCancel={() => setIsMetricModal(false)} onOk={() => metricForm.submit()}>
        <Form form={metricForm} layout="vertical" onFinish={handleSaveMetric}>
          <Form.Item name="date" label="Ngày" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }}/></Form.Item>
          <Form.Item name="weight" label="Cân nặng (kg)"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="height" label="Chiều cao (cm)"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="heartRate" label="Nhịp tim nghỉ (bpm)"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="sleep" label="Giờ ngủ"><InputNumber style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </Space>
  );

  // ================= 4. QUẢN LÝ MỤC TIÊU =================
  const [isGoalDrawer, setIsGoalDrawer] = useState<boolean>(false);
  const [goalFilter, setGoalFilter] = useState<string>('Tất cả');
  const [goalForm] = Form.useForm();

  const handleSaveGoal = (vals: any) => {
    setGoals([...goals, { ...vals, id: Date.now(), deadline: vals.deadline.format('YYYY-MM-DD'), current: 0, status: 'Đang thực hiện' }]);
    setIsGoalDrawer(false);
    goalForm.resetFields();
  };

  const renderGoals = () => {
    const filteredGoals = goalFilter === 'Tất cả' ? goals : goals.filter(g => g.status === goalFilter);
    return (
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Row justify="space-between">
          <Segmented options={['Tất cả', 'Đang thực hiện', 'Đã đạt', 'Đã hủy']} value={goalFilter} onChange={(val) => setGoalFilter(val.toString())} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsGoalDrawer(true)}>Thêm mục tiêu</Button>
        </Row>
        <Row gutter={[16, 16]}>
          {filteredGoals.map(goal => {
            const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
            return (
              <Col span={8} key={goal.id}>
                <Card title={goal.name} extra={<Tag color="purple">{goal.type}</Tag>}
                  actions={[<Popconfirm title="Xóa?" onConfirm={() => setGoals(goals.filter(g => g.id !== goal.id))}><DeleteOutlined style={{ color: 'red' }} /></Popconfirm>]}
                >
                  <Progress percent={pct} status={pct >= 100 ? "success" : "active"} />
                  <Space style={{ marginTop: 16 }}>
                    <Text>Hiện tại:</Text>
                    <InputNumber value={goal.current} onChange={(val: number | null) => {
                      const numericVal = val ?? 0;
                      setGoals(goals.map(g => g.id === goal.id ? { ...g, current: numericVal, status: numericVal >= goal.target ? 'Đã đạt' : g.status } : g));
                    }} />
                    <Text>/ {goal.target}</Text>
                  </Space>
                  <div style={{ marginTop: 8 }}><Text type="secondary">Deadline: {goal.deadline} | Trạng thái: {goal.status}</Text></div>
                </Card>
              </Col>
            );
          })}
        </Row>
        {/* Đổi open thành visible ở dòng dưới */}
        <Drawer title="Thêm mục tiêu" placement="right" onClose={() => setIsGoalDrawer(false)} visible={isGoalDrawer}>
          <Form form={goalForm} layout="vertical" onFinish={handleSaveGoal}>
            <Form.Item name="name" label="Tên mục tiêu" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="type" label="Loại"><Select options={[{ value: 'Giảm cân', label: 'Giảm cân' }, { value: 'Tăng cơ', label: 'Tăng cơ' }, { value: 'Cải thiện sức bền', label: 'Sức bền' }, { value: 'Khác', label: 'Khác' }]} /></Form.Item>
            <Form.Item name="target" label="Giá trị đích" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="deadline" label="Deadline" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }}/></Form.Item>
            <Button type="primary" htmlType="submit" block>Lưu mục tiêu</Button>
          </Form>
        </Drawer>
      </Space>
    );
  };

  // ================= 5. THƯ VIỆN BÀI TẬP =================
  const [exSearch, setExSearch] = useState<string>('');
  const [exMuscle, setExMuscle] = useState<string>('All');
  const [exDiff, setExDiff] = useState<string>('All');
  const [isExModal, setIsExModal] = useState<boolean>(false);
  const [exForm] = Form.useForm();
  const [editingExId, setEditingExId] = useState<number | null>(null);

  const handleSaveEx = (vals: any) => {
    if (editingExId) setExercises(exercises.map(e => e.id === editingExId ? { ...vals, id: e.id } : e));
    else setExercises([...exercises, { ...vals, id: Date.now() }]);
    setIsExModal(false);
  };

  const filteredExercises = useMemo(() => {
    return exercises.filter(e => {
      const matchSearch = e.name.toLowerCase().includes(exSearch.toLowerCase());
      const matchMuscle = exMuscle === 'All' || e.muscle === exMuscle;
      const matchDiff = exDiff === 'All' || e.difficulty === exDiff;
      return matchSearch && matchMuscle && matchDiff;
    });
  }, [exercises, exSearch, exMuscle, exDiff]);

  const renderLibrary = () => (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Row justify="space-between">
        <Space>
          <Input.Search placeholder="Tìm bài tập..." onSearch={setExSearch} onChange={e => setExSearch(e.target.value)} style={{ width: 200 }} />
          <Select value={exMuscle} onChange={setExMuscle} style={{ width: 140 }} options={[{ value: 'All', label: 'Tất cả nhóm cơ' }, { value: 'Chest', label: 'Ngực' }, { value: 'Back', label: 'Lưng' }, { value: 'Legs', label: 'Chân' }, { value: 'Shoulders', label: 'Vai' }, { value: 'Arms', label: 'Tay' }, { value: 'Core', label: 'Core' }, { value: 'Full Body', label: 'Toàn thân' }]} />
          <Select value={exDiff} onChange={setExDiff} style={{ width: 120 }} options={[{ value: 'All', label: 'Mọi độ khó' }, { value: 'Dễ', label: 'Dễ' }, { value: 'Trung bình', label: 'Trung bình' }, { value: 'Khó', label: 'Khó' }]} />
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { exForm.resetFields(); setEditingExId(null); setIsExModal(true); }}>Thêm bài tập</Button>
      </Row>
      <Row gutter={[16, 16]}>
        {filteredExercises.map(ex => (
          <Col xs={24} sm={12} md={8} key={ex.id}>
            <Card 
              title={ex.name} 
              extra={<Tag color={ex.difficulty === 'Dễ' ? 'green' : ex.difficulty === 'Trung bình' ? 'orange' : 'red'}>{ex.difficulty}</Tag>}
              actions={[
                <EyeOutlined key="view" onClick={() => Modal.info({ title: ex.name, content: <Paragraph>{ex.desc}</Paragraph> })} />,
                <EditOutlined key="edit" onClick={() => { exForm.setFieldsValue(ex); setEditingExId(ex.id); setIsExModal(true); }} />,
                <Popconfirm title="Xóa bài tập này?" onConfirm={() => setExercises(exercises.filter(e => e.id !== ex.id))}><DeleteOutlined style={{ color: 'red' }} key="delete" /></Popconfirm>
              ]}
            >
              <p><strong>Nhóm cơ:</strong> {ex.muscle}</p>
              <p><strong>Calo đốt/h:</strong> {ex.caloriesHr} kcal</p>
              <Paragraph ellipsis={{ rows: 2 }}>{ex.desc}</Paragraph>
            </Card>
          </Col>
        ))}
      </Row>
      {/* Đổi open thành visible ở dòng dưới */}
      <Modal title={editingExId ? "Sửa bài tập" : "Thêm bài tập"} visible={isExModal} onCancel={() => setIsExModal(false)} onOk={() => exForm.submit()}>
        <Form form={exForm} layout="vertical" onFinish={handleSaveEx}>
          <Form.Item name="name" label="Tên bài tập" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="muscle" label="Nhóm cơ"><Select options={[{ value: 'Chest', label: 'Chest' }, { value: 'Back', label: 'Back' }, { value: 'Legs', label: 'Legs' }, { value: 'Shoulders', label: 'Shoulders' }, { value: 'Arms', label: 'Arms' }, { value: 'Core', label: 'Core' }, { value: 'Full Body', label: 'Full Body' }]} /></Form.Item>
          <Form.Item name="difficulty" label="Độ khó"><Select options={[{ value: 'Dễ', label: 'Dễ' }, { value: 'Trung bình', label: 'Trung bình' }, { value: 'Khó', label: 'Khó' }]} /></Form.Item>
          <Form.Item name="caloriesHr" label="Calo đốt trung bình/giờ"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="desc" label="Mô tả & Hướng dẫn"><Input.TextArea rows={4} /></Form.Item>
        </Form>
      </Modal>
    </Space>
  );

  // ================= MAIN LAYOUT =================
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" width={250}>
        <div style={{ padding: '20px', textAlign: 'center', fontSize: '22px', fontWeight: 'bold', color: '#1890ff' }}>FitTracker Pro</div>
        <Menu mode="inline" selectedKeys={[activeTab]} onClick={(e) => setActiveTab(e.key)} items={[
          { key: '1', icon: <DashboardOutlined />, label: 'Dashboard' },
          { key: '2', icon: <CalendarOutlined />, label: 'Nhật ký tập luyện' },
          { key: '3', icon: <HeartOutlined />, label: 'Chỉ số sức khỏe' },
          { key: '4', icon: <TrophyOutlined />, label: 'Quản lý mục tiêu' },
          { key: '5', icon: <BookOutlined />, label: 'Thư viện bài tập' }
        ]} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px' }}>
          <Title level={4} style={{ margin: '16px 0' }}>Hệ thống Quản lý Sức khỏe Toàn diện</Title>
        </Header>
        <Content style={{ margin: '24px', padding: 24, background: '#fff', borderRadius: 8 }}>
          {activeTab === '1' && renderDashboard()}
          {activeTab === '2' && renderWorkoutLog()}
          {activeTab === '3' && renderMetricsLog()}
          {activeTab === '4' && renderGoals()}
          {activeTab === '5' && renderLibrary()}
        </Content>
      </Layout>
    </Layout>
  );
}