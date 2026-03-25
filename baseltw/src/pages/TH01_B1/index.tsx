import { useState, useEffect } from 'react';
import { Card, InputNumber, Button, Typography, Space, message } from 'antd';
import { ReloadOutlined, SendOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const GuessGame = () => {
  const [target, setTarget] = useState<number>(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState<boolean>(false);
  

  const [messageApi, contextHolder] = message.useMessage();

  const initGame = () => {
    setTarget(Math.floor(Math.random() * 100) + 1);
    setHistory([]);
    setGuess(null);
    setGameOver(false);
    messageApi.info('Trò chơi mới! Hãy thử đoán số từ 1-100.');
  };

  useEffect(() => {
    setTarget(Math.floor(Math.random() * 100) + 1);
  }, []);

  const handleGuess = () => {
    if (guess === null) return;

    const newHistory = [guess, ...history];
    setHistory(newHistory);

    if (guess === target) {
      messageApi.success('Chúc mừng! Bạn đã đoán đúng! 🎉');
      setGameOver(true);
    } else if (newHistory.length >= 10) {
      messageApi.error(`Bạn đã hết lượt! Số đúng là ${target}. `);
      setGameOver(true);
    } else {
     
      messageApi.open({
        type: 'warning',
        content: guess < target ? 'Bạn đoán quá thấp!' : 'Bạn đoán quá cao!.',
      });
    }
    setGuess(null);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
      {contextHolder}
      
      <Card 
        title={<Title level={3}>Trò Chơi Đoán Số</Title>} 
        style={{ width: 400, textAlign: 'center', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}
      >
        <div style={{ marginBottom: 20 }}>
          <Text type="secondary">Số lần đã thử: </Text>
          <Text strong style={{ color: history.length > 7 ? '#ff4d4f' : '#1890ff' }}>
            {history.length} / 10
          </Text>
        </div>

        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Space>
            <InputNumber<number>
              min={1} 
              max={100}
              value={guess}
              placeholder="Nhập số"
              onChange={(val) => setGuess(val)}
              disabled={gameOver}
              onPressEnter={handleGuess}
              style={{ width: 140, borderRadius: '6px' }}
            />
            <Button 
              type="primary" 
              icon={<SendOutlined />} 
              onClick={handleGuess} 
              disabled={gameOver || guess === null}
              style={{ borderRadius: '6px' }}
            >
              Đoán
            </Button>
          </Space>

          {gameOver && (
            <Button 
              icon={<ReloadOutlined />} 
              onClick={initGame} 
              block 
              type="primary" 
              danger
              size="large"
              style={{ borderRadius: '6px' }}
            >
              Chơi lại
            </Button>
          )}
        </Space>
        <div style={{ marginTop: 30, textAlign: 'left', background: '#fafafa', padding: '15px', borderRadius: '8px' }}>
          <Text strong>Lịch sử: </Text>
          <div style={{ marginTop: 10 }}>
            {history.length > 0 ? (
              history.map((num, index) => (
                <Text key={index} code style={{ margin: '2px' }}>{num}</Text>
              ))
            ) : (
              <Text type="secondary" italic>Chưa có lượt đoán nào.</Text> 
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default GuessGame;