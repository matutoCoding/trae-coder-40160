import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { Artisan } from '@/types';

interface ArtisanCardProps {
  artisan: Artisan;
  onClick?: () => void;
}

const ArtisanCard: React.FC<ArtisanCardProps> = ({ artisan, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/artisan-detail/index?id=${artisan.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <Image className={styles.avatar} src={artisan.avatar} mode="aspectFill" />
        <View className={styles.info}>
          <View className={styles.nameRow}>
            <Text className={styles.name}>{artisan.name}</Text>
            <View className={styles.rating}>
              <Text className={styles.star}>★</Text>
              <Text className={styles.ratingValue}>{artisan.rating}</Text>
            </View>
          </View>
          <Text className={styles.title}>{artisan.title}</Text>
          <View className={styles.meta}>
            <Text className={styles.metaText}>从业 {artisan.experience} 年</Text>
            <Text className={styles.metaDivider}>|</Text>
            <Text className={styles.metaText}>{artisan.orderCount} 单</Text>
          </View>
        </View>
      </View>

      <View className={styles.specialtySection}>
        <View className={styles.specialtyList}>
          {artisan.specialty.map((item, index) => (
            <View key={index} className={styles.specialtyTag}>
              <Text className={styles.specialtyText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.worksSection}>
        {artisan.works.slice(0, 3).map((work) => (
          <View key={work.id} className={styles.workItem}>
            <Image className={styles.workImage} src={work.image} mode="aspectFill" />
            <Text className={styles.workTitle}>{work.title}</Text>
          </View>
        ))}
      </View>

      <View className={styles.footer}>
        <Text className={styles.priceRange}>
          ¥{artisan.priceRange.min} - ¥{artisan.priceRange.max}
        </Text>
        <View className={styles.bookButton}>
          <Text className={styles.bookText}>查看详情</Text>
        </View>
      </View>
    </View>
  );
};

export default ArtisanCard;
