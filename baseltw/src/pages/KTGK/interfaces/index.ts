import { ManagerEnum, RoomTypeEnum } from '../enum';

export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: RoomTypeEnum;
  manager: ManagerEnum;
}
