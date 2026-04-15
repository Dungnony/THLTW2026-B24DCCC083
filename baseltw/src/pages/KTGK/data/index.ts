import { ManagerEnum, RoomTypeEnum } from '../enum';
import { Room } from '../interfaces';

export const ROOM_TYPES = Object.values(RoomTypeEnum);
export const MANAGERS = Object.values(ManagerEnum);

export const initialData: Room[] = [
  {
    id: 'P001',
    name: 'Phòng 101',
    capacity: 40,
    type: RoomTypeEnum.Theory,
    manager: ManagerEnum.Dang,
  },
  {
    id: 'LAB01',
    name: 'Phòng Lab Máy tính',
    capacity: 25,
    type: RoomTypeEnum.Practice,
    manager: ManagerEnum.Ha,
  },
  {
    id: 'HT01',
    name: 'Hội trường A',
    capacity: 200,
    type: RoomTypeEnum.Hall,
    manager: ManagerEnum.Anh,
  },
   {
    id: 'P402',
    name: 'Phòng 402 ',
    capacity: 50,
    type: RoomTypeEnum.Theory,
    manager: ManagerEnum.My,
  },
];
