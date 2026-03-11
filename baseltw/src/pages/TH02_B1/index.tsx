import { useState } from 'react'; 
import { Button, Card, Typography, Space, List, Tag } from 'antd';

const { Title, Text } = Typography;

type Choice = 'Kéo' | 'Búa' | 'Bao';
type GameResult = 'Thắng' | 'Thua' | 'Hòa';

interface HistoryRecord {
  player: Choice;
  computer: Choice;
  result: GameResult;
}
const CHOICES: Choice[] = ['Kéo', 'Búa', 'Bao'];

const getResult = (player: Choice, computer: Choice): GameResult => {
  if (player === computer) return 'Hòa';
  if (
    (player === 'Kéo' && computer === 'Bao') ||
    (player === 'Búa' && computer === 'Kéo') ||
    (player === 'Bao' && computer === 'Búa')
  ) {
    return 'Thắng';
  }
  return 'Thua';
};

const RockPaperScissors = () => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  const handlePlay = (playerChoice: Choice) => {
    const computerChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
    const result = getResult(playerChoice, computerChoice);

    setHistory([{ player: playerChoice, computer: computerChoice, result }, ...history]);
  };

  // Hàm xử lý xóa lịch sử
  const handleClearHistory = () => {
    setHistory([]);
  };

  const getTagColor = (result: GameResult) => {
    if (result === 'Thắng') return 'green';
    if (result === 'Thua') return 'red';
    return 'default'; 
  };

  return (
    <Card title="Trò Chơi Oẳn Tù Tì" style={{ maxWidth: 450, margin: '40px auto', textAlign: 'center' }}>
      
      <Space size="large">
        {CHOICES.map(choice => (
          <Button key={choice} type="primary" size="large" onClick={() => handlePlay(choice)}>
            {choice}
          </Button>
        ))}
      </Space>

      {/* Khu vực Tiêu đề và Nút xóa lịch sử */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 30, marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Lịch sử đấu</Title>
        <Button 
          danger 
          onClick={handleClearHistory} 
          disabled={history.length === 0} // Vô hiệu hóa nút nếu mảng lịch sử trống
        >
          Xóa lịch sử
        </Button>
      </div>

      <List
        size="small"
        bordered
        dataSource={history}
        renderItem={(item, index) => (
          <List.Item>
            <Text>
              Ván {history.length - index}: Bạn ra <b>{item.player}</b> vs Máy ra <b>{item.computer}</b>
            </Text>
            <Tag color={getTagColor(item.result)}>{item.result}</Tag>
          </List.Item>
        )}
      />
    </Card>
  );
};
export default RockPaperScissors;