import { Typography, Tag, Divider, Row, Col, Card, Button } from 'antd';
import { ArrowLeftOutlined, EyeOutlined } from '@ant-design/icons';
const { Title, Text } = Typography;

export interface IPost {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl: string;
  author: string;
  createdAt: string;
  views: number;
  tags: string[];
  status: string;
}

interface PostDetailProps {
  posts: IPost[];
  slugParam?: string;
  onGoBack?: () => void;
  onViewPost?: (slug: string) => void;
}

const PostDetail = ({ posts, slugParam, onGoBack, onViewPost }: PostDetailProps) => {
  const slug = slugParam;

  const post = posts.find((p) => p.slug === slug);

  if (!post) return <div style={{ textAlign: 'center', padding: 50 }}>Không tìm thấy bài viết</div>;

  const relatedPosts = posts
    .filter((p) => p.id !== post.id && p.status === 'Published' && p.tags.some((t) => post.tags.includes(t)))
    .slice(0, 3);

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => onGoBack && onGoBack()} style={{ marginBottom: 16 }}>
        Quay lại
      </Button>

      <Title level={1}>{post.title}</Title>
      <div style={{ marginBottom: 24 }}>
        <Text type="secondary" style={{ marginRight: 16 }}>Bởi: <b>{post.author}</b></Text>
        <Text type="secondary" style={{ marginRight: 16 }}>Ngày: {post.createdAt}</Text>
        <Text type="secondary" style={{ marginRight: 16 }}><EyeOutlined /> Lượt xem: {post.views}</Text>
        {post.tags.map((t) => <Tag color="blue" key={t}>{t}</Tag>)}
      </div>

      <img src={post.imageUrl} alt={post.title} style={{ width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 8, marginBottom: 24 }} />

      {/* Hiển thị nội dung có giữ nguyên dòng trống (xuống dòng) mà KHÔNG CẦN dùng thư viện react-markdown */}
      <div style={{ fontSize: '16px', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
        {post.content}
      </div>

      <Divider />
      
      <Title level={3}>Bài viết liên quan</Title>
      <Row gutter={[16, 16]}>
        {relatedPosts.length > 0 ? relatedPosts.map((rp) => (
          <Col xs={24} md={8} key={rp.id}>
            <div style={{ cursor: 'pointer' }} onClick={() => onViewPost && onViewPost(rp.slug)}>
              <Card hoverable size="small" cover={<img alt={rp.title} src={rp.imageUrl} height={120} style={{ objectFit: 'cover' }}/>}>
                <Card.Meta title={rp.title} />
              </Card>
            </div>
          </Col>
        )) : <Text type="secondary">Chưa có bài viết liên quan.</Text>}
      </Row>
    </div>
  );
};

export default PostDetail;