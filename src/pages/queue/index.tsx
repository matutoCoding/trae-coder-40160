import React, { useState } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import { useApp } from '@/store/AppContext';
import QueueCard from '@/components/QueueCard';
import SealStamp from '@/components/SealStamp';

const SEAL_TYPES = ['姓名章', '闲章', '收藏章', '引首章', '压角章', '肖形章', '斋馆章', '情侣对章'];

const QueuePage: React.FC = () => {
  const {
    queueTickets,
    callingTicket,
    currentTicket,
    takeTicket,
    confirmArrival,
    markMissed,
    callNext,
    releaseExpiredSlots
  } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    sealContent: '',
    sealType: ''
  });
  const [callingAnimation, setCallingAnimation] = useState(false);

  useDidShow(() => {
    releaseExpiredSlots();
  });

  const waitingTickets = queueTickets.filter(t => t.status === 'waiting');
  const servedCount = queueTickets.filter(t => t.status === 'served').length;
  const missedCount = queueTickets.filter(t => t.missCount > 0).length;
  const cancelledCount = queueTickets.filter(t => t.status === 'cancelled').length;

  const handleTakeTicket = () => {
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!formData.customerName.trim()) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    if (!/^1\d{10}$/.test(formData.customerPhone)) {
      Taro.showToast({ title: '请输入正确手机号', icon: 'none' });
      return;
    }
    const ticket = takeTicket(formData);
    setShowModal(false);
    setFormData({ customerName: '', customerPhone: '', sealContent: '', sealType: '' });
    Taro.navigateTo({
      url: `/pages/ticket-result/index?id=${ticket.id}`
    });
  };

  const handleConfirmArrival = (ticketId: string) => {
    Taro.showModal({
      title: '确认到达',
      content: '确认客户已到达现场？确认后可继续叫下一位。',
      success: (res) => {
        if (res.confirm) {
          confirmArrival(ticketId);
          Taro.showToast({ title: '已确认', icon: 'success' });
          setTimeout(() => {
            if (waitingTickets.length > 0) {
              Taro.showToast({ title: `还有${waitingTickets.length}人等待，可叫下一位`, icon: 'none', duration: 2000 });
            }
          }, 800);
        }
      }
    });
  };

  const handleMarkMissed = (ticketId: string) => {
    Taro.showModal({
      title: '标记过号',
      content: '客户未在规定时间到达，是否标记为过号？\n\n• 未满3次：移至队尾重排\n• 已达3次：自动作废',
      confirmText: '确认过号',
      success: (res) => {
        if (res.confirm) {
          const result = markMissed(ticketId);
          if (result) {
            if (result.status === 'cancelled') {
              Taro.showModal({
                title: '过号作废',
                content: `号码 ${result.number} 连续过号${result.missCount}次，已自动作废。\n可点击"叫下一号"继续叫号。`,
                showCancel: false,
                confirmText: '知道了'
              });
            } else {
              Taro.showToast({
                title: `过号·排至队尾(第${result.missCount}次)`,
                icon: 'none',
                duration: 2000
              });
            }
          } else {
            Taro.showToast({ title: '已标记过号', icon: 'none' });
          }
        }
      }
    });
  };

  const handleCallNext = () => {
    if (callingTicket && callingTicket.status !== 'served') {
      Taro.showModal({
        title: '当前正在叫号',
        content: `号码 ${callingTicket.number} 正在叫号中，请先处理。\n\n确认到达 → 开始服务\n过号重排 → 移至队尾`,
        showCancel: false,
        confirmText: '知道了'
      });
      return;
    }

    setCallingAnimation(true);
    setTimeout(() => setCallingAnimation(false), 1500);

    const next = callNext();
    if (next) {
      Taro.vibrateShort && Taro.vibrateShort({ type: 'medium' });
    } else {
      Taro.showToast({ title: '暂无排队客户', icon: 'none' });
    }
  };

  return (
    <ScrollView scrollY className={styles.page}>
      {callingTicket && callingTicket.status !== 'served' ? (
        <View className={classnames(styles.callingSection, { [styles.callingFlash]: callingAnimation })}>
          <View className={styles.callingHeader}>
            <Text className={styles.callingTitle}>当前叫号</Text>
            <View className={styles.callingStatusPulse}>
              <View className={styles.pulseDot} />
              <Text className={styles.callingStatus}>叫号中</Text>
            </View>
          </View>
          <View className={styles.callingContent}>
            <Text className={styles.callingNumber}>{callingTicket.number}</Text>
            {callingTicket.missCount > 0 && (
              <View className={styles.missBadge}>
                <Text className={styles.missBadgeText}>过号{callingTicket.missCount}次</Text>
              </View>
            )}
          </View>
          <View className={styles.callingInfo}>
            <View className={styles.callingInfoRow}>
              <Text className={styles.callingInfoText}>客户:</Text>
              <Text className={styles.callingInfoValue}>{callingTicket.customerName}</Text>
            </View>
            {callingTicket.sealType && (
              <View className={styles.callingInfoRow}>
                <Text className={styles.callingInfoText}>类型:</Text>
                <Text className={styles.callingInfoValue}>{callingTicket.sealType}</Text>
              </View>
            )}
            {callingTicket.sealContent && (
              <View className={styles.callingInfoRow}>
                <Text className={styles.callingInfoText}>印文:</Text>
                <Text className={styles.callingInfoValue}>{callingTicket.sealContent}</Text>
              </View>
            )}
          </View>
          <View style={{ display: 'flex', gap: '24rpx', marginTop: '32rpx' }}>
            <View
              className={styles.cancelBtn}
              style={{ flex: 1, background: 'rgba(255,255,255,0.2)', border: 'none', height: '80rpx' }}
              onClick={() => handleMarkMissed(callingTicket.id)}
            >
              <Text style={{ color: '#fff', fontSize: '28rpx' }}>过号重排</Text>
            </View>
            <View
              className={styles.confirmBtn}
              style={{ flex: 1, background: '#fff', height: '80rpx' }}
              onClick={() => handleConfirmArrival(callingTicket.id)}
            >
              <Text style={{ color: '#C8102E', fontSize: '28rpx', fontWeight: 600 }}>确认到达</Text>
            </View>
          </View>
        </View>
      ) : (
        <View className={styles.noCallingSection}>
          <View className={styles.noCallingContent}>
            <SealStamp text="印" size="lg" />
            <View style={{ marginLeft: '32rpx', flex: 1 }}>
              <Text className={styles.noCallingTitle}>
                {waitingTickets.length > 0 ? '点击下方按钮叫号' : '暂无叫号任务'}
              </Text>
              <Text className={styles.noCallingSubtitle}>
                {waitingTickets.length > 0
                  ? `当前有 ${waitingTickets.length} 人等待中`
                  : '可点击立即取号开始排队'}
              </Text>
            </View>
          </View>
          {waitingTickets.length > 0 && (
            <View className={styles.callNextBtn} onClick={handleCallNext}>
              <Text className={styles.callNextText}>叫 下 一 号</Text>
            </View>
          )}
        </View>
      )}

      {callingTicket && callingTicket.status !== 'served' && (
        <View className={styles.callNextRow}>
          <View className={styles.callNextBtnSmall} onClick={handleCallNext}>
            <Text className={styles.callNextBtnSmallText}>叫下一号</Text>
          </View>
          <Text className={styles.callNextHint}>确认到达后可继续叫号</Text>
        </View>
      )}

      <View className={styles.statsSection}>
        <View className={styles.statsCard}>
          <Text className={styles.statsNumber}>{waitingTickets.length}</Text>
          <Text className={styles.statsLabel}>排队等待</Text>
        </View>
        <View className={styles.statsCard}>
          <Text className={styles.statsNumber}>{servedCount}</Text>
          <Text className={styles.statsLabel}>已服务</Text>
        </View>
        <View className={styles.statsCard}>
          <Text className={styles.statsNumber}>{missedCount + cancelledCount}</Text>
          <Text className={styles.statsLabel}>过号/作废</Text>
        </View>
      </View>

      <View className={styles.takeTicketBtn} onClick={handleTakeTicket}>
        <Text className={styles.takeTicketText}>立即取号排队</Text>
      </View>

      {currentTicket && (currentTicket.status === 'waiting' || currentTicket.status === 'calling') && (
        <View className={styles.currentTicketSection}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>我的排队</Text>
            {currentTicket.status === 'calling' && (
              <View className={styles.currentCallingTag}>
                <Text style={{ color: '#fff', fontSize: '22rpx' }}>正在叫号</Text>
              </View>
            )}
          </View>
          <QueueCard ticket={currentTicket} isCurrent />
        </View>
      )}

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>排队列表</Text>
        <Text className={styles.sectionCount}>等待{waitingTickets.length}人</Text>
      </View>

      <View className={styles.queueList}>
        {waitingTickets.length === 0 ? (
          <View className={styles.emptyState}>
            <View className={styles.emptyIcon}>
              <SealStamp text="印" size="lg" />
            </View>
            <Text className={styles.emptyText}>暂无排队客户</Text>
            <Text className={styles.emptyHint}>点击"立即取号排队"开始</Text>
          </View>
        ) : (
          waitingTickets.map((ticket, idx) => (
            <View key={ticket.id} style={{ position: 'relative' }}>
              {idx === 0 && (
                <View className={styles.nextTag}>
                  <Text style={{ color: '#fff', fontSize: '20rpx' }}>下一位</Text>
                </View>
              )}
              <QueueCard
                ticket={ticket}
                onClick={() => {
                  if (ticket.status === 'waiting') {
                    Taro.showActionSheet({
                      itemList: ['确认到达服务', '标记过号重排'],
                      success: (res) => {
                        if (res.tapIndex === 0) handleConfirmArrival(ticket.id);
                        if (res.tapIndex === 1) handleMarkMissed(ticket.id);
                      }
                    });
                  }
                }}
              />
            </View>
          ))
        )}
      </View>

      {showModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>取号登记</Text>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>客户姓名 *</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入姓名"
                value={formData.customerName}
                onInput={(e) => setFormData({ ...formData, customerName: e.detail.value })}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>联系电话 *</Text>
              <Input
                className={styles.formInput}
                type="number"
                placeholder="请输入手机号"
                value={formData.customerPhone}
                onInput={(e) => setFormData({ ...formData, customerPhone: e.detail.value })}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>印章类型</Text>
              <View className={styles.sealTypeList}>
                {SEAL_TYPES.map(type => (
                  <View
                    key={type}
                    className={classnames(styles.sealTypeItem, {
                      [styles.sealTypeActive]: formData.sealType === type
                    })}
                    onClick={() => setFormData({ ...formData, sealType: type })}
                  >
                    <Text>{type}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>印文内容</Text>
              <Input
                className={styles.formInput}
                placeholder="如：厚德载物、姓名等"
                value={formData.sealContent}
                onInput={(e) => setFormData({ ...formData, sealContent: e.detail.value })}
              />
            </View>

            <View className={styles.modalButtons}>
              <View className={styles.cancelBtn} onClick={() => setShowModal(false)}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </View>
              <View className={styles.confirmBtn} onClick={handleSubmit}>
                <Text className={styles.confirmBtnText}>取号</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default QueuePage;
