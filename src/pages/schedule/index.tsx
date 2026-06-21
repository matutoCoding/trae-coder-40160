import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import { useApp } from '@/store/AppContext';
import ArtisanCard from '@/components/ArtisanCard';
import ScheduleSlot from '@/components/ScheduleSlot';

const DATES = Array.from({ length: 7 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() + i);
  const dayMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return {
    dateStr: date.toISOString().split('T')[0],
    day: dayMap[date.getDay()],
    num: date.getDate()
  };
});

const SchedulePage: React.FC = () => {
  const {
    artisans,
    scheduleSlots,
    standbyEntries,
    bookSlot,
    releaseExpiredSlots
  } = useApp();
  const [selectedDate, setSelectedDate] = useState(DATES[0].dateStr);
  const [selectedTab, setSelectedTab] = useState<'all' | 'available'>('all');
  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    sealContent: ''
  });
  const [lastReleasedCount, setLastReleasedCount] = useState(0);

  const checkAndRelease = useCallback(() => {
    const released = releaseExpiredSlots();
    if (released.length > 0) {
      setLastReleasedCount(released.length);
      Taro.showToast({
        title: `已释放${released.length}个超时预约`,
        icon: 'none',
        duration: 2000
      });
      setTimeout(() => setLastReleasedCount(0), 5000);
    }
    return released;
  }, [releaseExpiredSlots]);

  useDidShow(() => {
    checkAndRelease();
  });

  const handleDateChange = useCallback((dateStr: string) => {
    checkAndRelease();
    setSelectedDate(dateStr);
  }, [checkAndRelease]);

  const pendingCount = scheduleSlots.filter(s => s.status === 'pending').length;
  const availableToday = scheduleSlots.filter(s => s.date === selectedDate && s.status === 'available').length;
  const standbyActiveCount = standbyEntries.filter(s => s.status === 'waiting' || s.status === 'notified').length;
  const notifiedCount = standbyEntries.filter(s => s.status === 'notified').length;

  const filteredSlots = useMemo(() => {
    let slots = scheduleSlots.filter(s => s.date === selectedDate);
    if (selectedTab === 'available') {
      slots = slots.filter(s => s.status === 'available');
    }
    return slots;
  }, [scheduleSlots, selectedDate, selectedTab]);

  const slotsByArtisan = useMemo(() => {
    const grouped: Record<string, typeof filteredSlots> = {};
    filteredSlots.forEach(slot => {
      if (!grouped[slot.artisanId]) {
        grouped[slot.artisanId] = [];
      }
      grouped[slot.artisanId].push(slot);
    });
    return grouped;
  }, [filteredSlots]);

  const getPendingTimeLeft = (slot) => {
    if (!slot.expiresAt) return '';
    const left = new Date(slot.expiresAt).getTime() - Date.now();
    if (left <= 0) return '即将释放';
    const mins = Math.floor(left / 60000);
    const secs = Math.floor((left % 60000) / 1000);
    return `${mins}分${secs}秒`;
  };

  const handleSlotClick = useCallback((slotId: string) => {
    checkAndRelease();
    const slot = scheduleSlots.find(s => s.id === slotId);
    if (!slot) return;
    if (slot.status === 'pending') {
      Taro.showModal({
        title: '该时段待确认',
        content: `预约人：${slot.customerName}\n剩余确认时间：${getPendingTimeLeft(slot)}\n\n超时未确认将自动释放，并通知候补客户补位`,
        showCancel: false,
        confirmText: '知道了'
      });
      return;
    }
    if (slot.status === 'booked' || slot.status === 'completed') {
      Taro.showToast({ title: '该时段已预约', icon: 'none' });
      return;
    }
    if (slot.status !== 'available') {
      Taro.showToast({ title: '该时段不可预约', icon: 'none' });
      return;
    }
    setSelectedSlot(slotId);
    setShowBookModal(true);
  }, [checkAndRelease, scheduleSlots]);

  const handleBook = useCallback(() => {
    if (!formData.customerName.trim()) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    if (!/^1\d{10}$/.test(formData.customerPhone)) {
      Taro.showToast({ title: '请输入正确手机号', icon: 'none' });
      return;
    }
    if (selectedSlot) {
      const released = checkAndRelease();
      const success = bookSlot(selectedSlot, formData);
      if (success) {
        setShowBookModal(false);
        setFormData({ customerName: '', customerPhone: '', sealContent: '' });
        Taro.showModal({
          title: '预约成功',
          content: '请在15分钟内到店确认身份。\n\n超时未到将：\n① 自动释放该档期\n② 通知候补客户补位',
          showCancel: false,
          confirmText: '我知道了'
        });
      } else {
        const msg = released.length > 0
          ? `已释放${released.length}个超时档期，请重试`
          : '该时段已被预约，请选择其他时段';
        Taro.showToast({ title: msg, icon: 'none' });
      }
    }
  }, [formData, selectedSlot, checkAndRelease, bookSlot]);

  const getArtisanById = (id: string) => artisans.find(a => a.id === id);

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.dateSelector}>
        {DATES.map(d => (
          <View
            key={d.dateStr}
            className={classnames(styles.dateItem, {
              [styles.dateItemActive]: selectedDate === d.dateStr
            })}
            onClick={() => handleDateChange(d.dateStr)}
          >
            <Text
              className={classnames(styles.dateDay, {
                [styles.dateDayActive]: selectedDate === d.dateStr
              })}
            >
              {d.day}
            </Text>
            <Text
              className={classnames(styles.dateNum, {
                [styles.dateNumActive]: selectedDate === d.dateStr
              })}
            >
              {d.num}
            </Text>
          </View>
        ))}
      </View>

      <View className={styles.statsRow}>
        <View className={styles.smallStatCard}>
          <Text className={styles.smallStatNum}>{availableToday}</Text>
          <Text className={styles.smallStatLabel}>今日可约</Text>
        </View>
        <View className={styles.smallStatCard}>
          <Text className={classnames(styles.smallStatNum, { [styles.pendingColor]: pendingCount > 0 })}>
            {pendingCount}
          </Text>
          <Text className={styles.smallStatLabel}>待确认</Text>
        </View>
        <View className={styles.smallStatCard}>
          <Text className={classnames(styles.smallStatNum, { [styles.notifiedColor]: notifiedCount > 0 })}>
            {notifiedCount}
          </Text>
          <Text className={styles.smallStatLabel}>待补位</Text>
        </View>
        <View className={styles.smallStatCard}>
          <Text className={styles.smallStatNum}>{standbyActiveCount}</Text>
          <Text className={styles.smallStatLabel}>候补中</Text>
        </View>
      </View>

      <View className={styles.tipCard}>
        <View className={styles.tipHeader}>
          <Text className={styles.tipIcon}>⏰</Text>
          <Text className={styles.tipTitle}>超时自动释放机制</Text>
        </View>
        <Text className={styles.tipText}>
          预约后15分钟内未到店确认，档期自动释放并通知下一位候补客户补位
        </Text>
        {lastReleasedCount > 0 && (
          <View className={styles.releaseBadge}>
            <Text className={styles.releaseBadgeText}>✓ 已自动释放 {lastReleasedCount} 个超时档期</Text>
          </View>
        )}
        {notifiedCount > 0 && (
          <View className={styles.notifyBadge}>
            <Text className={styles.notifyBadgeText}>🔔 有 {notifiedCount} 位候补客户待确认补位</Text>
          </View>
        )}
      </View>

      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'all'
          })}
          onClick={() => { checkAndRelease(); setSelectedTab('all'); }}
        >
          <Text>全部时段</Text>
        </View>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'available'
          })}
          onClick={() => { checkAndRelease(); setSelectedTab('available'); }}
        >
          <Text>可预约时段</Text>
        </View>
      </View>

      {Object.keys(slotsByArtisan).length === 0 ? (
        <View className={styles.emptyState}>
          <Text className={styles.emptyText}>该日期暂无排期信息</Text>
        </View>
      ) : (
        Object.entries(slotsByArtisan).map(([artisanId, slots]) => {
          const artisan = getArtisanById(artisanId);
          const availableCount = slots.filter(s => s.status === 'available').length;
          const pendingCountForArtisan = slots.filter(s => s.status === 'pending').length;
          return (
            <View key={artisanId} className={styles.artisanSection}>
              {artisan && (
                <ArtisanCard artisan={artisan} />
              )}
              <View className={styles.artisanHeader}>
                <View style={{ display: 'flex', alignItems: 'center' }}>
                  <Text className={styles.artisanName}>
                    {artisan?.name || '篆刻师'} 的档期
                  </Text>
                  {pendingCountForArtisan > 0 && (
                    <View className={styles.pendingMiniBadge}>
                      <Text style={{ color: '#fff', fontSize: 20 }}>{pendingCountForArtisan}待确认</Text>
                    </View>
                  )}
                </View>
                <Text className={classnames(styles.artisanSlotsCount, {
                  [styles.noAvailable]: availableCount === 0
                })}>
                  {availableCount > 0 ? `${availableCount} 个时段可约` : '今日已满'}
                </Text>
              </View>
              <View className={styles.slotList}>
                {slots.sort((a, b) => a.startTime.localeCompare(b.startTime)).map(slot => (
                  <ScheduleSlot
                    key={slot.id}
                    slot={slot}
                    onClick={() => handleSlotClick(slot.id)}
                  />
                ))}
              </View>
            </View>
          );
        })
      )}

      {showBookModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>预约档期</Text>
            <Text className={styles.modalSubtitle}>预约后15分钟内到店确认</Text>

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
              <Text className={styles.formLabel}>印文内容</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入印文内容"
                value={formData.sealContent}
                onInput={(e) => setFormData({ ...formData, sealContent: e.detail.value })}
              />
            </View>

            <View className={styles.warningBox}>
              <Text className={styles.warningText}>
                ⚠️ 请务必在预约时段内准时到店，超时15分钟未确认将自动取消并释放档期
              </Text>
            </View>

            <View className={styles.modalButtons}>
              <View className={styles.cancelBtn} onClick={() => setShowBookModal(false)}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </View>
              <View className={styles.confirmBtn} onClick={handleBook}>
                <Text className={styles.confirmBtnText}>确认预约</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default SchedulePage;
