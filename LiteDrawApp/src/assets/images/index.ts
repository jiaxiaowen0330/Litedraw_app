// 图片资源配置文件
// 在这里统一管理所有图片资源


// 图标类图片
const icons = {
  menu: require('./icons/menu.png'),
  profile: require('./icons/profile.png'),
  upload: require('./icons/upload.png'),
  send: require('./icons/send.png'),
  regenerate: require('./icons/regenerate.png'),
  logo: require('./icons/logo.png'),
  back: require('./icons/back.png'),
  kuangxuan: require('./icons/kuangxuan.png'),
  tuodong: require('./icons/tuodong.png'),
  layer: require('./icons/layer.png'),
  edit: require('./icons/edit.png'),
  chatlogo: require('./icons/chatlogo.png'),
  reset: require('./icons/reset.png'),
  more: require('./icons/more.png'),
  add: require('./icons/add.png'),
  voice: require('./icons/voice.png'),
  reset2: require('./icons/reset2.png'),
  parameter: require('./icons/parameter.png'),
  delete: require('./icons/delete.png'),
  realism: require('./icons/realism.png'),
  cinematic: require('./icons/cinematic.png'),
  future: require('./icons/future.png'),
  bag: require('./icons/bag.png'),
  model: require('./icons/model.png'),
  background: require('./icons/background.png'),
};

// 背景图片
const backgrounds = {
  homeGradient: require('./backgrounds/home-gradient.png'),
  editBackground: require('./backgrounds/edit-background.png'),
  previewBackground: require('./backgrounds/preview-background.png'),
};

// 产品图片
const products = {
  bottle1: require('./products/bottle-1.png'),
  bottle2: require('./products/bottle-2.png'),
  bottle3: require('./products/bottle-3.png'),
  plant1: require('./products/plant-1.png'),
  plant2: require('./products/plant-2.png'),
};

// 装饰图片
const decorations = {
  logoDecoration: require('./decorations/logo-decoration.png'),
  elementDecoration: require('./decorations/element-decoration.png'),
};

// 示例图片
const examples = {
  generatedImage: require('./examples/generated-skincare.png'),
  referenceImage: require('./examples/reference-image.png'),
};

// 导出所有图片
export const images = {
  icons,
  backgrounds,
  products,
  decorations,
  examples,
};

// 类型定义
export type ImageCategory = keyof typeof images;
export type IconName = keyof typeof icons;
export type BackgroundName = keyof typeof backgrounds;
export type ProductName = keyof typeof products;
export type DecorationName = keyof typeof decorations;
export type ExampleName = keyof typeof examples;