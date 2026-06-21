import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Input, Image } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import { useApp } from '@/store/AppContext';
import StandbyCard from '@/components/StandbyCard';
import StatusBadge from '@/components/StatusBadge';

const SEAL_TYPES = ['姓名章', '闲章', '收藏章', '引首章', '压角章', '肖形章', '斋馆章', '情侣对章'];

const StandbyPage: React.FC = () => {
  const {
    artisans,
    standbyEntries,
    sealDrafts,
    addStandby,
    confirmStandby,
    confirmSealDraft,
    rejectSealDraft,
    releaseExpiredSlots
  } = useApp();
  const [newlyNotified, setNewlyNotified] = useState<string[]>([]);

  useDidShow(() => {
    const released = releaseExpiredSlots();
    if (released.length > 0) {
      Taro.showToast({
        title: `${released.length}个档期释放`,
        icon: 'none',
        duration: 2000
      });
      setTimeout(() => {
        const notifiedIds = standbyEntries
          .filter(e => e.status === 'notified')
          .map(e => e.id);
        setNewlyNotified(notifiedIds);
        setTimeout(() => setNewlyNotified([]), 5000);
      }, 300);
    }
  });

  const [selectedTab, setSelectedTab] = useState<'standby' | 'drafts'>('standby');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    artisanId: '',
    preferredDate: new Date().toISOString().split('T')[0],
    sealContent: '',
    sealType: ''
  });

  const waitingEntries = useMemo(() => standbyEntries.filter(e => e.status === 'waiting' || e.status === 'notified'), [standbyEntries]);
  const pendingDrafts = useMemo(() => sealDrafts.filter(d => d.status === 'pending' || d.status === 'confirmed'), [sealDrafts]);

  const handleSubmit = () => {
    if (!formData.customerName.trim()) {
      Taro.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    if (!/^1\d{10}$/.test(formData.customerPhone)) {
      Taro.showToast({ title: '请输入正确手机号', icon: 'none' });
      return;
    }
    if (!formData.artisanId) {
      Taro.showToast({ title: '请选择篆刻师', icon: 'none' });
      return;
    }
    const artisan = artisans.find(a => a.id === formData.artisanId);
    const entry = addStandby({
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      artisanId: formData.artisanId,
      artisanName: artisan?.name || '',
      preferredDate: formData.preferredDate,
      sealContent: formData.sealContent,
      sealType: formData.sealType || '姓名章'
    });
    setShowModal(false);
    setFormData({
      customerName: '',
      customerPhone: '',
      artisanId: '',
      preferredDate: new Date().toISOString().split('T')[0],
      sealContent: '',
      sealType: ''
    });
    Taro.showToast({ title: '候补登记成功', icon: 'success' });
    console.log('[Standby] 候补登记成功 entryId:', entry.id);
  };

  const handleConfirmStandby = (entryId: string) => {
    Taro.showModal({
      title: '确认补位',
      content: '确定要接受这个补位机会吗？请确保能按时到店。',
      success: (res) => {
        if (res.confirm) {
          confirmStandby(entryId);
          Taro.showToast({ title: '补位成功', icon: 'success' });
        }
      }
    });
  };

  const handleConfirmDraft = (draftId: string) => {
    Taro.showModal({
      title: '确认样稿',
      content: '确认该印文样稿可以开始篆刻？',
      success: (res) => {
        if (res.confirm) {
          confirmSealDraft(draftId);
          Taro.showToast({ title: '样稿已确认', icon: 'success' });
        }
      }
    });
  };

  const handleRejectDraft = (draftId: string) => {
    Taro.showModal({
      title: '退回样稿',
      content: '需要修改此样稿吗？请联系客服说明修改意见。',
      success: (res) => {
        if (res.confirm) {
          rejectSealDraft(draftId, '需要修改');
          Taro.showToast({ title: '已退回', icon: 'none' });
        }
      }
    });
  };

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.headerCard}>
        <Text className={styles.headerTitle}>候补补位服务</Text>
        <Text className={styles.headerDesc}>
          当篆刻师档期约满后，您可以登记候补。如有客户超时未到，系统将自动释放档期并按顺序通知候补客户补位
        </Text>
        <View className={styles.statsRow}>
          <View className={styles.statsItem}>
            <Text className={styles.statsNumber}>{waitingEntries.length}</Text>
            <Text className={styles.statsLabel}>候补人数</Text>
          </View>
          <View className={styles.statsItem}>
            <Text className={styles.statsNumber}>{pendingDrafts.filter(d => d.status === 'pending').length}</Text>
            <Text className={styles.statsLabel}>待确认样稿</Text>
          </View>
          <View className={styles.statsItem}>
            <Text className={styles.statsNumber}>{standbyEntries.filter(e => e.status === 'confirmed').length}</Text>
            <Text className={styles.statsLabel}>已补位</Text>
          </View>
        </View>
      </View>

      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'standby'
          })}
          onClick={() => setSelectedTab('standby')}
        >
          <Text>候补队列</Text>
        </View>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'drafts'
          })}
          onClick={() => setSelectedTab('drafts')}
        >
          <Text>印文样稿</Text>
        </View>
      </View>

      {selectedTab === 'standby' && (
        <>
          <View className={styles.registerBtn} onClick={() => setShowModal(true)}>
            <Text className={styles.registerBtnText}>+ 登记候补</Text>
          </View>

          {waitingEntries.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyText}>暂无候补记录</Text>
            </View>
          ) : (
            waitingEntries.map(entry => (
              <StandbyCard
                key={entry.id}
                entry={entry}
                onConfirm={() => handleConfirmStandby(entry.id)}
                onCancel={() => {}}
              />
            ))
          )}
        </>
      )}

      {selectedTab === 'drafts' && (
        <>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>印文样稿确认</Text>
          </View>

          {sealDrafts.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyText}>暂无样稿</Text>
            </View>
          ) : (
            sealDrafts.map(draft => (
              <View key={draft.id} className={styles.draftCard}>
                <View className={styles.draftHeader}>
                  <Image className={styles.draftImage} src={draft.image} mode="aspectFill" />
                  <View className={styles.draftInfo}>
                    <Text className={styles.draftContent}>{draft.content}</Text>
                    <Text className={styles.draftStyle}>{draft.style}</Text>
                    <Text className={styles.draftCustomer}>客户: {draft.customerName}</Text>
                    <View style={{ marginTop: 16 }}>
                      <StatusBadge status={draft.status} size="sm" />
                    </View>
                  </View>
                </View>
                {draft.feedback && (
                  <Text className={styles.feedbackText}>反馈: {draft.feedback}</Text>
                )}
                {draft.status === 'pending' && (
                  <View className={styles.draftActions}>
                    <View
                      className={classnames(styles.actionBtn, styles.rejectBtn)}
                      onClick={() => handleRejectDraft(draft.id)}
                    >
                      <Text className={styles.rejectBtnText}>退回修改</Text>
                    </View>
                    <View
                      className={classnames(styles.actionBtn, styles.confirmDraftBtn)}
                      onClick={() => handleConfirmDraft(draft.id)}
                    >
                      <Text className={styles.confirmDraftBtnText}>确认样稿</Text>
                    </View>
                  </View>
                )}
              </View>
            ))
          )}
        </>
      )}

      {showModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>候补登记</Text>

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
              <Text className={styles.formLabel}>选择篆刻师 *</Text>
              <View className={styles.artisanSelectList}>
                {artisans.map(artisan => (
                  <View
                    key={artisan.id}
                    className={classnames(styles.artisanSelectItem, {
                      [styles.artisanSelectActive]: formData.artisanId === artisan.id
                    })}
                    onClick={() => setFormData({ ...formData, artisanId: artisan.id })}
                  >
                    <Text className={styles.artisanSelectName}>{artisan.name}</Text>
                    <Text className={styles.artisanSelectTitle}>{artisan.title}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>期望日期</Text>
              <Input
                className={styles.formInput}
                type="number"
                placeholder="YYYY-MM-DD"
                value={formData.preferredDate}
                onInput={(e) => setFormData({ ...formData, preferredDate: e.detail.value })}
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
                placeholder="请输入印文内容"
                value={formData.sealContent}
                onInput={(e) => setFormData({ ...formData, sealContent: e.detail.value })}
              />
            </View>

            <View className={styles.modalButtons}>
              <View className={styles.cancelBtn} onClick={() => setShowModal(false)}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </View>
              <View className={styles.confirmBtn} onClick={handleSubmit}>
                <Text className={styles.confirmBtnText}>提交登记</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default StandbyPage;
