import React, { useState } from 'react';
import { Layout, Tabs, Table, Form, Input, InputNumber, DatePicker, Select, Button, message, Card, Space, Descriptions, Popconfirm, Modal } from 'antd';
import 'antd/dist/antd.css';

const { Header, Content } = Layout;
const { TabPane } = Tabs;
const { Option } = Select;

interface ITemplateField {
  id: string;
  name: string;
  type: 'string' | 'number' | 'date';
}
interface IRegistry {
  id: number;
  year: number;
  currentNumber: number;
}
interface IDecision {
  id: number;
  decisionNo: string;
  date: string;
  summary: string;
  registryId: number;
  searchCount: number;
}
interface IDiploma {
  id: number;
  decisionId: number;
  registryNo: string;
  diplomaNo: string;
  studentId: string;
  fullName: string;
  dob: any; 
  dynamicData?: Record<string, any>;
}

const mockRegistries: IRegistry[] = [
  { id: 1, year: 2024, currentNumber: 150 },
  { id: 2, year: 2025, currentNumber: 0 },
  { id: 3, year: 2026, currentNumber: 1 }
];

const mockDecisions: IDecision[] = [
  { id: 1, decisionNo: '123/QD-TN', date: '2024-05-10', summary: 'Tốt nghiệp đợt 1 năm 2024', registryId: 1, searchCount: 5 },
  { id: 2, decisionNo: '456/QD-TN', date: '2026-03-25', summary: 'Tốt nghiệp đợt 1 năm 2026', registryId: 3, searchCount: 0 }
];

const mockDiplomas: IDiploma[] = [{
  id: 1,
  decisionId: 2,
  registryNo: '00001',
  diplomaNo: 'VB2026001',
  studentId: 'D24BCCC083',
  fullName: 'Nguyễn Tiến Dũng',
  dob: null, 
  dynamicData: { f1: 'Kinh', f2: 8.5 }
}];

