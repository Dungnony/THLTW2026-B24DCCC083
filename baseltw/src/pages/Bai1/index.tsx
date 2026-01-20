import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Modal, Form, InputNumber, Popconfirm, message } from 'antd';

interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const ProductListPage = () => {
  const [form] = Form.useForm();
  const [products, setProducts] = useState<Product[]>([
    { id: 1, name: 'Laptop Dell XPS 13', price: 25000000, quantity: 10 },
    { id: 2, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 15 },
    { id: 3, name: 'Samsung Galaxy S24', price: 22000000, quantity: 20 },
    { id: 4, name: 'iPad Air M2', price: 18000000, quantity: 12 },
    { id: 5, name: 'MacBook Air M3', price: 28000000, quantity: 8 },
  ]);
  const [searchValue, setSearchValue] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(products); // Biến này lưu kết quả tìm kiếm
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Cập nhật filteredProducts mỗi khi searchValue thay đổi
  useEffect(() => {
    const filtered = products.filter((product) =>
      product.name.toLowerCase().includes(searchValue.toLowerCase())
    );
    setFilteredProducts(filtered); // Lưu lại kết quả tìm kiếm vào filteredProducts
  }, [searchValue, products]); // Chạy lại khi searchValue hoặc products thay đổi

  const columns = [
    {
      title: 'STT',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record: Product) => (
        <>
          <Button onClick={() => showEditModal(record)} type="link">Sửa</Button>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => deleteProduct(record.id)}
            okText="Có"
            cancelText="Không"
          >
            <Button type="link" danger>Xóa</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const handleOk = () => {
    form.validateFields().then((values) => {
      if (editingProduct) {
        const updatedProducts = products.map((product) =>
          product.id === editingProduct.id ? { ...product, ...values } : product
        );
        setProducts(updatedProducts);
        message.success('Cập nhật sản phẩm thành công!');
      } else {
        const newId = Math.max(...products.map((product) => product.id)) + 1;
        const newProduct = { id: newId, ...values };
        setProducts([...products, newProduct]);
        message.success('Thêm sản phẩm thành công!');
      }
      setIsModalVisible(false);
      form.resetFields();
    });
  };

  const showEditModal = (product: Product) => {
    setEditingProduct(product);
    form.setFieldsValue(product);
    setIsModalVisible(true);
  };

  const deleteProduct = (id: number) => {
    setProducts(products.filter((product) => product.id !== id));
    message.success('Xóa sản phẩm thành công!');
  };

  return (
    <div>
      <Input.Search
        placeholder="Tìm kiếm sản phẩm"
        onChange={(e) => setSearchValue(e.target.value)}
        style={{ marginBottom: 20 }}
      />
      <Button type="primary" onClick={() => {
        setEditingProduct(null);
        form.resetFields();
        setIsModalVisible(true);
      }} style={{ marginBottom: 20 }}>
        Thêm sản phẩm
      </Button>
      <Table columns={columns} dataSource={filteredProducts} rowKey="id" /> {/* Sử dụng filteredProducts */}

      <Modal
        title={editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        visible={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingProduct(null);
          form.resetFields();
        }}
        onOk={handleOk}
      >
        <Form form={form} layout="vertical" name="product_form">
          <Form.Item
            name="name"
            label="Tên sản phẩm"
            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá"
            rules={[{ required: true, message: 'Vui lòng nhập giá sản phẩm' }, { type: 'number', min: 1, message: 'Giá phải là số dương' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="Số lượng"
            rules={[{ required: true, message: 'Vui lòng nhập số lượng sản phẩm' }, { type: 'number', min: 1, message: 'Số lượng phải là số nguyên dương' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductListPage;
