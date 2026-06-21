import React from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { useApp } from '@/store/AppContext';

const ArtisanDetailPage: React.FC = () => {
  const router = useRouter();
  const { artisans } = useApp();
  const artisanId = router.params.id;
  const artisan = artisans.find(a => a.id === artisanId);

  if (!artisan) {
    return (
      <ScrollView className={styles.page}>
        <View style={{ padding: 100, textAlign: 'center' }}>
          <Text>篆刻师不存在</Text>
        </View>
      </ScrollView>
    );
  }

  const handleBook = () => {
    Taro.switchTab({
      url: '/pages/schedule/index'
    });
  };

  const handleStandby = () => {
    Taro.switchTab({
      url: '/pages/standby/index'
    });
  };

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.heroSection}>
        <View className={styles.heroContent}>
          <Image className={styles.avatar} src={artisan.avatar} mode="aspectFill" />
          <View className={styles.info}>
            <Text className={styles.name}>{artisan.name}</Text>
            <Text className={styles.title}>{artisan.title}</Text>
            <View className={styles.meta}>
              <Text className={styles.metaItem}>从业 {artisan.experience} 年</Text>
              <Text className={styles.metaDivider}>|</Text>
              <Text className={styles.metaItem}>{artisan.orderCount} 单</Text>
              <View className={styles.rating}>
                <Text className={styles.star}>★</Text>
                <Text className={styles.ratingValue}>{artisan.rating}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>个人简介</Text>
        <View className={styles.bioCard}>
          <Text className={styles.bioText}>{artisan.bio}</Text>
          <View className={styles.specialtyList}>
            {artisan.specialty.map((item, index) => (
              <View key={index} className={styles.specialtyTag}>
                <Text className={styles.specialtyText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>代表作品</Text>
        <View className={styles.worksGrid}>
          {artisan.works.map(work => (
            <View key={work.id} className={styles.workCard}>
              <Image className={styles.workImage} src={work.image} mode="aspectFill" />
              <View className={styles.workInfo}>
                <Text className={styles.workTitle}>{work.title}</Text>
                <Text className={styles.workDesc}>{work.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>价格范围</Text>
        <View className={styles.priceCard}>
          <Text className={styles.priceLabel}>参考价格（根据材质、尺寸浮动）</Text>
          <Text className={styles.priceValue}>
            ¥{artisan.priceRange.min} - ¥{artisan.priceRange.max}
          </Text>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.standbyBtn} onClick={handleStandby}>
          <Text className={styles.standbyBtnText}>候补登记</Text>
        </View>
        <View className={styles.bookBtn} onClick={handleBook}>
          <Text className={styles.bookBtnText}>预约档期</Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default ArtisanDetailPage;
