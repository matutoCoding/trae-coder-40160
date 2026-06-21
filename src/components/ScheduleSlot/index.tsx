import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';
import { ScheduleSlot as ScheduleSlotType } from '@/types';
import StatusBadge from '../StatusBadge';

interface ScheduleSlotProps {
  slot: ScheduleSlotType;
  artisanName?: string;
  onClick?: () => void;
}

const ScheduleSlot: React.FC<ScheduleSlotProps> = ({ slot, artisanName, onClick }) => {
  return (
    <View
      className={classnames(styles.slot, {
        [styles.slotAvailable]: slot.status === 'available',
        [styles.slotDisabled]: slot.status !== 'available'
      })}
      onClick={slot.status === 'available' ? onClick : undefined}
    >
      <View className={styles.slotTime}>
        <Text className={styles.timeText}>{slot.startTime}</Text>
        <Text className={styles.timeDash}>-</Text>
        <Text className={styles.timeText}>{slot.endTime}</Text>
      </View>

      <View className={styles.slotContent}>
        {artisanName && (
          <Text className={styles.artisanName}>{artisanName}</Text>
        )}
        {slot.sealContent && (
          <Text className={styles.sealContent}>印文: {slot.sealContent}</Text>
        )}
        {slot.customerName && slot.status !== 'available' && (
          <Text className={styles.customerName}>{slot.customerName}</Text>
        )}
      </View>

      <View className={styles.slotStatus}>
        <StatusBadge status={slot.status} size="sm" />
      </View>
    </View>
  );
};

export default ScheduleSlot;
