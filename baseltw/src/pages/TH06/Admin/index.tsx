import { useState, useEffect } from 'react';
import { 
  Tabs, Card, Row, Col, Button, Table, Modal, Form, Input, 
  InputNumber, Select, Statistic, Space, message, Popconfirm, Upload 
} from 'antd';
import { EnvironmentOutlined, FundProjectionScreenOutlined, UserOutlined, PlusOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';

const { Option } = Select;
const { TabPane } = Tabs;


const getBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

export default function AdminApp() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();
  

  const [fileList, setFileList] = useState<UploadFile[]>([]);


  useEffect(() => {
    const saved = localStorage.getItem('travel_destinations');
    if (saved) {
      setDestinations(JSON.parse(saved));
    } else {
      const initialData = [
        { id: '1', name: 'Vịnh Hạ Long', description: 'Di sản thiên nhiên', type: 'beach', image: 'https://cdn-media.sforum.vn/storage/app/media/anh-vinh-ha-long-7.jpg', rating: 5, costs: { food: 500000, stay: 1000000, travel: 500000 }, timeNeeded: 24 },
        { id: '2', name: 'Đà Lạt', description: 'Thành phố mộng mơ', type: 'mountain', image: 'https://hoanghamobile.com/tin-tuc/wp-content/webp-express/webp-images/uploads/2024/07/anh-da-lat-10.jpg.webp', rating: 4.5, costs: { food: 300000, stay: 600000, travel: 400000 }, timeNeeded: 48 },
        { id: '3', name: 'Thành Phố Hồ Chí Minh', description: 'Thành phố năng động', type: 'city', image: 'https://images.pexels.com/photos/32755076/pexels-photo-32755076.jpeg', rating: 4.7, costs: { food: 300000, stay: 700000, travel: 500000 }, timeNeeded: 72 },
      ];  
      setDestinations(initialData);
      localStorage.setItem('travel_destinations', JSON.stringify(initialData));
    }
  }, []);

  const saveDestinations = (newData: any[]) => {
    try {
      setDestinations(newData);
      localStorage.setItem('travel_destinations', JSON.stringify(newData));
    } catch (e) {
     
      message.error('Không thể lưu! Dung lượng ảnh có thể quá lớn so với bộ nhớ tạm.');
    }
  };

  const openModal = (record?: any) => {
    if (record) {
      setEditingId(record.id);
      form.setFieldsValue({
        ...record,
        foodCost: record.costs.food,
        stayCost: record.costs.stay,
        travelCost: record.costs.travel,
      });
  
      if (record.image) {
        setFileList([
          {
            uid: '-1',
            name: 'image.png',
            status: 'done',
            url: record.image,
          },
        ]);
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
      if (file.url) {
        // Ảnh cũ đã có URL hoặc Base64 từ trước
        imageUrl = file.url;
      } else if (file.originFileObj) {
        // Ảnh mới vừa được upload lên -> Chuyển thành Base64
        imageUrl = await getBase64(file.originFileObj);
      }
    }

    const newDest = {
      id: editingId || Date.now().toString(),
      name: values.name,
      description: values.description,
      type: values.type,
      image: imageUrl, // Lưu ảnh đã được xử lý
      rating: values.rating,
      costs: {
        food: values.foodCost,
        stay: values.stayCost,
        travel: values.travelCost,
      },
      timeNeeded: values.timeNeeded,
    };

    if (editingId) {
      saveDestinations(destinations.map(d => d.id === editingId ? newDest : d));
      message.success('Cập nhật thành công!');
    } else {
      saveDestinations([...destinations, newDest]);
      message.success('Thêm mới thành công!');
    }
    setIsModalVisible(false);
  };

  const handleDelete = (id: string) => {
    saveDestinations(destinations.filter(d => d.id !== id));
    message.success('Đã xóa điểm đến');
  };

  // --- Xử lý sự kiện Upload ---
  const handleChange = ({ fileList: newFileList }: any) => {
    setFileList(newFileList);
  };

  const uploadButton = (
    <div>
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Tải ảnh lên</div>
    </div>
  );


  const DashboardTab = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic title="Tổng Điểm Đến" value={destinations.length} prefix={<EnvironmentOutlined />} />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic title="Lượt lên lịch trình (Mock)" value={128} prefix={<FundProjectionScreenOutlined />} />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card>
          <Statistic title="Người dùng hoạt động" value={15} prefix={<UserOutlined />} />
        </Card>
      </Col>
    </Row>
  );

  const ManageTab = () => {
    const columns = [
      { 
        title: 'Hình ảnh', 
        dataIndex: 'image', 
        key: 'image',
        render: (image: string) => <img src={image} alt="dest" style={{ width: 80, height: 50, objectFit: 'cover', borderRadius: 4 }} />
      },
      { title: 'Tên địa điểm', dataIndex: 'name', key: 'name' },
      { title: 'Loại hình', dataIndex: 'type', key: 'type' },
      { title: 'Đánh giá', dataIndex: 'rating', key: 'rating' },
      { 
        title: 'Hành động', key: 'action',
        render: (_: any, record: any) => (
          <Space size="middle">
            <Button type="link" onClick={() => openModal(record)}>Sửa</Button>
            <Popconfirm title="Bạn chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.id)}>
              <Button type="link" danger>Xóa</Button>
            </Popconfirm>
          </Space>
        ),
      },
    ];

    return (
      <div>
        <Button type="primary" onClick={() => openModal()} style={{ marginBottom: 16 }}>
          + Thêm Điểm Đến Mới
        </Button>
        <Table columns={columns} dataSource={destinations} rowKey="id" scroll={{ x: true }} />

        <Modal
          title={editingId ? "Sửa điểm đến" : "Thêm điểm đến"}
          visible={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={null}
        >
          <Form form={form} layout="vertical" onFinish={handleFinish}>
            <Form.Item name="name" label="Tên điểm đến" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="type" label="Loại hình" rules={[{ required: true }]}>
              <Select>
                <Option value="beach">Biển</Option>
                <Option value="mountain">Núi</Option>
                <Option value="city">Thành phố</Option>
              </Select>
            </Form.Item>
            
        
            <Form.Item label="Hình ảnh">
              <Upload
                listType="picture-card"
                fileList={fileList}
                onChange={handleChange}
                beforeUpload={(file) => {
               
                  const isLt1M = file.size / 1024 / 1024 < 1;
                  if (!isLt1M) {
                    message.error('Ảnh phải nhỏ hơn 1MB vì LocalStorage có giới hạn bộ nhớ!');
                  }
                  return false; 
                }}
                maxCount={1}
              >
                {fileList.length >= 1 ? null : uploadButton}
              </Upload>
            </Form.Item>

            <Form.Item name="rating" label="Rating (1-5)" rules={[{ required: true }]}>
              <InputNumber min={1} max={5} style={{ width: '100%' }} />
            </Form.Item>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="foodCost" label="Chi phí Ăn" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="stayCost" label="Chi phí Ở" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="travelCost" label="Chi phí Đi lại" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
              </Col>
            </Row>
            <Form.Item name="timeNeeded" label="Thời gian tham quan (giờ)" rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block>Lưu lại</Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    );
  };

  const StatsTab = () => {
    const avgRating = destinations.reduce((sum, d) => sum + d.rating, 0) / (destinations.length || 1);
    const avgCost = destinations.reduce((sum, d) => sum + d.costs.food + d.costs.stay + d.costs.travel, 0) / (destinations.length || 1);

    return (
      <Card title="Phân tích dữ liệu hệ thống">
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Statistic title="Đánh giá trung bình các điểm đến" value={avgRating.toFixed(1)} suffix="/ 5.0" />
          </Col>
          <Col xs={24} md={12}>
            <Statistic title="Chi phí trung bình 1 điểm đến" value={Math.round(avgCost).toLocaleString()} suffix="VNĐ" />
          </Col>
        </Row>
      </Card>
    );
  };

  return (
    <div style={{ padding: '20px', maxWidth: 1200, margin: '0 auto' }}>
      <h2 style={{ marginBottom: 24 }}>Hệ thống Quản trị Kế hoạch Du lịch</h2>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Dashboard" key="1">
          <DashboardTab />
        </TabPane>
        <TabPane tab="Quản lý Điểm đến" key="2">
          <ManageTab />
        </TabPane>
        <TabPane tab="Thống kê & Báo cáo" key="3">
          <StatsTab />
        </TabPane>
      </Tabs>
    </div>
  );
}