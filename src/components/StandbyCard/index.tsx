import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import { StandbyEntry } from '@/types';
import StatusBadge from '../StatusBadge';
import { maskPhone, formatDateTime } from '@/utils';

interface StandbyCardProps {
  entry: StandbyEntry;
  onConfirm?: () => void;
  onCancel?: () => void;
}

const StandbyCard: React.FC<StandbyCardProps> = ({ entry, onConfirm, onCancel }) => {
  return (
    <View className={styles.card}>
      <View className={styles.cardHeader}>
        <View className={styles.positionSection}>
          <View className={styles.positionBadge}>
            <Text className={styles.positionNumber}>#{entry.position}</Text>
          </View>
          <View className={styles.positionInfo}>
            <Text className={styles.artisanName}>{entry.artisanName}</Text>
            <Text className={styles.preferredDate}>期望日期: {entry.preferredDate}</Text>
          </View>
        </View>
        <StatusBadge status={entry.status} size="md" />
      </View>

      <View className={styles.cardBody}>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>候补人</Text>
          <Text className={styles.infoValue}>{entry.customerName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>联系电话</Text>
          <Text className={styles.infoValue}>{maskPhone(entry.customerPhone)}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>印章类型</Text>
          <Text className={styles.infoValue}>{entry.sealType}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>印文内容</Text>
          <Text className={styles.infoValue}>{entry.sealContent}</Text>
        </View>
      </View>

      <View className={styles.cardFooter}>
        <Text className={styles.createTime}>
          登记时间: {formatDateTime(entry.createdAt)}
        </Text>
        {entry.status === 'notified' && (
          <View className={styles.actionButtons}>
            {onCancel && (
              <View className={styles.cancelButton} onClick={onCancel}>
                <Text className={styles.cancelText}>放弃</Text>
              </View>
            )}
            {onConfirm && (
              <View className={styles.confirmButton} onClick={onConfirm}>
                <Text className={styles.confirmText}>确认补位</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default StandbyCard;
