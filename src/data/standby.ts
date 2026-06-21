import { StandbyEntry, SealDraft } from '@/types';

export const mockStandbyEntries: StandbyEntry[] = [
  {
    id: 'sb1',
    customerName: '何先生',
    customerPhone: '13800138020',
    artisanId: 'a1',
    artisanName: '陈墨轩',
    preferredDate: '2026-06-21',
    sealContent: '何氏藏书',
    sealType: '藏书章',
    status: 'waiting',
    position: 1,
    createdAt: '2026-06-21T08:30:00Z'
  },
  {
    id: 'sb2',
    customerName: '许女士',
    customerPhone: '13800138021',
    artisanId: 'a1',
    artisanName: '陈墨轩',
    preferredDate: '2026-06-21',
    sealContent: '许静',
    sealType: '姓名章',
    status: 'waiting',
    position: 2,
    createdAt: '2026-06-21T08:45:00Z'
  },
  {
    id: 'sb3',
    customerName: '邓先生',
    customerPhone: '13800138022',
    artisanId: 'a3',
    artisanName: '王石泉',
    preferredDate: '2026-06-21',
    sealContent: '邓氏家藏',
    sealType: '收藏章',
    status: 'notified',
    position: 1,
    createdAt: '2026-06-21T08:00:00Z',
    notifiedAt: '2026-06-21T09:10:00Z',
    expiresAt: '2026-06-21T09:25:00Z'
  },
  {
    id: 'sb4',
    customerName: '冯女士',
    customerPhone: '13800138023',
    artisanId: 'a2',
    artisanName: '李砚秋',
    preferredDate: '2026-06-22',
    sealContent: '冯丽',
    sealType: '姓名章',
    status: 'waiting',
    position: 1,
    createdAt: '2026-06-21T09:00:00Z'
  },
  {
    id: 'sb5',
    customerName: '罗先生',
    customerPhone: '13800138024',
    artisanId: 'a4',
    artisanName: '张雪梅',
    preferredDate: '2026-06-21',
    sealContent: '永结同心',
    sealType: '情侣对章',
    status: 'confirmed',
    position: 1,
    createdAt: '2026-06-20T18:00:00Z',
    notifiedAt: '2026-06-21T08:00:00Z'
  }
];

export const mockSealDrafts: SealDraft[] = [
  {
    id: 'd1',
    customerName: '罗先生',
    content: '永结同心',
    style: '细朱文圆章',
    image: 'https://picsum.photos/id/1074/400/400',
    status: 'pending',
    createdAt: '2026-06-21T08:30:00Z'
  },
  {
    id: 'd2',
    customerName: '林先生',
    content: '林氏之玺',
    style: '汉印白文',
    image: 'https://picsum.photos/id/1025/400/400',
    status: 'confirmed',
    createdAt: '2026-06-20T15:00:00Z',
    confirmedAt: '2026-06-20T16:30:00Z'
  },
  {
    id: 'd3',
    customerName: '杨女士',
    content: '杨柳依依',
    style: '古玺朱文',
    image: 'https://picsum.photos/id/1015/400/400',
    status: 'rejected',
    createdAt: '2026-06-19T10:00:00Z',
    feedback: '建议字体改为小篆风格'
  }
];
