import React, { useState, useEffect } from 'react';
import { Layout, Menu, Card, Row, Col, Statistic, Table, Button, Modal, Form, Input, Select, DatePicker, Tag, Space, Popconfirm, message } from 'antd';
import { AppstoreOutlined, ProjectOutlined, UnorderedListOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import moment from 'moment';
import 'antd/dist/antd.css';

const { Header, Content } = Layout;
const { Option } = Select;
const { Search } = Input;

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  deadline?: string | null;
  tags?: string[];
}

const STATUSES: Record<string, string> = {
  TODO: 'Cần làm',
  IN_PROGRESS: 'Đang làm',
  DONE: 'Hoàn thành',
};

const PRIORITIES: Record<string, { label: string; color: string }> = {
  HIGH: { label: 'Cao', color: 'red' },
  MEDIUM: { label: 'Trung bình', color: 'orange' },
  LOW: { label: 'Thấp', color: 'green' },
};

export default function TaskApp() {
  // 1. CHỨC NĂNG: LOAD LẠI KHI REFRESH TRANG (Lazy Initialization)
  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem('kanban_tasks_v2');
    if (savedTasks) {
      try {
        return JSON.parse(savedTasks);
      } catch (error) {
        console.error("Lỗi khi parse dữ liệu từ localStorage", error);
        return [];
      }
    }
    return [];
  });

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [form] = Form.useForm();

  // 2. CHỨC NĂNG: LƯU DỮ LIỆU XUỐNG LOCALSTORAGE
  useEffect(() => {
    localStorage.setItem('kanban_tasks_v2', JSON.stringify(tasks));
  }, [tasks]);

  const handleOpenModal = (task: Task | null = null) => {
    setEditingTask(task);
    if (task) {
      form.setFieldsValue({
        ...task,
        deadline: task.deadline ? moment(task.deadline) : null,
      });
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleSaveTask = () => {
    form.validateFields().then((values: any) => {
      const taskData: Task = {
        ...values,
        id: editingTask ? editingTask.id : Date.now().toString(),
        status: editingTask ? editingTask.status : 'TODO',
        deadline: values.deadline ? values.deadline.toISOString() : null,
      };

      if (editingTask) {
        setTasks(tasks.map((t) => (t.id === taskData.id ? taskData : t)));
        message.success('Cập nhật công việc thành công!');
      } else {
        setTasks([...tasks, taskData]);
        message.success('Thêm công việc thành công!');
      }
      setIsModalVisible(false);
    });
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
    message.success('Đã xóa công việc!');
  };

  const renderDashboard = () => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'DONE').length;
    const overdue = tasks.filter(
      (t) => t.status !== 'DONE' && t.deadline && moment(t.deadline).isBefore(moment(), 'day')
    ).length;

    return (
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic title="Tổng số công việc" value={total} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="Đã hoàn thành" value={completed} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="Quá hạn" value={overdue} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
      </Row>
    );
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === draggableId ? { ...t, status: destination.droppableId } : t
        )
      );
    }
  };

  const renderKanbanBoard = () => {
    const columns: Record<string, Task[]> = {
      TODO: tasks.filter((t) => t.status === 'TODO'),
      IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
      DONE: tasks.filter((t) => t.status === 'DONE'),
    };

    return (
      <DragDropContext onDragEnd={handleDragEnd}>
        <Row gutter={16} style={{ marginTop: 24 }}>
          {Object.entries(STATUSES).map(([statusKey, statusName]) => (
            <Col span={8} key={statusKey}>
              <Card title={`${statusName} (${columns[statusKey].length})`} style={{ background: '#f0f2f5', minHeight: '70vh' }}>
                <Droppable droppableId={statusKey}>
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} style={{ minHeight: '60vh' }}>
                      {columns[statusKey].map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{ marginBottom: 16, ...provided.draggableProps.style }}
                            >
                              <Card size="small" hoverable actions={[
                                <EditOutlined key="edit" onClick={() => handleOpenModal(task)} />,
                                <Popconfirm title="Xóa task này?" onConfirm={() => handleDeleteTask(task.id)}>
                                  <DeleteOutlined key="delete" style={{ color: 'red' }} />
                                </Popconfirm>
                              ]}>
                                <h4>{task.title}</h4>
                                <Tag color={PRIORITIES[task.priority]?.color}>{PRIORITIES[task.priority]?.label}</Tag>
                                {task.tags && task.tags.map((tag: string) => <Tag key={tag}>{tag}</Tag>)}
                                {task.deadline && (
                                  <div style={{ marginTop: 8, fontSize: '12px', color: 'gray' }}>
                                    ⏳ {moment(task.deadline).format('DD/MM/YYYY')}
                                  </div>
                                )}
                              </Card>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </Card>
            </Col>
          ))}
        </Row>
      </DragDropContext>
    );
  };

  const renderList = () => {
    const tableColumns = [
      {
        title: 'Tên công việc',
        dataIndex: 'title',
        key: 'title',
      },
      {
        title: 'Trạng thái',
        dataIndex: 'status',
        key: 'status',
        filters: Object.entries(STATUSES).map(([key, val]) => ({ text: val, value: key })),
        onFilter: (value: any, record: Task) => record.status === value,
        render: (status: string) => <Tag color={status === 'DONE' ? 'green' : status === 'IN_PROGRESS' ? 'blue' : 'default'}>{STATUSES[status]}</Tag>,
      },
      {
        title: 'Ưu tiên',
        dataIndex: 'priority',
        key: 'priority',
        render: (priority: string) => <Tag color={PRIORITIES[priority]?.color}>{PRIORITIES[priority]?.label}</Tag>,
      },
      {
        title: 'Tags',
        dataIndex: 'tags',
        key: 'tags',
        render: (tags: string[]) => (
          <>
            {tags && tags.map((tag: string) => <Tag color="geekblue" key={tag}>{tag}</Tag>)}
          </>
        )
      },
      {
        title: 'Deadline',
        dataIndex: 'deadline',
        key: 'deadline',
        sorter: (a: Task, b: Task) => {
          if (!a.deadline) return -1;
          if (!b.deadline) return 1;
          return moment(a.deadline).unix() - moment(b.deadline).unix();
        },
        render: (text: string) => text ? moment(text).format('DD/MM/YYYY') : '---',
      },
      {
        title: 'Hành động',
        key: 'action',
        render: (_: any, record: Task) => (
          <Space size="middle">
            <Button type="link" onClick={() => handleOpenModal(record)}>Sửa</Button>
            <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDeleteTask(record.id)}>
              <Button type="link" danger>Xóa</Button>
            </Popconfirm>
          </Space>
        ),
      },
    ];

    const filteredTasks = tasks.filter((task) =>
      task.title.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
      <Card style={{ marginTop: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Search 
            placeholder="Tìm kiếm công việc theo tên..." 
            allowClear 
            onChange={(e) => setSearchText(e.target.value)} 
            style={{ width: 300 }} 
          />
        </div>
        <Table columns={tableColumns} dataSource={filteredTasks} rowKey="id" pagination={{ pageSize: 8 }} />
      </Card>
    );
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', padding: '0 24px', boxShadow: '0 2px 8px #f0f1f2' }}>
        <Menu mode="horizontal" selectedKeys={[currentView]} onClick={(e) => setCurrentView(e.key)} style={{ flex: 1, borderBottom: 'none' }}>
          <Menu.Item key="dashboard" icon={<AppstoreOutlined />}>Dashboard</Menu.Item>
          <Menu.Item key="kanban" icon={<ProjectOutlined />}>Kanban Board</Menu.Item>
          <Menu.Item key="list" icon={<UnorderedListOutlined />}>Danh sách</Menu.Item>
        </Menu>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
          Thêm Task Mới
        </Button>
      </Header>

      <Content style={{ padding: '0 50px' }}>
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'kanban' && renderKanbanBoard()}
        {currentView === 'list' && renderList()}
      </Content>

      <Modal
        title={editingTask ? "Cập nhật công việc" : "Thêm công việc mới"}
        visible={isModalVisible}
        onOk={handleSaveTask}
        onCancel={() => setIsModalVisible(false)}
        okText="Lưu"
        cancelText="Hủy"
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Tên công việc" rules={[{ required: true, message: 'Vui lòng nhập tên công việc!' }]}>
            <Input placeholder="Ví dụ: Thiết kế giao diện" />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Mô tả chi tiết công việc..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="deadline" label="Deadline">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="Mức độ ưu tiên" rules={[{ required: true, message: 'Chọn mức độ ưu tiên!' }]} initialValue="MEDIUM">
                <Select>
                  <Option value="HIGH">Cao</Option>
                  <Option value="MEDIUM">Trung bình</Option>
                  <Option value="LOW">Thấp</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="tags" label="Tags">
            <Select mode="tags" style={{ width: '100%' }} placeholder="Thêm tag (nhấn Enter để tạo)" tokenSeparators={[',']} />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}