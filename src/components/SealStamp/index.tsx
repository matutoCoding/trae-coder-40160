import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';

interface SealStampProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SealStamp: React.FC<SealStampProps> = ({ text = '印', size = 'md', className }) => {
  return (
    <View
      className={classnames(
        styles.seal,
        {
          [styles.sealSm]: size === 'sm',
          [styles.sealMd]: size === 'md',
          [styles.sealLg]: size === 'lg'
        },
        className
      )}
    >
      <Text className={styles.sealText}>{text}</Text>
    </View>
  );
};

export default SealStamp;
