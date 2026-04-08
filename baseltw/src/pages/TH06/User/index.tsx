import { useState, useEffect } from 'react';
import { 
  Tabs, Card, Row, Col, Button, Select, Slider, Rate, 
  List, Typography, Alert, Progress, Tag, Space, message, InputNumber
} from 'antd';
import { 
  DollarOutlined, 
  ClockCircleOutlined,
  CoffeeOutlined,
  HomeOutlined,
  CarOutlined,
  WalletOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs; 

interface Destination {
  id: string;
  name: string;
  description: string;
  type: 'beach' | 'mountain' | 'city';
  image: string;
  rating: number;
  costs: { food: number; stay: number; travel: number };
  timeNeeded: number;
}

interface ItineraryItem extends Destination {
  day: number;
  orderId: string;
}

export default function UserApp() {
  // --- States ---
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [budgetLimit, setBudgetLimit] = useState<number>(10000000); // Mặc định 10 triệu
  
  const [filterType, setFilterType] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(10000000);

  useEffect(() => {
    const savedDestinations = localStorage.getItem('travel_destinations');
    if (savedDestinations) setDestinations(JSON.parse(savedDestinations));

    const savedItinerary = localStorage.getItem('travel_itinerary');
    if (savedItinerary) setItinerary(JSON.parse(savedItinerary));

    const savedBudget = localStorage.getItem('travel_budget');
    if (savedBudget) setBudgetLimit(Number(savedBudget));
  }, []);

-
  useEffect(() => {
    localStorage.setItem('travel_itinerary', JSON.stringify(itinerary));
  }, [itinerary]);

  useEffect(() => {
    localStorage.setItem('travel_budget', budgetLimit.toString());
  }, [budgetLimit]);

  const addToItinerary = (dest: Destination, day: number = 1) => {
    const newItem: ItineraryItem = { ...dest, day, orderId: Date.now().toString() };
    setItinerary([...itinerary, newItem]);
    message.success(`Đã thêm ${dest.name} vào ngày ${day}`);
  };

  const removeFromItinerary = (orderId: string) => {
    setItinerary(itinerary.filter(item => item.orderId !== orderId));
  };

  const calculateTotalCost = (item: Destination) => item.costs.food + item.costs.stay + item.costs.travel;

  const totalCurrentCost = itinerary.reduce((sum, item) => sum + calculateTotalCost(item), 0);
  const costBreakdown = itinerary.reduce(
    (acc, item) => {
      acc.food += item.costs.food;
      acc.stay += item.costs.stay;
      acc.travel += item.costs.travel;
      return acc;
    },
    { food: 0, stay: 0, travel: 0 }
  );

  const filteredDestinations = destinations.filter(d => 
    (filterType === 'all' || d.type === filterType) &&
    calculateTotalCost(d) <= maxPrice
  );


  const ExploreTab = () => (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={8}>
            <Text>Loại hình: </Text>
            <Select value={filterType} onChange={setFilterType} style={{ width: '100%' }}>
              <Option value="all">Tất cả</Option>
              <Option value="beach">Biển</Option>
              <Option value="mountain">Núi</Option>
              <Option value="city">Thành phố</Option>
            </Select>
          </Col>
          <Col xs={24} md={16}>
            <Text>Mức giá tối đa: {maxPrice.toLocaleString()} VNĐ</Text>
            <Slider 
              min={0} max={20000000} step={500000} 
              value={maxPrice} onChange={setMaxPrice} 
            />
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        {filteredDestinations.map(dest => (
          <Col xs={24} sm={12} md={8} lg={6} key={dest.id}>
            <Card 
              hoverable 
              cover={<img alt={dest.name} src={dest.image} style={{ height: 200, objectFit: 'cover' }} />}
              actions={[
                <Button type="primary" onClick={() => addToItinerary(dest)}>Thêm vào lịch trình</Button>
              ]}
            >
              <Card.Meta 
                title={dest.name} 
                description={
                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <Tag color="blue">{dest.type}</Tag>
                    <Rate disabled defaultValue={dest.rating} style={{ fontSize: 14 }} />
                    <Text><DollarOutlined /> {calculateTotalCost(dest).toLocaleString()} VNĐ</Text>
                  </Space>
                }
              />
            </Card>
          </Col>
        ))}
        {filteredDestinations.length === 0 && <Text type="secondary">Không tìm thấy điểm đến phù hợp.</Text>}
      </Row>
    </div>
  );

  const ItineraryTab = () => {
    const days = Array.from(new Set(itinerary.map(item => item.day))).sort((a, b) => a - b);
    
    return (
      <div>
        <Alert 
          message={`Tổng chi phí dự kiến: ${totalCurrentCost.toLocaleString()} VNĐ`} 
          type={totalCurrentCost > budgetLimit ? "error" : "info"} 
          showIcon 
          style={{ marginBottom: 16 }}
        />
        {days.length === 0 ? <Text>Chưa có điểm đến nào trong lịch trình.</Text> : null}
        
        {days.map(day => (
          <Card title={`Ngày ${day}`} key={day} style={{ marginBottom: 16 }}>
            <List
              dataSource={itinerary.filter(i => i.day === day)}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button danger onClick={() => removeFromItinerary(item.orderId)}>Xóa</Button>
                  ]}
                >
                  <List.Item.Meta
                    title={item.name}
                    description={
                      <Space>
                        <Text><ClockCircleOutlined /> {item.timeNeeded} giờ</Text>
                        <Text><DollarOutlined /> {calculateTotalCost(item).toLocaleString()} VNĐ</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        ))}
      </div>
    );
  };

  const BudgetTab = () => {
    
    const safeBudgetLimit = budgetLimit || 1;
    const percentUsed = Math.min(100, Math.round((totalCurrentCost / safeBudgetLimit) * 100));
    
    return (
      <Card bordered={false} style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderRadius: 12 }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
        
          <div style={{ padding: '16px', background: '#fafafa', borderRadius: '8px', border: '1px solid #f0f0f0' }}>
            <Space size="middle" align="center" wrap>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <WalletOutlined style={{ fontSize: '20px', color: '#1890ff' }} />
                <Text strong style={{ fontSize: '16px' }}>Ngân sách tối đa:</Text>
              </div>
              <InputNumber 
                value={budgetLimit} 
                onChange={(val) => setBudgetLimit(val || 0)} 
                style={{ width: 220 }} 
                step={500000}
                min={0}
                addonAfter="VNĐ"
               
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
             
                parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || 0)}
              />
            </Space>
          </div>

          {/* Box hiển thị tiến độ */}
          <div>
            {/* Flexbox để giữ Title và số tiền cùng trên một hàng, tránh tràn thanh Progress */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
              <Title level={4} style={{ margin: 0 }}>Tổng quan chi tiêu</Title>
              <Text strong>
                {totalCurrentCost.toLocaleString()} / {budgetLimit.toLocaleString()} VNĐ
              </Text>
            </div>
            
            <Progress 
              percent={percentUsed} 
              status={percentUsed >= 100 ? 'exception' : 'active'} 
              showInfo={false}
              strokeWidth={14}
            />
            
            {percentUsed >= 100 && (
              <Alert 
                message="Cảnh báo: Bạn đã vượt quá hoặc chạm mức ngân sách thiết lập!" 
                type="error" 
                showIcon 
                style={{ marginTop: 12, borderRadius: 8 }} 
              />
            )}
          </div>

          {/* Cards phân bổ chi phí */}
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <Card size="small" bordered={false} style={{ background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                <Space direction="vertical" size="small">
                  <Text type="secondary"><CoffeeOutlined /> Ăn uống</Text>
                  <Title level={4} style={{ color: '#52c41a', margin: 0 }}>
                    {costBreakdown.food.toLocaleString()} đ
                  </Title>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card size="small" bordered={false} style={{ background: '#e6f7ff', borderRadius: 8, border: '1px solid #91caff' }}>
                <Space direction="vertical" size="small">
                  <Text type="secondary"><HomeOutlined /> Lưu trú</Text>
                  <Title level={4} style={{ color: '#1890ff', margin: 0 }}>
                    {costBreakdown.stay.toLocaleString()} đ
                  </Title>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card size="small" bordered={false} style={{ background: '#fff0f6', borderRadius: 8, border: '1px solid #ffadd2' }}>
                <Space direction="vertical" size="small">
                  <Text type="secondary"><CarOutlined /> Di chuyển</Text>
                  <Title level={4} style={{ color: '#eb2f96', margin: 0 }}>
                    {costBreakdown.travel.toLocaleString()} đ
                  </Title>
                </Space>
              </Card>
            </Col>
          </Row>
          
        </Space>
      </Card>
    );
  };

  return (
    <div style={{ padding: '20px', maxWidth: 1200, margin: '0 auto' }}>
      <Title level={2}>Ứng dụng Kế hoạch Du lịch</Title>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Khám phá Điểm đến" key="1">
          <ExploreTab />
        </TabPane>
        <TabPane tab="Lịch trình của tôi" key="2">
          <ItineraryTab />
        </TabPane>
        <TabPane tab="Quản lý Ngân sách" key="3">
          <BudgetTab />
        </TabPane>
      </Tabs>
    </div>
  );
}