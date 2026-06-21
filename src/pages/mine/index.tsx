import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import styles from './index.module.scss';
import { useApp } from '@/store/AppContext';
import { getStatusColor, getStatusText } from '@/utils';

const MINE_HISTORY = [
  {
    id: 'h1',
    type: 'queue' as const,
    title: '现场排队取号',
    status: 'served',
    date: '2026-06-20 14:30',
    details: '号码 A015，篆刻师：陈墨轩，印文：厚德载物'
  },
  {
    id: 'h2',
    type: 'booking' as const,
    title: '档期预约',
    status: 'completed',
    date: '2026-06-18 10:00',
    details: '篆刻师：李砚秋，时段：14:00-15:00，印文：宁静致远'
  },
  {
    id: 'h3',
    type: 'standby' as const,
    title: '候补补位',
    status: 'missed',
    date: '2026-06-15 09:00',
    details: '篆刻师：王石泉，过号未到，已重新排队'
  }
];

const MinePage: React.FC = () => {
  const { queueTickets, scheduleSlots, standbyEntries, sealDrafts } = useApp();

  const servedCount = queueTickets.filter(t => t.status === 'served').length;
  const bookedCount = scheduleSlots.filter(s => s.status === 'booked' || s.status === 'completed').length;
  const standbyCount = standbyEntries.filter(e => e.status === 'confirmed').length;
  const draftCount = sealDrafts.filter(d => d.status === 'confirmed').length;

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.profileHeader}>
        <View className={styles.profileInfo}>
          <View className={styles.avatar}>
            <Text className={styles.avatarText}>印</Text>
          </View>
          <View className={styles.profileDetails}>
            <Text className={styles.userName}>篆刻爱好者</Text>
            <Text className={styles.userTitle}>VIP 会员 · 累计篆刻 12 枚</Text>
          </View>
        </View>
      </View>

      <View className={styles.statsCard}>
        <View className={styles.statsItem}>
          <Text className={styles.statsNumber}>{servedCount}</Text>
          <Text className={styles.statsLabel}>排队服务</Text>
        </View>
        <View className={styles.statsItem}>
          <Text className={styles.statsNumber}>{bookedCount}</Text>
          <Text className={styles.statsLabel}>档期预约</Text>
        </View>
        <View className={styles.statsItem}>
          <Text className={styles.statsNumber}>{standbyCount}</Text>
          <Text className={styles.statsLabel}>候补成功</Text>
        </View>
        <View className={styles.statsItem}>
          <Text className={styles.statsNumber}>{draftCount}</Text>
          <Text className={styles.statsLabel}>样稿确认</Text>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>过号规则说明</Text>
        <View className={styles.missedSection}>
          <Text className={styles.missedTitle}>📢 排队叫号规则</Text>
          <Text className={styles.missedRule}>
            1. 叫号后请在 <Text className={styles.missedHighlight}>5分钟内</Text> 到达柜台办理{'\n'}
            2. 未按时到达视为过号，将移至队尾重新排队{'\n'}
            3. 累计过号 <Text className={styles.missedHighlight}>3次</Text>，当日号码将自动作废{'\n'}
            4. 档期预约后需 <Text className={styles.missedHighlight}>15分钟内</Text> 到店确认，超时自动释放
          </Text>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>历史记录</Text>
        {MINE_HISTORY.map(record => (
          <View key={record.id} className={styles.historyItem}>
            <View className={styles.historyHeader}>
              <Text className={styles.historyTitle}>{record.title}</Text>
              <View
                className={styles.historyStatus}
                style={{
                  backgroundColor: `${getStatusColor(record.status)}15`,
                  color: getStatusColor(record.status)
                }}
              >
                <Text>{getStatusText(record.status)}</Text>
              </View>
            </View>
            <Text className={styles.historyDate}>{record.date}</Text>
            <Text className={styles.historyDetails}>{record.details}</Text>
          </View>
        ))}
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>更多功能</Text>
        <View className={styles.menuList}>
          <View className={styles.menuItem}>
            <View className={styles.menuLeft}>
              <View className={styles.menuIcon}>
                <Text className={styles.menuIconText}>印</Text>
              </View>
              <Text className={styles.menuText}>我的印章</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
          <View className={styles.menuItem}>
            <View className={styles.menuLeft}>
              <View className={styles.menuIcon}>
                <Text className={styles.menuIconText}>稿</Text>
              </View>
              <Text className={styles.menuText}>样稿管理</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
          <View className={styles.menuItem}>
            <View className={styles.menuLeft}>
              <View className={styles.menuIcon}>
                <Text className={styles.menuIconText}>师</Text>
              </View>
              <Text className={styles.menuText}>关注篆刻师</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
          <View className={styles.menuItem}>
            <View className={styles.menuLeft}>
              <View className={styles.menuIcon}>
                <Text className={styles.menuIconText}>设</Text>
              </View>
              <Text className={styles.menuText}>系统设置</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default MinePage;
