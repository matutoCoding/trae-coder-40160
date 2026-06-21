import React, { useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import { useApp } from '@/store/AppContext';
import { formatDateTime } from '@/utils';

const typeConfig: Record<string, { icon: string; color: string; label: string }> = {
  queue: { icon: '排', color: '#C8102E', label: '排队叫号' },
  calling: { icon: '叫', color: '#D4AF37', label: '叫号通知' },
  service: { icon: '服', color: '#52C41A', label: '服务确认' },
  missed: { icon: '过', color: '#FA8C16', label: '过号处理' },
  schedule: { icon: '期', color: '#1890FF', label: '排期预约' },
  standby: { icon: '候', color: '#722ED1', label: '候补补位' },
  draft: { icon: '稿', color: '#13C2C2', label: '样稿确认' }
};

const MinePage: React.FC = () => {
  const {
    queueTickets,
    scheduleSlots,
    standbyEntries,
    sealDrafts,
    historyRecords,
    servedCount,
    cancelledCount,
    releaseExpiredSlots,
    resetToMock
  } = useApp();

  useDidShow(() => {
    releaseExpiredSlots();
  });

  const bookedCount = scheduleSlots.filter(s =>
    s.status === 'booked' || s.status === 'completed' || s.status === 'pending'
  ).length;
  const confirmedStandbyCount = standbyEntries.filter(e => e.status === 'confirmed').length;
  const draftCount = sealDrafts.filter(d => d.status === 'confirmed').length;
  const pendingCount = scheduleSlots.filter(s => s.status === 'pending').length;
  const notifiedCount = standbyEntries.filter(s => s.status === 'notified').length;

  const handleReset = useCallback(() => {
    Taro.showModal({
      title: '重置演示数据',
      content: '此操作将清空所有排队、预约、候补等操作记录，恢复到初始演示数据。\n\n所有本地存储的操作历史也将被清除。\n\n确定要重置吗？',
      confirmText: '确定重置',
      confirmColor: '#C8102E',
      success: (res) => {
        if (res.confirm) {
          resetToMock();
          Taro.showToast({ title: '已重置演示数据', icon: 'success' });
        }
      }
    });
  }, [resetToMock]);

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.profileHeader}>
        <View className={styles.profileInfo}>
          <View className={styles.avatar}>
            <Text className={styles.avatarText}>印</Text>
          </View>
          <View className={styles.profileDetails}>
            <Text className={styles.userName}>篆刻管理服务端</Text>
            <Text className={styles.userTitle}>所有操作实时记录 · 本地持久化保存</Text>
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
          <Text className={styles.statsNumber}>{confirmedStandbyCount}</Text>
          <Text className={styles.statsLabel}>候补成功</Text>
        </View>
        <View className={styles.statsItem}>
          <Text className={styles.statsNumber}>{draftCount}</Text>
          <Text className={styles.statsLabel}>样稿确认</Text>
        </View>
      </View>

      <View className={styles.dataStatusCard}>
        <View style={{ flex: 1 }}>
          <Text className={styles.dataStatusTitle}>本地数据状态</Text>
          <Text className={styles.dataStatusDesc}>
            当前共有 {queueTickets.length} 条排队记录，{scheduleSlots.length} 条排期，{standbyEntries.length} 条候补，{sealDrafts.length} 条样稿
          </Text>
          {cancelledCount > 0 && (
            <Text className={styles.dataStatusWarn}>
              ⚠️ {cancelledCount} 条号码因连续过号3次已作废
            </Text>
          )}
          {pendingCount > 0 && (
            <Text className={styles.dataStatusInfo}>
              ⏰ {pendingCount} 个预约待确认，{notifiedCount} 位候补待补位
            </Text>
          )}
        </View>
        <View className={styles.resetBtn} onClick={handleReset}>
          <Text className={styles.resetBtnText}>重置演示</Text>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>过号/超时规则说明</Text>
        <View className={styles.missedSection}>
          <Text className={styles.missedTitle}>📢 排队叫号过号规则</Text>
          <Text className={styles.missedRule}>
            1. 叫号后请在 <Text style={{ color: '#C8102E', fontWeight: 600 }}>5分钟内</Text> 到达柜台办理{'\n'}
            2. 未按时到达视为过号，将移至队尾重新排队{'\n'}
            3. 累计过号 <Text style={{ color: '#C8102E', fontWeight: 600 }}>3次</Text>，当日号码将自动作废{'\n'}
            4. 作废号码不再出现在等待队列，需重新取号
          </Text>
          <View style={{ height: 24 }} />
          <Text className={styles.missedTitle}>⏰ 档期超时释放规则</Text>
          <Text className={styles.missedRule}>
            1. 预约后需在 <Text style={{ color: '#C8102E', fontWeight: 600 }}>15分钟内</Text> 到店确认身份{'\n'}
            2. 超时未确认自动释放该档期，变更为可预约状态{'\n'}
            3. 释放同时自动通知候补队列排在首位的客户补位{'\n'}
            4. 候补客户需在 <Text style={{ color: '#C8102E', fontWeight: 600 }}>10分钟内</Text> 确认是否接受补位
          </Text>
        </View>
      </View>

      <View className={styles.section}>
        <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Text className={styles.sectionTitle}>操作历史记录</Text>
          <Text style={{ fontSize: 24, color: '#999' }}>共 {historyRecords.length} 条</Text>
        </View>
        {historyRecords.length === 0 ? (
          <View className={styles.historyEmpty}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>📜</Text>
            <Text className={styles.historyEmptyText}>暂无操作记录</Text>
            <Text style={{ fontSize: 24, color: '#bbb', marginTop: 8 }}>
              取号、预约、候补、确认等操作将自动记录
            </Text>
          </View>
        ) : (
          historyRecords.slice(0, 50).map(record => {
            const cfg = typeConfig[record.type] || { icon: '记', color: '#999', label: '系统' };
            return (
              <View key={record.id} className={styles.historyItem}>
                <View className={styles.historyIconWrap} style={{ backgroundColor: `${cfg.color}15` }}>
                  <Text style={{ color: cfg.color, fontSize: 28, fontWeight: 600 }}>{cfg.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text className={styles.historyTitle}>{record.title}</Text>
                    <Text style={{ fontSize: 22, color: '#bbb' }}>{cfg.label}</Text>
                  </View>
                  <Text className={styles.historyDate}>{formatDateTime(record.createdAt)}</Text>
                  {record.detail && (
                    <Text className={styles.historyDetails}>{record.detail}</Text>
                  )}
                </View>
              </View>
            );
          })
        )}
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

      <View style={{ padding: '32rpx 0 48rpx', textAlign: 'center' }}>
        <Text style={{ fontSize: 22, color: '#ccc' }}>印章篆刻定制管理系统 · v1.0</Text>
      </View>
    </ScrollView>
  );
};

export default MinePage;
