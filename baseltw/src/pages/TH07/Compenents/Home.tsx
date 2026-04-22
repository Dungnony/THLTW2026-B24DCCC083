import { useState, useEffect, useMemo } from 'react';
import { Row, Col, Card, Tag, Pagination, Input, Typography } from 'antd';
import { EyeOutlined, CalendarOutlined, UserOutlined } from '@ant-design/icons';

const { Paragraph } = Typography; 
const { Search } = Input;

// 1. Định nghĩa kiểu dữ liệu (Interfaces)
export interface ITag {
  id: number;
  name: string;
  count?: number;
}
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

// 2. Định nghĩa kiểu cho Props của Component
interface HomeProps {
  posts: IPost[];
  tags: ITag[];
  onViewPost?: (slug: string) => void;
}

// 3. Áp dụng Interface vào Component
const Home = ({ posts, tags, onViewPost }: HomeProps) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 9;

  // Debounce logic 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset page khi search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const filteredPosts = useMemo(() => {
    // TypeScript sẽ tự động hiểu 'post' có kiểu là IPost
    return posts.filter((post) => {
      const matchStatus = post.status === 'Published';
      const matchSearch = post.title.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchTag = selectedTag ? post.tags.includes(selectedTag) : true;
      return matchStatus && matchSearch && matchTag;
    });
  }, [posts, debouncedSearch, selectedTag]);

  const paginatedPosts = filteredPosts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Search 
            placeholder="Tìm kiếm bài viết..." 
            onChange={(e) => setSearchTerm(e.target.value)} 
            allowClear 
          />
        </Col>
        <Col xs={24} md={12}>
          <span style={{ marginRight: 8 }}>Lọc theo Tag:</span>
          <Tag 
            color={selectedTag === null ? 'blue' : 'default'} 
            onClick={() => { setSelectedTag(null); setCurrentPage(1); }}
            style={{ cursor: 'pointer' }}
          >
            Tất cả
          </Tag>
          {/* TypeScript sẽ tự động hiểu 'tag' có kiểu là ITag */}
          {tags.map((tag) => (
            <Tag 
              key={tag.id} 
              color={selectedTag === tag.name ? 'blue' : 'default'}
              onClick={() => { setSelectedTag(tag.name); setCurrentPage(1); }}
              style={{ cursor: 'pointer' }}
            >
              {tag.name}
            </Tag>
          ))}
        </Col>
      </Row>

      <Row gutter={[16, 24]}>
        {paginatedPosts.map((post) => (
          <Col xs={24} sm={12} md={8} key={post.id}>
            <div style={{ cursor: 'pointer', height: '100%' }} onClick={() => onViewPost && onViewPost(post.slug)}>
              <Card 
                hoverable 
                style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
                cover={<img alt={post.title} src={post.imageUrl} height={200} style={{ objectFit: 'cover' }} />}
                actions={[
                  <><EyeOutlined key="view" /> {post.views}</>,
                  <><CalendarOutlined key="date" /> {post.createdAt}</>
                ]}
              >
                <Card.Meta 
                  title={post.title} 
                  description={
                    <>
                      <Paragraph ellipsis={{ rows: 2 }}>{post.summary}</Paragraph>
                      <div style={{ marginBottom: 8 }}>
                        <UserOutlined /> {post.author}
                      </div>
                      <div>
                        {/* TypeScript sẽ tự động hiểu 't' là string (dựa vào IPost.tags: string[]) */}
                        {post.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                      </div>
                    </>
                  } 
                />
              </Card>
            </div>
          </Col>
        ))}
      </Row>

      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Pagination 
          current={currentPage} 
          total={filteredPosts.length} 
          pageSize={pageSize} 
          onChange={(page) => setCurrentPage(page)} 
        />
      </div>
    </div>
  );
};
export default Home;