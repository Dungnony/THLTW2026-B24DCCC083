import { useState, useMemo } from 'react';
import { 
  Table, Button, Input, Select, Modal, Form, 
  Space, InputNumber, Popconfirm, message, Card, Row, Col 
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { initialData, MANAGERS, ROOM_TYPES } from './data';
import { Room } from './interfaces';

const { Option } = Select;

const ClassroomManager = () => {
  const [data, setData] = useState<Room[]>(initialData);

  const [searchText, setSearchText] = useState<string>('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterManager, setFilterManager] = useState<string | null>(null);
  
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<Room | null>(null);
  const [form] = Form.useForm();

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchSearch = item.id.toLowerCase().includes(searchText.toLowerCase()) || 
                          item.name.toLowerCase().includes(searchText.toLowerCase());
      const matchType = filterType ? item.type === filterType : true;
      const matchManager = filterManager ? item.manager === filterManager : true;
      
      return matchSearch && matchType && matchManager;
    });
  }, [data, searchText, filterType, filterManager]);

  const openModal = (record: Room | null = null) => {
    setEditingRecord(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
    setIsModalVisible(true); 
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingRecord(null);
  };

  const onFinish = (values: Room) => {
    if (editingRecord) {
      const newData = data.map(item => item.id === editingRecord.id ? { ...values, id: editingRecord.id } : item);
      setData(newData);
      message.success('Cập nhật thông tin phòng học thành công!');
    } else {
      setData([...data, values]);
      message.success('Thêm phòng học mới thành công!');
    }
    handleCancel();
  };

  const handleDelete = (id: string) => {
    const newData = data.filter(item => item.id !== id);
    setData(newData);
    message.success('Đã xóa phòng học!');
  };

  const columns: ColumnsType<Room> = [
    { title: 'Mã phòng', dataIndex: 'id', key: 'id' },
    { title: 'Tên phòng', dataIndex: 'name', key: 'name' },
    { 
      title: 'Số chỗ ngồi', 
      dataIndex: 'capacity', 
      key: 'capacity', 
      sorter: (a, b) => a.capacity - b.capacity, 
      defaultSortOrder: 'ascend' 
    },
    { title: 'Loại phòng', dataIndex: 'type', key: 'type' },
    { title: 'Người phụ trách', dataIndex: 'manager', key: 'manager' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => {
        const canDelete = record.capacity < 30; 
        return (
          <Space>
            <Button type="link" onClick={() => openModal(record)}>Sửa</Button>
            {canDelete ? (
              <Popconfirm
                title="Bạn có chắc chắn muốn xóa phòng này?"
                onConfirm={() => handleDelete(record.id)}
                okText="Xóa"
                cancelText="Hủy"
              >
                <Button type="link" danger>Xóa</Button>
              </Popconfirm>
            ) : (
              <Button type="link" danger disabled title="Chỉ được phép xóa phòng dưới 30 chỗ">Xóa</Button>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <Card title="Quản lý Phòng học" className="m-4">
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Input 
            placeholder="Tìm theo Mã hoặc Tên phòng" 
            prefix={<SearchOutlined />} allowClear
            onChange={e => setSearchText(e.target.value)}
          />
        </Col>
        <Col span={5}>
          <Select 
            placeholder="Lọc theo Loại phòng" 
            style={{ width: '100%' }} allowClear 
            onChange={value => setFilterType(value)}
          >
            {ROOM_TYPES.map(type => <Option key={type} value={type}>{type}</Option>)}
          </Select>
        </Col>
        <Col span={5}>
          <Select 
            placeholder="Lọc người phụ trách" 
            style={{ width: '100%' }} allowClear 
            onChange={value => setFilterManager(value)}
          >
            {MANAGERS.map(mgr => <Option key={mgr} value={mgr}>{mgr}</Option>)}
          </Select>
        </Col>
        <Col span={8} style={{ textAlign: 'right' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Thêm Phòng Học
          </Button>
        </Col>
      </Row>

      <Table columns={columns} dataSource={filteredData} rowKey="id" bordered />

      <Modal
        title={editingRecord ? 'Chỉnh sửa phòng học' : 'Thêm phòng học mới'}
        visible={isModalVisible}
        onOk={() => form.submit()}
        onCancel={handleCancel}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="id" label="Mã phòng"
            rules={[
              { required: true, message: 'Vui lòng nhập mã phòng!' },
              { max: 10, message: 'Mã phòng không được vượt quá 10 ký tự!' },
              {
                validator: (_, value: string) => {
                  if (!value) return Promise.resolve();
                  const isExist = data.some(item => item.id === value && item.id !== editingRecord?.id);
                  if (isExist) return Promise.reject('Mã phòng này đã tồn tại!');
                  return Promise.resolve();
                }
              }
            ]}
          >
            <Input disabled={!!editingRecord} placeholder="Nhập mã phòng" />
          </Form.Item>

          <Form.Item
            name="name" label="Tên phòng"
            rules={[
              { required: true, message: 'Vui lòng nhập tên phòng!' },
              { max: 50, message: 'Tên phòng không được vượt quá 50 ký tự!' },
              {
                validator: (_, value: string) => {
                  if (!value) return Promise.resolve();
                  const isExist = data.some(item => item.name === value && item.id !== editingRecord?.id);
                  if (isExist) return Promise.reject('Tên phòng này đã tồn tại!');
                  return Promise.resolve();
                }
              }
            ]}
          >
            <Input placeholder="Nhập tên phòng" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type" label="Loại phòng"
                rules={[{ required: true, message: 'Vui lòng chọn loại phòng!' }]}
              >
                {/* 2. CHỌN TỪ ENUM LOẠI PHÒNG */}
                <Select placeholder="Chọn loại phòng">
                  {ROOM_TYPES.map(type => <Option key={type} value={type}>{type}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="capacity" label="Số chỗ ngồi"
                rules={[
                  { required: true, message: 'Vui lòng nhập số chỗ!' },
                  /* 3. ĐIỀU KIỆN SỐ CHỖ TỪ 10 ĐẾN 200 */
                  { type: 'number', min: 10, max: 200, message: 'Số chỗ ngồi phải từ 10 đến 200!' }
                ]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="Nhập số chỗ (10-200)" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="manager" label="Người phụ trách"
            rules={[{ required: true, message: 'Vui lòng chọn người phụ trách!' }]}
          >
            {/* 4. CHỌN TỪ ENUM NGƯỜI PHỤ TRÁCH */}
            <Select placeholder="Chọn người phụ trách">
              {MANAGERS.map(mgr => <Option key={mgr} value={mgr}>{mgr}</Option>)}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ClassroomManager;