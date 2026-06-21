import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import { getStatusText, getStatusColor } from '@/utils';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const color = getStatusColor(status);
  const text = getStatusText(status);

  return (
    <View
      className={size === 'md' ? styles.badgeMd : styles.badgeSm}
      style={{ backgroundColor: `${color}15`, color }}
    >
      <Text style={{ color }}>{text}</Text>
    </View>
  );
};

export default StatusBadge;
