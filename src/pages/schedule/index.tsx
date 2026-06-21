import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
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
  const { artisans, scheduleSlots, bookSlot, releaseExpiredSlots } = useApp();
  const [selectedDate, setSelectedDate] = useState(DATES[0].dateStr);
  const [selectedTab, setSelectedTab] = useState<'all' | 'available'>('all');
  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    sealContent: ''
  });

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

  const handleSlotClick = (slotId: string) => {
    releaseExpiredSlots();
    setSelectedSlot(slotId);
    setShowBookModal(true);
  };

  const handleBook = () => {
    if (!formData.customerName.trim()) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    if (!/^1\d{10}$/.test(formData.customerPhone)) {
      Taro.showToast({ title: '请输入正确手机号', icon: 'none' });
      return;
    }
    if (selectedSlot) {
      const success = bookSlot(selectedSlot, formData);
      if (success) {
        setShowBookModal(false);
        setFormData({ customerName: '', customerPhone: '', sealContent: '' });
        Taro.showToast({ title: '预约成功，请15分钟内到店确认', icon: 'none' });
        console.log('[Schedule] 预约成功 slotId:', selectedSlot);
      } else {
        Taro.showToast({ title: '该时段已被预约', icon: 'none' });
      }
    }
  };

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
            onClick={() => setSelectedDate(d.dateStr)}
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

      <View className={styles.tipCard}>
        <Text className={styles.tipText}>
          💡 预约后请在15分钟内到店确认，超时未到档期将自动释放并通知候补客户
        </Text>
      </View>

      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'all'
          })}
          onClick={() => setSelectedTab('all')}
        >
          <Text>全部时段</Text>
        </View>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'available'
          })}
          onClick={() => setSelectedTab('available')}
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
          return (
            <View key={artisanId} className={styles.artisanSection}>
              {artisan && (
                <ArtisanCard artisan={artisan} />
              )}
              <View className={styles.artisanHeader}>
                <Text className={styles.artisanName}>
                  {artisan?.name || '篆刻师'} 的档期
                </Text>
                <Text className={styles.artisanSlotsCount}>
                  {availableCount} 个时段可约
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
