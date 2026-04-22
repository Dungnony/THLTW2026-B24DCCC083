import { useState } from 'react';
import { Table, Button, Space, Popconfirm, Tag, Modal, Form, Input, Row, Col, Typography } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { ITag, IPost } from './Home';

const { Title } = Typography;

interface TagManageProps {
  tags: ITag[];
  setTags: React.Dispatch<React.SetStateAction<ITag[]>>;
  posts: IPost[];
}

const TagManage = ({ tags, setTags, posts }: TagManageProps) => {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingTag, setEditingTag] = useState<ITag | null>(null);
  const [form] = Form.useForm();

  // Tính toán số lượng bài viết đang dùng thẻ
  const getPostCountByTag = (tagName: string) => {
    return posts.filter(p => p.tags.includes(tagName)).length;
  };

  const handleDelete = (id: number) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
  };

  const openModal = (record: ITag | null = null) => {
    setEditingTag(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleSave = (values: { name: string }) => {
    if (editingTag) {
      setTags((prev) => prev.map((t) => t.id === editingTag.id ? { ...t, name: values.name } : t));
    } else {
      const newTag: ITag = {
        id: Date.now(),
        name: values.name,
        count: 0
      };
      setTags([...tags, newTag]);
    }
    setIsModalVisible(false);
  };

  const columns = [
    { title: 'Tên thẻ', dataIndex: 'name', key: 'name', render: (name: string) => <Tag color="blue" style={{ fontSize: 14 }}>{name}</Tag> },
    { 
      title: 'Số bài viết', 
      key: 'count', 
      render: (_: any, record: ITag) => <span>{getPostCountByTag(record.name)} bài</span>
    },
    {
      title: 'Hành động', key: 'action',
      render: (_: any, record: ITag) => (
        <Space>
          <Button icon={<EditOutlined />} type="primary" ghost onClick={() => openModal(record)} />
          <Popconfirm title={`Bạn có chắc muốn xóa thẻ "${record.name}"?`} onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger disabled={getPostCountByTag(record.name) > 0} title={getPostCountByTag(record.name) > 0 ? "Không thể xóa thẻ đang được sử dụng" : "Xóa thẻ"} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={3} style={{ margin: 0 }}>Quản lý thẻ (Tags)</Title>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal(null)}>Thêm thẻ mới</Button>
        </Col>
      </Row>

      <Table dataSource={tags} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />

      <Modal
        title={editingTag ? "Sửa thẻ" : "Thêm thẻ mới"}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Tên thẻ" rules={[{ required: true, message: 'Vui lòng nhập tên thẻ' }]}>
            <Input placeholder="Ví dụ: TypeScript" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TagManage;