import dayjs from 'dayjs';

export const formatTime = (date: string | Date): string => {
  return dayjs(date).format('HH:mm');
};

export const formatDate = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD');
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

export const generateTicketNumber = (type: 'regular' | 'vip' = 'regular'): string => {
  const prefix = type === 'vip' ? 'V' : 'A';
  const num = Math.floor(Math.random() * 900 + 100);
  return `${prefix}${num}`;
};

export const generateId = (): string => {
  return `${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

export const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    waiting: '等待中',
    calling: '叫号中',
    served: '已服务',
    missed: '已过号',
    cancelled: '已取消',
    available: '可预约',
    booked: '已预约',
    pending: '待确认',
    expired: '已过期',
    completed: '已完成',
    notified: '待补位',
    confirmed: '已确认',
    rejected: '已拒绝'
  };
  return statusMap[status] || status;
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    waiting: '#DAA520',
    calling: '#C8102E',
    served: '#2E8B57',
    missed: '#8B7355',
    cancelled: '#C4B8A8',
    available: '#2E8B57',
    booked: '#DAA520',
    pending: '#165dff',
    expired: '#8B7355',
    completed: '#2E8B57',
    notified: '#C8102E',
    confirmed: '#2E8B57',
    rejected: '#C8102E'
  };
  return colorMap[status] || '#8B7355';
};

export const waitMinutes = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

export const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 11) return phone;
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
};
