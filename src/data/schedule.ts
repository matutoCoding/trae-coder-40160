import { ScheduleSlot } from '@/types';

export const mockScheduleSlots: ScheduleSlot[] = [
  {
    id: 's1',
    artisanId: 'a1',
    date: '2026-06-21',
    startTime: '09:00',
    endTime: '10:00',
    status: 'available'
  },
  {
    id: 's2',
    artisanId: 'a1',
    date: '2026-06-21',
    startTime: '10:00',
    endTime: '11:00',
    status: 'available'
  },
  {
    id: 's3',
    artisanId: 'a1',
    date: '2026-06-21',
    startTime: '14:00',
    endTime: '15:00',
    status: 'booked',
    customerName: '郑先生',
    customerPhone: '13800138010',
    bookedAt: '2026-06-20T16:30:00Z',
    sealContent: '郑氏珍藏'
  },
  {
    id: 's4',
    artisanId: 'a1',
    date: '2026-06-21',
    startTime: '15:00',
    endTime: '16:00',
    status: 'pending',
    customerName: '黄女士',
    customerPhone: '13800138011',
    bookedAt: '2026-06-21T09:00:00Z',
    expiresAt: '2026-06-21T09:20:00Z',
    sealContent: '黄氏之印'
  },
  {
    id: 's5',
    artisanId: 'a1',
    date: '2026-06-21',
    startTime: '16:00',
    endTime: '17:00',
    status: 'available'
  },
  {
    id: 's6',
    artisanId: 'a2',
    date: '2026-06-21',
    startTime: '09:00',
    endTime: '10:00',
    status: 'available'
  },
  {
    id: 's7',
    artisanId: 'a2',
    date: '2026-06-21',
    startTime: '10:00',
    endTime: '11:00',
    status: 'available'
  },
  {
    id: 's8',
    artisanId: 'a2',
    date: '2026-06-21',
    startTime: '14:00',
    endTime: '15:00',
    status: 'available'
  },
  {
    id: 's9',
    artisanId: 'a3',
    date: '2026-06-21',
    startTime: '09:00',
    endTime: '10:00',
    status: 'completed',
    customerName: '林先生',
    customerPhone: '13800138012',
    bookedAt: '2026-06-20T10:00:00Z',
    sealContent: '林氏之玺'
  },
  {
    id: 's10',
    artisanId: 'a3',
    date: '2026-06-21',
    startTime: '10:00',
    endTime: '11:00',
    status: 'available'
  },
  {
    id: 's11',
    artisanId: 'a4',
    date: '2026-06-21',
    startTime: '09:00',
    endTime: '10:00',
    status: 'available'
  },
  {
    id: 's12',
    artisanId: 'a4',
    date: '2026-06-21',
    startTime: '14:00',
    endTime: '15:00',
    status: 'available'
  },
  {
    id: 's13',
    artisanId: 'a1',
    date: '2026-06-22',
    startTime: '09:00',
    endTime: '10:00',
    status: 'available'
  },
  {
    id: 's14',
    artisanId: 'a1',
    date: '2026-06-22',
    startTime: '10:00',
    endTime: '11:00',
    status: 'available'
  },
  {
    id: 's15',
    artisanId: 'a2',
    date: '2026-06-22',
    startTime: '14:00',
    endTime: '15:00',
    status: 'available'
  }
];
