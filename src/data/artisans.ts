import { Artisan } from '@/types';

export const mockArtisans: Artisan[] = [
  {
    id: 'a1',
    name: '陈墨轩',
    title: '国家级篆刻大师',
    avatar: 'https://picsum.photos/id/64/200/200',
    specialty: ['姓名章', '闲章', '收藏章'],
    experience: 35,
    rating: 4.9,
    orderCount: 2680,
    bio: '师从西泠印社名家，深耕篆刻艺术三十余年，作品曾获全国篆刻艺术展金奖，刀法古朴苍劲，尤擅秦玺汉印风格。',
    priceRange: { min: 800, max: 5000 },
    works: [
      {
        id: 'w1',
        title: '厚德载物',
        image: 'https://picsum.photos/id/1039/300/300',
        description: '汉印风格，白文方章'
      },
      {
        id: 'w2',
        title: '宁静致远',
        image: 'https://picsum.photos/id/1044/300/300',
        description: '细朱文，圆章'
      },
      {
        id: 'w3',
        title: '墨趣',
        image: 'https://picsum.photos/id/1036/300/300',
        description: '古玺风格，异形章'
      }
    ]
  },
  {
    id: 'a2',
    name: '李砚秋',
    title: '省级工艺美术师',
    avatar: 'https://picsum.photos/id/91/200/200',
    specialty: ['引首章', '压角章', '肖形章'],
    experience: 20,
    rating: 4.8,
    orderCount: 1520,
    bio: '毕业于中国美术学院书法篆刻专业，作品清新雅致，将传统篆刻与现代审美相结合，深受年轻藏家喜爱。',
    priceRange: { min: 500, max: 3000 },
    works: [
      {
        id: 'w4',
        title: '清风明月',
        image: 'https://picsum.photos/id/1018/300/300',
        description: '朱文引首章'
      },
      {
        id: 'w5',
        title: '山水情',
        image: 'https://picsum.photos/id/1015/300/300',
        description: '肖形章'
      }
    ]
  },
  {
    id: 'a3',
    name: '王石泉',
    title: '西泠印社社员',
    avatar: 'https://picsum.photos/id/177/200/200',
    specialty: ['姓氏章', '斋馆章', '鉴藏章'],
    experience: 28,
    rating: 4.9,
    orderCount: 2100,
    bio: '西泠印社资深社员，专攻明清流派印风，章法严谨，线条流畅，作品多次入选国家级展览。',
    priceRange: { min: 600, max: 4000 },
    works: [
      {
        id: 'w6',
        title: '吴兴沈氏',
        image: 'https://picsum.photos/id/1025/300/300',
        description: '白文方章'
      },
      {
        id: 'w7',
        title: '听雨轩',
        image: 'https://picsum.photos/id/1027/300/300',
        description: '斋馆章'
      }
    ]
  },
  {
    id: 'a4',
    name: '张雪梅',
    title: '青年篆刻家',
    avatar: 'https://picsum.photos/id/338/200/200',
    specialty: ['情侣对章', '礼品章', '头像章'],
    experience: 10,
    rating: 4.7,
    orderCount: 890,
    bio: '新锐青年篆刻艺术家，作品风格独特，善于将现代元素融入传统篆刻，特别擅长定制个性化印章。',
    priceRange: { min: 300, max: 2000 },
    works: [
      {
        id: 'w8',
        title: '心心相印',
        image: 'https://picsum.photos/id/1062/300/300',
        description: '情侣对章'
      },
      {
        id: 'w9',
        title: '百年好合',
        image: 'https://picsum.photos/id/1074/300/300',
        description: '婚庆礼品章'
      }
    ]
  }
];
