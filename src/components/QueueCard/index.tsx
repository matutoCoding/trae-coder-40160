import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';
import { QueueTicket } from '@/types';
import StatusBadge from '../StatusBadge';
import SealStamp from '../SealStamp';
import { maskPhone } from '@/utils';

interface QueueCardProps {
  ticket: QueueTicket;
  isCurrent?: boolean;
  onClick?: () => void;
}

const QueueCard: React.FC<QueueCardProps> = ({ ticket, isCurrent, onClick }) => {
  return (
    <View
      className={classnames(styles.card, {
        [styles.cardCurrent]: isCurrent,
        [styles.cardCalling]: ticket.status === 'calling'
      })}
      onClick={onClick}
    >
      <View className={styles.cardHeader}>
        <View className={styles.numberSection}>
          <SealStamp text={ticket.number} size="md" />
          <View className={styles.numberInfo}>
            <Text className={styles.ticketNumber}>{ticket.number}</Text>
            <Text className={styles.ticketType}>
              {ticket.type === 'vip' ? 'VIP 客户' : '普通号'}
            </Text>
          </View>
        </View>
        <StatusBadge status={ticket.status} size="md" />
      </View>

      <View className={styles.cardBody}>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>客户姓名</Text>
          <Text className={styles.infoValue}>{ticket.customerName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>联系电话</Text>
          <Text className={styles.infoValue}>{maskPhone(ticket.customerPhone)}</Text>
        </View>
        {ticket.sealContent && (
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>印文内容</Text>
            <Text className={styles.infoValue}>{ticket.sealContent}</Text>
          </View>
        )}
        {ticket.sealType && (
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>印章类型</Text>
            <Text className={styles.infoValue}>{ticket.sealType}</Text>
          </View>
        )}
      </View>

      <View className={styles.cardFooter}>
        {ticket.status === 'waiting' && (
          <View className={styles.waitInfo}>
            <Text className={styles.waitLabel}>预计等待</Text>
            <Text className={styles.waitValue}>约 {ticket.estimatedWait} 分钟</Text>
          </View>
        )}
        {ticket.missCount > 0 && (
          <View className={styles.missInfo}>
            <Text className={styles.missText}>过号次数: {ticket.missCount}/3</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default QueueCard;
