import { useState } from 'react';
import { Table, Button, Space, Popconfirm, Tag, Modal, Form, Input, Select, Row, Col } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';

const { Option } = Select;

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

interface PostManageProps {
  posts: IPost[];
  setPosts: React.Dispatch<React.SetStateAction<IPost[]>>;
  tags: ITag[];
}

const PostManage = ({ posts, setPosts, tags }: PostManageProps) => {
  const [searchText, setSearchText] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingPost, setEditingPost] = useState<IPost | null>(null);
  const [form] = Form.useForm();

  const filteredPosts = posts.filter((post) => 
    post.title.toLowerCase().includes(searchText.toLowerCase()) &&
    (filterStatus ? post.status === filterStatus : true)
  );

  const handleDelete = (id: number) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const openModal = (record: IPost | null = null) => {
    setEditingPost(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleSave = (values: any) => {
    if (editingPost) {
      setPosts((prev) => prev.map((p) => p.id === editingPost.id ? { ...p, ...values } : p));
    } else {
      const newPost: IPost = {
        ...values,
        id: Date.now(),
        views: 0,
        createdAt: new Date().toISOString().split('T')[0],
        author: 'Tiến Dũng',
        summary: 'Tóm tắt tự động...', // Thêm giá trị mặc định cho summary
      };
      setPosts([newPost, ...posts]);
    }
    setIsModalVisible(false);
  };

  const columns = [
    { title: 'Tiêu đề', dataIndex: 'title', key: 'title' },
    { 
      title: 'Trạng thái', dataIndex: 'status', key: 'status',
      render: (status: string) => <Tag color={status === 'Published' ? 'green' : 'orange'}>{status}</Tag> 
    },
    { 
      title: 'Thẻ', dataIndex: 'tags', key: 'tags',
      render: (postTags: string[]) => postTags.map((t) => <Tag key={t}>{t}</Tag>) 
    },
    { title: 'Lượt xem', dataIndex: 'views', key: 'views' },
    { title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Hành động', key: 'action',
      render: (_: any, record: IPost) => (
        <Space>
          <Button icon={<EditOutlined />} type="primary" ghost onClick={() => openModal(record)} />
          <Popconfirm title="Bạn có chắc muốn xóa bài viết này?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <Col>
          <Space>
            <Input.Search placeholder="Tìm theo tiêu đề" onSearch={setSearchText} style={{ width: 250 }} />
            <Select placeholder="Lọc trạng thái" style={{ width: 120 }} allowClear onChange={setFilterStatus}>
              <Option value="Published">Đã đăng</Option>
              <Option value="Draft">Nháp</Option>
            </Select>
          </Space>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal(null)}>Thêm bài viết mới</Button>
        </Col>
      </Row>

      <Table dataSource={filteredPosts} columns={columns} rowKey="id" pagination={{ pageSize: 5 }} />

      <Modal
        title={editingPost ? "Sửa bài viết" : "Thêm bài viết mới"}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="slug" label="Slug (URL)" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="imageUrl" label="URL Ảnh đại diện" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="tags" label="Thẻ (Tags)" rules={[{ required: true }]}>
            <Select mode="tags" placeholder="Chọn hoặc nhập thẻ">
              {tags.map((t) => <Option key={t.name} value={t.name}>{t.name}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
            <Select>
              <Option value="Published">Published</Option>
              <Option value="Draft">Draft</Option>
            </Select>
          </Form.Item>
          <Form.Item name="content" label="Nội dung (Markdown)" rules={[{ required: true }]}>
            <Input.TextArea rows={6} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PostManage;