import { QueueTicket, CallRecord } from '@/types';

export const mockQueue: QueueTicket[] = [
  {
    id: 'q1',
    number: 'A023',
    type: 'regular',
    status: 'waiting',
    customerName: '张先生',
    customerPhone: '13800138001',
    estimatedWait: 30,
    missCount: 0,
    createdAt: '2026-06-21T09:15:00Z',
    sealContent: '厚德载物',
    sealType: '姓名章'
  },
  {
    id: 'q2',
    number: 'A024',
    type: 'regular',
    status: 'waiting',
    customerName: '李女士',
    customerPhone: '13800138002',
    estimatedWait: 45,
    missCount: 0,
    createdAt: '2026-06-21T09:20:00Z',
    sealContent: '宁静致远',
    sealType: '闲章'
  },
  {
    id: 'q3',
    number: 'V005',
    type: 'vip',
    status: 'waiting',
    customerName: '王总',
    customerPhone: '13800138003',
    estimatedWait: 15,
    missCount: 0,
    createdAt: '2026-06-21T09:25:00Z',
    sealContent: '王氏珍藏',
    sealType: '收藏章'
  },
  {
    id: 'q4',
    number: 'A025',
    type: 'regular',
    status: 'waiting',
    customerName: '赵先生',
    customerPhone: '13800138004',
    estimatedWait: 60,
    missCount: 1,
    createdAt: '2026-06-21T09:10:00Z',
    sealContent: '赵',
    sealType: '姓氏章'
  },
  {
    id: 'q5',
    number: 'A026',
    type: 'regular',
    status: 'waiting',
    customerName: '陈女士',
    customerPhone: '13800138005',
    estimatedWait: 75,
    missCount: 0,
    createdAt: '2026-06-21T09:30:00Z',
    sealContent: '梅花香自苦寒来',
    sealType: '引首章'
  },
  {
    id: 'q6',
    number: 'A027',
    type: 'regular',
    status: 'served',
    customerName: '刘先生',
    customerPhone: '13800138006',
    estimatedWait: 0,
    missCount: 0,
    createdAt: '2026-06-21T08:50:00Z',
    calledAt: '2026-06-21T09:05:00Z',
    servedAt: '2026-06-21T09:08:00Z',
    sealContent: '墨趣',
    sealType: '闲章'
  },
  {
    id: 'q7',
    number: 'A028',
    type: 'regular',
    status: 'missed',
    customerName: '孙先生',
    customerPhone: '13800138007',
    estimatedWait: 90,
    missCount: 2,
    createdAt: '2026-06-21T08:45:00Z',
    calledAt: '2026-06-21T09:12:00Z',
    sealContent: '孙之印信',
    sealType: '姓名章'
  },
  {
    id: 'q8',
    number: 'A029',
    type: 'regular',
    status: 'waiting',
    customerName: '周女士',
    customerPhone: '13800138008',
    estimatedWait: 90,
    missCount: 0,
    createdAt: '2026-06-21T09:35:00Z',
    sealContent: '周丽',
    sealType: '姓名章'
  }
];

export const mockCallingTicket: QueueTicket = {
  id: 'q0',
  number: 'A022',
  type: 'regular',
  status: 'calling',
  customerName: '吴先生',
  customerPhone: '13800138000',
  estimatedWait: 0,
  missCount: 0,
  createdAt: '2026-06-21T09:00:00Z',
  calledAt: '2026-06-21T09:30:00Z',
  sealContent: '吴印',
  sealType: '姓名章'
};

export const mockCallRecords: CallRecord[] = [
  {
    id: 'c1',
    ticketId: 'q6',
    ticketNumber: 'A027',
    callTime: '2026-06-21T09:05:00Z',
    result: 'arrived',
    customerName: '刘先生'
  },
  {
    id: 'c2',
    ticketId: 'q7',
    ticketNumber: 'A028',
    callTime: '2026-06-21T09:12:00Z',
    result: 'missed',
    customerName: '孙先生'
  }
];
