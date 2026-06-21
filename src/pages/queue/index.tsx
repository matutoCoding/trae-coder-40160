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
  const { queueTickets, callingTicket, currentTicket, takeTicket, confirmArrival, markMissed } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    sealContent: '',
    sealType: ''
  });

  useDidShow(() => {
    console.log('[QueuePage] 页面显示');
  });

  const waitingTickets = queueTickets.filter(t => t.status === 'waiting');
  const servedCount = queueTickets.filter(t => t.status === 'served').length;
  const missedCount = queueTickets.filter(t => t.status === 'missed').length;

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
      content: '确认客户已到达现场？',
      success: (res) => {
        if (res.confirm) {
          confirmArrival(ticketId);
          Taro.showToast({ title: '已确认', icon: 'success' });
        }
      }
    });
  };

  const handleMarkMissed = (ticketId: string) => {
    Taro.showModal({
      title: '标记过号',
      content: '客户未在规定时间到达，是否标记为过号？过号后将移至队尾。',
      success: (res) => {
        if (res.confirm) {
          markMissed(ticketId);
          Taro.showToast({ title: '已标记过号', icon: 'none' });
        }
      }
    });
  };

  return (
    <ScrollView scrollY className={styles.page}>
      {callingTicket && (
        <View className={styles.callingSection}>
          <View className={styles.callingHeader}>
            <Text className={styles.callingTitle}>当前叫号</Text>
            <Text className={styles.callingStatus}>叫号中</Text>
          </View>
          <View className={styles.callingContent}>
            <Text className={styles.callingNumber}>{callingTicket.number}</Text>
          </View>
          <View className={styles.callingInfo}>
            <View className={styles.callingInfoRow}>
              <Text className={styles.callingInfoText}>客户:</Text>
              <Text className={styles.callingInfoValue}>{callingTicket.customerName}</Text>
            </View>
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
          <Text className={styles.statsNumber}>{missedCount}</Text>
          <Text className={styles.statsLabel}>过号</Text>
        </View>
      </View>

      <View className={styles.takeTicketBtn} onClick={handleTakeTicket}>
        <Text className={styles.takeTicketText}>立即取号排队</Text>
      </View>

      {currentTicket && currentTicket.status === 'waiting' && (
        <View className={styles.currentTicketSection}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>我的排队</Text>
          </View>
          <QueueCard ticket={currentTicket} isCurrent />
        </View>
      )}

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>排队列表</Text>
      </View>

      <View className={styles.queueList}>
        {waitingTickets.length === 0 ? (
          <View className={styles.emptyState}>
            <View className={styles.emptyIcon}>
              <SealStamp text="印" size="lg" />
            </View>
            <Text className={styles.emptyText}>暂无排队客户</Text>
          </View>
        ) : (
          waitingTickets.map(ticket => (
            <QueueCard
              key={ticket.id}
              ticket={ticket}
              onClick={() => {
                if (ticket.status === 'waiting') {
                  Taro.showActionSheet({
                    itemList: ['确认到达', '标记过号'],
                    success: (res) => {
                      if (res.tapIndex === 0) handleConfirmArrival(ticket.id);
                      if (res.tapIndex === 1) handleMarkMissed(ticket.id);
                    }
                  });
                }
              }}
            />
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