export default function DiplomaManagementApp() {
  const [activeTab, setActiveTab] = useState<string>('1');
  
  const [templateFields, setTemplateFields] = useState<ITemplateField[]>([
    { id: 'f1', name: 'Dân tộc', type: 'string' },
    { id: 'f2', name: 'Điểm trung bình', type: 'number' }
  ]);
  const [diplomas, setDiplomas] = useState<IDiploma[]>(mockDiplomas);
  const [decisions, setDecisions] = useState<IDecision[]>(mockDecisions);
  const [registries, setRegistries] = useState<IRegistry[]>(mockRegistries);

  const [configForm] = Form.useForm();
  const [editConfigForm] = Form.useForm();
  const [addDiplomaForm] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [registryForm] = Form.useForm();
  const [decisionForm] = Form.useForm();

  const [searchResult, setSearchResult] = useState<IDiploma | null>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [editingField, setEditingField] = useState<ITemplateField | null>(null);

  const handleAddField = (values: any) => {
    const newField: ITemplateField = { id: `f${Date.now()}`, ...values };
    setTemplateFields([...templateFields, newField]);
    configForm.resetFields();
    message.success('Thêm trường thông tin thành công!');
  };

  const showEditModal = (record: ITemplateField) => {
    setEditingField(record);
    editConfigForm.setFieldsValue(record); 
    setIsEditModalVisible(true);
  };

  const handleEditSave = (values: any) => {
    if (!editingField) return;
    setTemplateFields(templateFields.map(f => 
      f.id === editingField.id ? { ...f, ...values } : f
    ));
    setIsEditModalVisible(false);
    setEditingField(null);
    editConfigForm.resetFields();
    message.success('Cập nhật trường thông tin thành công!');
  };

  const configColumns = [
    { title: 'Tên trường', dataIndex: 'name', key: 'name' },
    { title: 'Kiểu dữ liệu', dataIndex: 'type', key: 'type', render: (text: string) => text.toUpperCase() },
    { title: 'Hành động', key: 'action', render: (_: any, record: ITemplateField) => (
        <Space size="middle">
          <Button type="link" onClick={() => showEditModal(record)}>Sửa</Button>
          <Button danger onClick={() => setTemplateFields(templateFields.filter((f) => f.id !== record.id))}>Xóa</Button>
        </Space>
    )}
  ];

  const handleAddRegistry = (values: any) => {
    const isExist = registries.some(r => r.year === values.year);
    if (isExist) {
      message.error(`Sổ văn bằng năm ${values.year} đã tồn tại!`);
      return;
    }
    const newRegistry: IRegistry = {
      id: Date.now(),
      year: values.year,
      currentNumber: 0 // KHỞI TẠO SỔ MỚI LÀ 0 (ĐỂ CỘNG LÊN BẮT ĐẦU TỪ 1)
    };
    setRegistries([...registries, newRegistry]);
    registryForm.resetFields();
    message.success(`Đã mở sổ văn bằng mới cho năm ${values.year}`);
  };

  const registryColumns = [
    { title: 'Năm', dataIndex: 'year', key: 'year', render: (val: number) => <strong>{val}</strong> },
    { title: 'Số thứ tự hiện tại', dataIndex: 'currentNumber', key: 'currentNumber' },
    { title: 'Hành động', key: 'action', render: (_: any, record: IRegistry) => (
      <Popconfirm title="Bạn có chắc muốn xóa sổ này?" onConfirm={() => {
        setRegistries(registries.filter(r => r.id !== record.id));
        message.success('Đã xóa sổ');
      }}>
        <Button danger size="small">Xóa</Button>
      </Popconfirm>
    )}
  ];

  const handleAddDecision = (values: any) => {
    const newDecision: IDecision = {
      id: Date.now(),
      decisionNo: values.decisionNo,
      date: values.date ? values.date.format('YYYY-MM-DD') : '',
      summary: values.summary,
      registryId: values.registryId,
      searchCount: 0
    };
    setDecisions([...decisions, newDecision]);
    decisionForm.resetFields();
    message.success('Thêm Quyết định thành công!');
  };

  const decisionColumns = [
    { title: 'Số QĐ', dataIndex: 'decisionNo', key: 'decisionNo' },
    { title: 'Ngày ban hành', dataIndex: 'date', key: 'date' },
    { title: 'Trích yếu', dataIndex: 'summary', key: 'summary' },
    { title: 'Thuộc Sổ (Năm)', key: 'registry', render: (_: any, record: IDecision) => {
        const reg = registries.find(r => r.id === record.registryId);
        return reg ? reg.year : 'N/A';
    }},
    { title: 'Lượt tra cứu', dataIndex: 'searchCount', key: 'searchCount', render: (val: number) => <strong>{val}</strong> }
  ];

  const handleDecisionChange = (decisionId: number) => {
    const decision = decisions.find(d => d.id === decisionId);
    if (decision) {
      const registry = registries.find(r => r.id === decision.registryId);
      if (registry) {
        // TỰ ĐỘNG TĂNG SỐ KHI NHẬP
        const nextNumber = registry.currentNumber + 1;
        const formattedRegNo = nextNumber.toString().padStart(5, '0');
        addDiplomaForm.setFieldsValue({ registryNo: formattedRegNo });
      }
    }
  };

  const handleSaveDiploma = (values: any) => {
    const newDiploma: IDiploma = {
      id: Date.now(),
      ...values,
      dynamicData: values.dynamicData
    };
    
    setDiplomas([...diplomas, newDiploma]);

    // LƯU LẠI MỨC TĂNG VÀO SỔ ĐỂ CHO NGƯỜI TIẾP THEO
    const selectedDecision = decisions.find(d => d.id === values.decisionId);
    if (selectedDecision) {
      setRegistries(registries.map(r => 
        r.id === selectedDecision.registryId 
          ? { ...r, currentNumber: r.currentNumber + 1 } : r
      ));
    }
    
    addDiplomaForm.resetFields();
    message.success('Lưu văn bằng thành công!');
  };

  const handleSearch = (values: any) => {
    const filledValues = Object.values(values).filter(val => val !== undefined && val !== null && val !== '');
    if (filledValues.length < 2) {
      message.error('Vui lòng nhập ít nhất 2 tham số để tra cứu!');
      return;
    }

    const found = diplomas.find(dip => {
      let match = true;
      if (values.diplomaNo && dip.diplomaNo !== values.diplomaNo) match = false;
      if (values.studentId && dip.studentId !== values.studentId) match = false;
      if (values.fullName && dip.fullName !== values.fullName) match = false;
      if (values.registryNo && dip.registryNo !== values.registryNo) match = false;
      return match;
    });

    if (found) {
      setSearchResult(found);
      message.success('Tìm thấy văn bằng!');
      setDecisions(decisions.map(d => 
        d.id === found.decisionId ? { ...d, searchCount: d.searchCount + 1 } : d
      ));
    } else {
      setSearchResult(null);
      message.warning('Không tìm thấy dữ liệu phù hợp!');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#001529', padding: '0 20px' }}>
        <h2 style={{ color: 'white', margin: 0, lineHeight: '64px' }}>Hệ Thống Quản Lý & Tra Cứu Văn Bằng Tốt Nghiệp</h2>
      </Header>

      <Content style={{ padding: '24px 50px' }}>
        <div style={{ background: '#fff', padding: 24, minHeight: 400, borderRadius: 8 }}>
          <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
            
            <TabPane tab="1. Cấu hình Phụ lục" key="1">
              <Form form={configForm} layout="inline" onFinish={handleAddField} style={{ marginBottom: 20 }}>
                <Form.Item name="name" rules={[{ required: true, message: 'Nhập tên trường' }]}>
                  <Input placeholder="Tên trường (VD: Nơi sinh)" />
                </Form.Item>
                <Form.Item name="type" rules={[{ required: true, message: 'Chọn kiểu' }]}>
                  <Select placeholder="Kiểu dữ liệu" style={{ width: 150 }}>
                    <Option value="string">Text (String)</Option>
                    <Option value="number">Số (Number)</Option>
                    <Option value="date">Ngày tháng (Date)</Option>
                  </Select>
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit">Thêm trường mới</Button>
                </Form.Item>
              </Form>
              <Table dataSource={templateFields} columns={configColumns} rowKey="id" pagination={false} />

              <Modal title="Sửa trường thông tin" visible={isEditModalVisible} onOk={editConfigForm.submit} onCancel={() => { setIsEditModalVisible(false); editConfigForm.resetFields(); }} okText="Lưu thay đổi" cancelText="Hủy">
                <Form form={editConfigForm} layout="vertical" onFinish={handleEditSave}>
                  <Form.Item name="name" label="Tên trường" rules={[{ required: true }]}>
                    <Input placeholder="Tên trường (VD: Nơi sinh)" />
                  </Form.Item>
                  <Form.Item name="type" label="Kiểu dữ liệu" rules={[{ required: true }]}>
                    <Select placeholder="Kiểu dữ liệu" style={{ width: '100%' }}>
                      <Option value="string">Text (String)</Option>
                      <Option value="number">Số (Number)</Option>
                      <Option value="date">Ngày tháng (Date)</Option>
                    </Select>
                  </Form.Item>
                </Form>
              </Modal>
            </TabPane>

            <TabPane tab="2. Quản lý Sổ" key="2">
              <Form form={registryForm} layout="inline" onFinish={handleAddRegistry} style={{ marginBottom: 20 }}>
                <Form.Item name="year" rules={[{ required: true, message: 'Nhập năm' }]}>
                  <InputNumber placeholder="Năm (VD: 2026)" style={{ width: 150 }} />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit">Mở Sổ Mới</Button>
                </Form.Item>
              </Form>
              <Table dataSource={registries} columns={registryColumns} rowKey="id" pagination={false} />
            </TabPane>

            <TabPane tab="3. Quản lý Quyết định" key="3">
              <Form form={decisionForm} layout="inline" onFinish={handleAddDecision} style={{ marginBottom: 20 }}>
                <Form.Item name="decisionNo" rules={[{ required: true }]}>
                  <Input placeholder="Số Quyết định" />
                </Form.Item>
                <Form.Item name="date" rules={[{ required: true }]}>
                  <DatePicker placeholder="Ngày ban hành" />
                </Form.Item>
                <Form.Item name="summary" rules={[{ required: true }]}>
                  <Input placeholder="Trích yếu" />
                </Form.Item>
                <Form.Item name="registryId" rules={[{ required: true }]}>
                  <Select placeholder="Chọn Sổ lưu trữ" style={{ width: 150 }}>
                    {registries.map(r => <Option key={r.id} value={r.id}>Sổ năm {r.year}</Option>)}
                  </Select>
                </Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit">Thêm QĐ</Button>
                </Form.Item>
              </Form>
              <Table dataSource={decisions} columns={decisionColumns} rowKey="id" />
            </TabPane>

            <TabPane tab="4. Nhập Văn Bằng" key="4">
              <Form form={addDiplomaForm} layout="vertical" onFinish={handleSaveDiploma} style={{ maxWidth: 800 }}>
                <Form.Item name="decisionId" label="Thuộc Quyết định tốt nghiệp" rules={[{ required: true }]}>
                  <Select onChange={handleDecisionChange} placeholder="Chọn quyết định">
                    {decisions.map(d => <Option key={d.id} value={d.id}>{d.decisionNo} - {d.summary}</Option>)}
                  </Select>
                </Form.Item>

                <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                  <Form.Item name="registryNo" label="Số vào sổ">
                    <Input disabled placeholder="Hệ thống tự cấp" style={{ width: 200, fontWeight: 'bold', color: 'red' }} />
                  </Form.Item>
                  <Form.Item name="diplomaNo" label="Số hiệu văn bằng" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item name="studentId" label="Mã sinh viên" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                </Space>

                <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                  <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true }]}>
                    <Input style={{ width: 300 }} />
                  </Form.Item>

                  {/* THÊM LOGIC RÀNG BUỘC PHẢI ĐỦ 18 TUỔI */}
                  <Form.Item 
                    name="dob" 
                    label="Ngày sinh" 
                    rules={[
                      { required: true, message: 'Vui lòng chọn ngày sinh' },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();
                          const dob = new Date(value); // Ép kiểu về Date
                          const today = new Date();
                          let age = today.getFullYear() - dob.getFullYear();
                          const monthDiff = today.getMonth() - dob.getMonth();
                          
                          // Kiểm tra nếu chưa qua sinh nhật năm nay thì trừ đi 1 tuổi
                          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                            age--;
                          }
                          
                          if (age < 18) {
                            return Promise.reject(new Error('Sinh viên phải từ đủ 18 tuổi trở lên!'));
                          }
                          return Promise.resolve();
                        }
                      }
                    ]}
                  >
                    <DatePicker format="DD/MM/YYYY" style={{ width: 200 }} />
                  </Form.Item>
                </Space>

                <div style={{ padding: '16px 24px', background: '#fafafa', border: '1px dashed #d9d9d9', borderRadius: 8, marginTop: 16 }}>
                  <h4 style={{ color: '#1890ff', marginBottom: 16 }}>Thông tin cấu hình động (Phụ lục)</h4>
                  <Space style={{ display: 'flex', flexWrap: 'wrap' }} align="baseline">
                    
                    {/* THÊM LOGIC RÀNG BUỘC ĐIỂM TRUNG BÌNH <= 10 */}
                    {templateFields.map(field => {
                      // Kiểm tra xem trường hiện tại có chữ "điểm" trong tên không
                      const isScoreField = field.type === 'number' && field.name.toLowerCase().includes('điểm');
                      
                      return (
                        <Form.Item 
                          key={field.id} 
                          name={['dynamicData', field.id]} 
                          label={field.name}
                          rules={isScoreField ? [
                            { type: 'number', max: 10, message: 'Điểm không được lớn hơn 10' },
                            { type: 'number', min: 0, message: 'Điểm không được nhỏ hơn 0' }
                          ] : []}
                        >
                          {field.type === 'string' && <Input />}
                          
                          {/* Khóa cả UI không cho nhập quá 10 nếu là trường điểm */}
                          {field.type === 'number' && (
                            <InputNumber 
                              style={{ width: '100%' }} 
                              min={isScoreField ? 0 : undefined} 
                              max={isScoreField ? 10 : undefined} 
                            />
                          )}
                          
                          {field.type === 'date' && <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />}
                        </Form.Item>
                      );
                    })}
                  </Space>
                </div>

                <Button type="primary" htmlType="submit" size="large" style={{ marginTop: 24, width: '100%' }}>Lưu thông tin văn bằng</Button>
              </Form>
            </TabPane>

            <TabPane tab="5. Tra cứu Văn Bằng" key="5">
              <Card title="Cổng tra cứu thông tin (Nhập ít nhất 2 thông tin)" bordered={false} style={{ background: '#f9f9f9' }}>
                <Form form={searchForm} layout="inline" onFinish={handleSearch}>
                  <Form.Item name="studentId"><Input placeholder="Mã sinh viên" /></Form.Item>
                  <Form.Item name="diplomaNo"><Input placeholder="Số hiệu văn bằng" /></Form.Item>
                  <Form.Item name="registryNo"><Input placeholder="Số vào sổ" /></Form.Item>
                  <Form.Item name="fullName"><Input placeholder="Họ và tên" /></Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit">🔍 Tra cứu</Button>
                  </Form.Item>
                  <Form.Item>
                    <Button onClick={() => { searchForm.resetFields(); setSearchResult(null); }}>Làm mới</Button>
                  </Form.Item>
                </Form>

                {searchResult && (
                  <Descriptions title="Kết quả tra cứu" bordered style={{ marginTop: 24, background: '#fff' }} column={2}>
                    <Descriptions.Item label="Họ tên"><strong>{searchResult.fullName}</strong></Descriptions.Item>
                    <Descriptions.Item label="Mã sinh viên">{searchResult.studentId}</Descriptions.Item>
                    <Descriptions.Item label="Số hiệu văn bằng"><span style={{ color: 'red' }}>{searchResult.diplomaNo}</span></Descriptions.Item>
                    <Descriptions.Item label="Số vào sổ">{searchResult.registryNo}</Descriptions.Item>
                    <Descriptions.Item label="Thuộc Quyết định">
                      {decisions.find(d => d.id === searchResult.decisionId)?.decisionNo}
                    </Descriptions.Item>
                    
                    {templateFields.map(field => (
                      <Descriptions.Item key={field.id} label={field.name}>
                        {searchResult.dynamicData && searchResult.dynamicData[field.id] ? String(searchResult.dynamicData[field.id]) : 'Không có dữ liệu'}
                      </Descriptions.Item>
                    ))}
                  </Descriptions>
                )}
              </Card>
            </TabPane>

          </Tabs>
        </div>
      </Content>
    </Layout>
  );
}