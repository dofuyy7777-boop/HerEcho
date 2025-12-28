// 简单的内存存储解决方案
// 注意：这只是临时解决方案，生产环境应该使用真正的数据库

let moodsStore = [
  {
    id: 1,
    text: "今天工作很顺利，心情很好！",
    image_url: "/workplace-1.jpg", // 使用moodData.json中的图片
    has_image: true,
    is_starred: false,
    created_at: new Date().toISOString() // 今天
  },
  {
    id: 2,
    text: "工作压力有点大，感觉很累",
    image_url: "/workplace-2.jpg", // 使用moodData.json中的图片
    has_image: true,
    is_starred: false,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1天前
  },
  {
    id: 3,
    text: "和朋友聚餐，感到很幸福！",
    image_url: "/parenting-1.jpg", // 使用moodData.json中的图片
    has_image: true,
    is_starred: true,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2天前
  },
  {
    id: 4,
    text: "努力学习新技能，很有成就感",
    image_url: "/workplace-6.jpg", // 使用moodData.json中的图片
    has_image: true,
    is_starred: false,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3天前
  },
  {
    id: 5,
    text: "今天加班到很晚，感到焦虑",
    image_url: "/workplace-4.jpg", // 使用moodData.json中的图片
    has_image: true,
    is_starred: false,
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() // 4天前
  },
  {
    id: 6,
    text: "陪伴女儿玩耍，感到很温暖",
    image_url: "/parenting-2.jpg", // 使用moodData.json中的图片
    has_image: true,
    is_starred: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5天前
  }
];
let nextId = 7;

export function getAllMoods() {
  return [...moodsStore].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function createMood(moodData) {
  const mood = {
    id: nextId++,
    ...moodData,
    created_at: new Date().toISOString()
  };
  moodsStore.push(mood);
  return mood;
}

export function getMoodById(id) {
  return moodsStore.find(mood => mood.id === parseInt(id));
}

export function updateMood(id, updates) {
  const moodIndex = moodsStore.findIndex(mood => mood.id === parseInt(id));
  if (moodIndex === -1) return null;
  
  moodsStore[moodIndex] = { ...moodsStore[moodIndex], ...updates };
  return moodsStore[moodIndex];
}

export function deleteMood(id) {
  const moodIndex = moodsStore.findIndex(mood => mood.id === parseInt(id));
  if (moodIndex === -1) return false;
  
  moodsStore.splice(moodIndex, 1);
  return true;
}