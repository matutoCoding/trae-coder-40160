import React, { useState, useMemo, useCallback } from 'react';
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
  const [lastReleased, setLastReleased] = useState(0);

  const checkAndRelease = useCallback(() => {
    const released = releaseExpiredSlots();
    if (released.length > 0) {
      setLastReleased(released.length);
      Taro.showToast({
        title: `${released.length}个档期已释放`,
        icon: 'none',
        duration: 2000
      });
      setTimeout(() => setLastReleased(0), 5000);
    }
    return released;
  }, [releaseExpiredSlots]);

  useDidShow(() => {
    checkAndRelease();
  });

  const waitingEntries = useMemo(() => {
    return standbyEntries
      .filter(e => e.status === 'waiting' || e.status === 'notified')
      .sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'notified' ? -1 : 1;
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
      .map((e, idx, arr) => {
        const sameArtisan = arr.filter(
          x => x.artisanId === e.artisanId && x.createdAt <= e.createdAt
        ).length;
        return { ...e, position: sameArtisan };
      });
  }, [standbyEntries]);

  const pendingDrafts = useMemo(
    () => sealDrafts.filter(d => d.status === 'pending' || d.status === 'confirmed'),
    [sealDrafts]
  );

  const notifiedCount = standbyEntries.filter(e => e.status === 'notified').length;
  const confirmedCount = standbyEntries.filter(e => e.status === 'confirmed').length;
  const pendingDraftCount = sealDrafts.filter(d => d.status === 'pending').length;

  const handleSubmit = useCallback(() => {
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
    Taro.showToast({ title: `候补登记成功·第${entry.position}位`, icon: 'success' });
  }, [formData, artisans, addStandby]);

  const handleConfirmStandby = useCallback((entryId: string) => {
    const entry = standbyEntries.find(e => e.id === entryId);
    if (!entry) return;

    Taro.showModal({
      title: '确认补位',
      content: `候补客户：${entry.customerName}\n篆刻师：${entry.artisanName}\n\n确认接受这个补位机会？请确保能按时到店办理。`,
      confirmText: '确认补位',
      success: (res) => {
        if (res.confirm) {
          const ok = confirmStandby(entryId);
          if (ok) {
            Taro.showToast({ title: '补位成功', icon: 'success' });
          } else {
            Taro.showToast({ title: '操作失败，请刷新重试', icon: 'none' });
          }
        }
      }
    });
  }, [standbyEntries, confirmStandby]);

  const handleConfirmDraft = useCallback((draftId: string) => {
    const draft = sealDrafts.find(d => d.id === draftId);
    Taro.showModal({
      title: '确认样稿',
      content: draft
        ? `印文：${draft.content}\n风格：${draft.style}\n\n确认该印文样稿可以开始篆刻？`
        : '确认该印文样稿可以开始篆刻？',
      confirmText: '确认样稿',
      success: (res) => {
        if (res.confirm) {
          const ok = confirmSealDraft(draftId);
          if (ok) {
            Taro.showToast({ title: '样稿已确认', icon: 'success' });
          }
        }
      }
    });
  }, [sealDrafts, confirmSealDraft]);

  const handleRejectDraft = useCallback((draftId: string) => {
    const draft = sealDrafts.find(d => d.id === draftId);
    Taro.showModal({
      title: '退回样稿',
      content: draft
        ? `印文：${draft.content}\n\n需要修改此样稿吗？`
        : '需要修改此样稿吗？',
      confirmText: '退回修改',
      confirmColor: '#FA8C16',
      success: (res) => {
        if (res.confirm) {
          Taro.showModal({
            title: '填写修改意见',
            editable: true,
            placeholderText: '请输入修改意见',
            success: (inputRes) => {
              if (inputRes.confirm) {
                const ok = rejectSealDraft(draftId, inputRes.content || '需要修改');
                if (ok) {
                  Taro.showToast({ title: '已退回修改', icon: 'none' });
                }
              }
            }
          });
        }
      }
    });
  }, [sealDrafts, rejectSealDraft]);

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.headerCard}>
        <Text className={styles.headerTitle}>候补补位服务</Text>
        <Text className={styles.headerDesc}>
          当篆刻师档期约满后，您可以登记候补。如有客户超时未到，系统将自动释放档期并按顺序通知候补客户补位
        </Text>
        {lastReleased > 0 && (
          <View className={styles.releaseTip}>
            <Text style={{ color: '#52C41A', fontSize: 24 }}>
              ✓ 刚刚自动释放 {lastReleased} 个超时档期，候补客户已收到补位通知
            </Text>
          </View>
        )}
        {notifiedCount > 0 && (
          <View className={styles.notifiedAlert}>
            <Text style={{ color: '#fff', fontSize: 26, fontWeight: 600 }}>
              🔔 有 {notifiedCount} 位候补客户待确认补位！
            </Text>
          </View>
        )}
        <View className={styles.statsRow}>
          <View className={styles.statsItem}>
            <Text className={classnames(styles.statsNumber, { [styles.statsAlert]: notifiedCount > 0 })}>
              {waitingEntries.length}
            </Text>
            <Text className={styles.statsLabel}>候补人数</Text>
          </View>
          <View className={styles.statsItem}>
            <Text className={classnames(styles.statsNumber, { [styles.statsAlert]: pendingDraftCount > 0 })}>
              {pendingDraftCount}
            </Text>
            <Text className={styles.statsLabel}>待确认样稿</Text>
          </View>
          <View className={styles.statsItem}>
            <Text className={styles.statsNumber}>{confirmedCount}</Text>
            <Text className={styles.statsLabel}>已补位</Text>
          </View>
        </View>
      </View>

      <View className={styles.tabs}>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'standby'
          })}
          onClick={() => { checkAndRelease(); setSelectedTab('standby'); }}
        >
          <Text>候补队列</Text>
        </View>
        <View
          className={classnames(styles.tabItem, {
            [styles.tabItemActive]: selectedTab === 'drafts'
          })}
          onClick={() => { checkAndRelease(); setSelectedTab('drafts'); }}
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
              <Text style={{ fontSize: 24, color: '#bbb', marginTop: 8 }}>
                点击上方"登记候补"添加
              </Text>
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
