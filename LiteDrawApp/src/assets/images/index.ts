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
};

// 产品图片
const products = {
};

// 装饰图片
const decorations = {
};

// 示例图片
const examples = {
  generatedImage: require('./examples/generated-skincare.png'),
  previewImage: require('./examples/previewimg.png'),
  
  // 🔥 图层素材（自动生成）
  layerBackground: require('./examples/layer-background.png'),
  layerBottle: require('./examples/layer-bottle.png'),
  layerLeaves: require('./examples/layer-leaves.png'),
  layerDroplets: require('./examples/layer-droplets.png'),
  
  // 🔥 配色变体（自动生成）
  variantGreen: require('./examples/variant-green.png'),
  variantWhite: require('./examples/variant-white.png'),
  variantPink: require('./examples/variant-pink.png'),
  
  // 🔥 布局示例（自动生成）
  layoutCentral: require('./examples/layout-central.png'),
  layoutDiagonal: require('./examples/layout-diagonal.png'),
  layoutWhitespace: require('./examples/layout-whitespace.png'),
};

// 预设素材（用于离线演示）
const presets = {
  // 户外露营主题
  campingBackground: require('./examples/camping-background.png'),
  campingTent: require('./examples/camping-tent.png'),
  hikerBackpack: require('./examples/hiker-backpack.png'),
  campingText: require('./examples/camping-text.png'),
};

// 导出所有图片
export const images = {
  icons,
  backgrounds,
  products,
  decorations,
  examples,
  presets,
};

// 类型定义
export type ImageCategory = keyof typeof images;
export type IconName = keyof typeof icons;
export type BackgroundName = keyof typeof backgrounds;
export type ProductName = keyof typeof products;
export type DecorationName = keyof typeof decorations;
export type ExampleName = keyof typeof examples;
export type PresetName = keyof typeof presets;