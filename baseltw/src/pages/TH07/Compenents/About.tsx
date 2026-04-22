import { Card, Avatar, Typography, Divider, List, Space } from 'antd';
import { authorInfo } from '../Mock/Data';

const { Title, Text, Paragraph } = Typography;

const About = () => {
  return (
    <div style={{ maxWidth: 800, margin: '0 auto', background: '#fff', padding: 32, borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Avatar src={authorInfo.avatar} size={120} style={{ border: '4px solid #1890ff', marginBottom: 16 }} />
        <Title level={2}>{authorInfo.name}</Title>
        <Text type="secondary" style={{ fontSize: 16 }}>{authorInfo.bio}</Text>
      </div>

      <Divider />

      <Title level={4}>Kỹ năng (Skills)</Title>
      <List
        grid={{ gutter: 16, column: 4 }}
        dataSource={authorInfo.skills}
        renderItem={item => (
          <List.Item>
            <Card size="small" style={{ textAlign: 'center', background: '#f0f2f5', fontWeight: '500' }}>
              {item}
            </Card>
          </List.Item>
        )}
      />

      <Divider />

      <Title level={4}>Liên kết mảng xã hội</Title>
      <Space size="large">
        <a href="https://github.com/Dungnony" target="_blank" rel="https://github.com/Dungnony" style={{ fontSize: 16 }}>GitHub</a>
      </Space>
    </div>
  );
};

export default About;