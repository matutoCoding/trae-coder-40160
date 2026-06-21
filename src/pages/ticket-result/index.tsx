import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { useApp } from '@/store/AppContext';
import { formatDateTime, maskPhone } from '@/utils';

const TicketResultPage: React.FC = () => {
  const { currentTicket } = useApp();

  const handleBackToQueue = () => {
    Taro.switchTab({
      url: '/pages/queue/index'
    });
  };

  const handleGoHome = () => {
    Taro.switchTab({
      url: '/pages/queue/index'
    });
  };

  if (!currentTicket) {
    return (
      <ScrollView className={styles.page}>
        <View style={{ padding: 100, textAlign: 'center' }}>
          <Text style={{ color: '#fff' }}>暂无取号信息</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.successIcon}>
        <Text className={styles.successIconText}>印</Text>
      </View>
      <Text className={styles.successTitle}>取号成功</Text>
      <Text className={styles.successSubtitle}>请留意叫号，准时到达办理</Text>

      <View className={styles.ticketCard}>
        <Text className={styles.ticketNumber}>{currentTicket.number}</Text>
        <Text className={styles.ticketType}>
          {currentTicket.type === 'vip' ? 'VIP 号码' : '普通号码'}
        </Text>
        <View className={styles.divider} />
        <View className={styles.infoList}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>客户姓名</Text>
            <Text className={styles.infoValue}>{currentTicket.customerName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>联系电话</Text>
            <Text className={styles.infoValue}>{maskPhone(currentTicket.customerPhone)}</Text>
          </View>
          {currentTicket.sealType && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>印章类型</Text>
              <Text className={styles.infoValue}>{currentTicket.sealType}</Text>
            </View>
          )}
          {currentTicket.sealContent && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>印文内容</Text>
              <Text className={styles.infoValue}>{currentTicket.sealContent}</Text>
            </View>
          )}
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>取号时间</Text>
            <Text className={styles.infoValue}>{formatDateTime(currentTicket.createdAt)}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>预计等待</Text>
            <Text className={styles.infoValue} style={{ color: '#DAA520' }}>
              约 {currentTicket.estimatedWait} 分钟
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.tipCard}>
        <Text className={styles.tipTitle}>📢 温馨提示</Text>
        <Text className={styles.tipText}>
          1. 叫号后请在 <Text className={styles.highlight}>5分钟内</Text> 到达柜台{'\n'}
          2. 过号将移至队尾重新排队，累计过号 <Text className={styles.highlight}>3次</Text> 自动作废{'\n'}
          3. 如需取消请提前通知工作人员{'\n'}
          4. 保持手机畅通，留意叫号通知
        </Text>
      </View>

      <View className={styles.buttonGroup}>
        <View className={styles.secondaryBtn} onClick={handleGoHome}>
          <Text className={styles.secondaryBtnText}>返回首页</Text>
        </View>
        <View className={styles.primaryBtn} onClick={handleBackToQueue}>
          <Text className={styles.primaryBtnText}>查看排队</Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default TicketResultPage;
