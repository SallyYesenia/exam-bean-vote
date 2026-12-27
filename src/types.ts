export interface Profile {
  id: number;
  nickname: string;
  real_name?: string;
  exam_type: string;
  persona_tag: string;
  manifesto: string;
  confidence: number;
  bean_color: string;
  bean_face: string;
  created_at: string;
  pass_count: number;
  fail_count: number;
  my_vote: 'pass' | 'fail' | null;
}

export const BEAN_COLORS = [
  { name: '泡泡糖粉', hex: '#FF4D8D' },
  { name: '草莓奶昔', hex: '#FF7EB6' },
  { name: '西瓜红', hex: '#FF4757' },
  { name: '蜜桃橘子', hex: '#FF7F50' },
  { name: '芒果布丁', hex: '#FFA502' },
  { name: '柠檬闪电', hex: '#FFD32A' },
  { name: '青柠汽水', hex: '#A3CB38' },
  { name: '抹茶奶绿', hex: '#2ED573' },
  { name: '薄荷汽水', hex: '#00D2D3' },
  { name: '海盐苏打', hex: '#1E90FF' },
  { name: '蓝莓果酱', hex: '#5352ED' },
  { name: '香芋葡萄', hex: '#A55EEA' },
  { name: '樱花淡紫', hex: '#D980FA' },
  { name: '焦糖奶茶', hex: '#E1B12C' },
  { name: '椰奶白', hex: '#F5F6FA' },
  { name: '酷盖黑', hex: '#57606F' },
];

export const BEAN_FACES = [
  { id: 'confident', label: '墨镜稳赢' },
  { id: 'sparkle', label: '欧皇附体' },
  { id: 'dizzy', label: '学到晕厥' },
  { id: 'panic', label: '慌得一批' },
  { id: 'sleepy', label: '梦里背书' },
  { id: 'clown', label: '小丑竟是我' },
  { id: 'cry', label: '爆哭求过' },
  { id: 'fire', label: '燃起来了' },
  { id: 'nerd', label: '卷王眼镜' },
  { id: 'smug', label: '歪嘴战神' },
  { id: 'dead', label: '灵魂出窍' },
  { id: 'love', label: '考神保佑' },
];

export const EXAM_TYPES = [
  '考研上岸',
  '考公/事业编',
  '法考冲刺',
  'CPA/MPAcc',
  '雅思/托福',
  '教资/驾照',
  '期末不挂科',
  '软考/一建',
];

export const PERSONA_TAGS = [
  '玄学上岸型',
  '梦里背书王',
  '临阵磨枪大师',
  '重在参与奖候选',
  '图书馆钉子户',
  '咖啡续命永动机',
  '明天一定开始学',
  '裸考奇迹创造者',
];

export const RANDOM_NICKNAMES = [
  '法考第48次冲锋豆',
  '高数从入门到放弃',
  '明天一定背单词',
  '文曲星在逃小豆丁',
  '考前烧香冠军',
  '咖啡因成瘾糖豆',
  '专业课全靠蒙对',
  '上岸锦鲤本鲤',
  'DDL极限滑铲王',
  '摸鱼学博士后',
];

export const PASS_QUIPS = [
  '稳了！文曲星连夜给你改卷 🚀',
  '这把必上岸，提前祝贺！🎉',
  '功德 +1，考神附体！✨',
  '我看好你，皇冠给你戴上 👑',
];

export const FAIL_QUIPS = [
  '危！建议多喝六个核桃 🤡',
  '先把手机放下再说吧！📱',
  '来年再战，重在参与哈哈 😂',
  '这 Flag 立得太高，风好大 💨',
];
