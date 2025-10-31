#!/usr/bin/env node
/**
 * 更新 Demo 配置脚本
 * 在生成素材后，自动更新 demoDataV2.ts 文件以使用新生成的图片
 */

const fs = require('fs').promises;
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

async function checkFileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function updateDemoDataV2() {
  console.log(`\n${colors.cyan}📝 更新 demoDataV2.ts 配置...${colors.reset}\n`);

  const demoDataPath = path.resolve(
    process.cwd(),
    'src/demo/demoDataV2.ts'
  );

  // 检查文件是否存在
  if (!(await checkFileExists(demoDataPath))) {
    console.error(`${colors.yellow}⚠️  文件不存在: ${demoDataPath}${colors.reset}`);
    return false;
  }

  // 读取文件
  let content = await fs.readFile(demoDataPath, 'utf8');

  // 检查是否已经导入了 Image
  if (!content.includes("import { Image } from 'react-native'")) {
    // 在文件开头添加导入
    const importIndex = content.indexOf('import');
    if (importIndex !== -1) {
      content = content.slice(0, importIndex) +
        "import { Image } from 'react-native';\n" +
        content.slice(importIndex);
      console.log(`${colors.green}✅ 添加 React Native Image 导入${colors.reset}`);
    }
  }

  // 更新 slots 配置以注入默认图片
  const slotsPattern = /slots:\s*\[([\s\S]*?)\]/;
  const match = content.match(slotsPattern);

  if (match) {
    // 构建新的 slots 配置
    const newSlots = `slots: [
            {
              id: 'background-gradient',
              label: '清新背景',
              description: '背景层 - 清新背景',
              defaultEnabled: true,
              // 🔥 注入生成的图片
              defaultUri: (() => {
                try {
                  return Image.resolveAssetSource(images.examples.layerBackground).uri;
                } catch {
                  return null; // 图片还未生成时返回 null
                }
              })(),
              metadata: {
                layerType: 'background',
                prompt: 'Fresh mint green gradient background, soft and clean, natural light, studio photography, high quality, minimal and elegant',
                order: 0,
                placement: { x: 0.5, y: 0.5, scale: 1.0, opacity: 1.0 },
                generationParams: { needs_transparent_bg: false, aspect_ratio: '3:4' },
              },
            },
            {
              id: 'skincare-bottle',
              label: '护肤品瓶',
              description: '主体层 - 护肤品瓶',
              defaultEnabled: true,
              // 🔥 注入生成的图片
              defaultUri: (() => {
                try {
                  return Image.resolveAssetSource(images.examples.layerBottle).uri;
                } catch {
                  return null;
                }
              })(),
              metadata: {
                layerType: 'subject',
                prompt: 'Luxury skincare serum bottle, elegant frosted glass, minimalist design, white and gold accents, product photography, transparent background, centered composition, soft lighting',
                order: 1,
                placement: { x: 0.5, y: 0.45, scale: 1.2, opacity: 1.0 },
                generationParams: { needs_transparent_bg: true, aspect_ratio: '1:1' },
              },
            },
            {
              id: 'green-leaves',
              label: '绿叶装饰',
              description: '装饰层 - 绿叶装饰',
              defaultEnabled: true,
              // 🔥 注入生成的图片
              defaultUri: (() => {
                try {
                  return Image.resolveAssetSource(images.examples.layerLeaves).uri;
                } catch {
                  return null;
                }
              })(),
              metadata: {
                layerType: 'decoration',
                prompt: 'Fresh green monstera leaves, tropical plant, natural and vibrant, transparent background, studio photography, high detail',
                order: 2,
                placement: { x: 0.2, y: 0.3, scale: 0.8, opacity: 1.0 },
                generationParams: { needs_transparent_bg: true, aspect_ratio: '1:1' },
              },
            },
            {
              id: 'water-droplets',
              label: '水滴元素',
              description: '装饰层 - 水滴元素',
              defaultEnabled: true,
              // 🔥 注入生成的图片
              defaultUri: (() => {
                try {
                  return Image.resolveAssetSource(images.examples.layerDroplets).uri;
                } catch {
                  return null;
                }
              })(),
              metadata: {
                layerType: 'decoration',
                prompt: 'Crystal clear water droplets, fresh and pure, transparent background, macro photography, high detail, sparkling',
                order: 3,
                placement: { x: 0.7, y: 0.6, scale: 0.6, opacity: 0.9 },
                generationParams: { needs_transparent_bg: true, aspect_ratio: '1:1' },
              },
            },
          ]`;

    // 替换原有的 slots 配置
    content = content.replace(slotsPattern, newSlots);

    // 保存文件
    await fs.writeFile(demoDataPath, content, 'utf8');

    console.log(`${colors.green}✅ 更新 slots 配置完成${colors.reset}`);
    console.log(`   - 添加了默认图片 URI`);
    console.log(`   - 使用 try-catch 处理图片未生成的情况\n`);

    return true;
  } else {
    console.log(`${colors.yellow}⚠️  未找到 slots 配置${colors.reset}\n`);
    return false;
  }
}

async function checkGeneratedMaterials() {
  console.log(`${colors.cyan}🔍 检查生成的素材...${colors.reset}\n`);

  const examplesDir = path.resolve(
    process.cwd(),
    'src/assets/images/examples'
  );

  const requiredFiles = [
    'layer-background.png',
    'layer-bottle.png',
    'layer-leaves.png',
    'layer-droplets.png',
  ];

  const results = [];

  for (const file of requiredFiles) {
    const filePath = path.join(examplesDir, file);
    const exists = await checkFileExists(filePath);
    results.push({ file, exists });

    const status = exists ? '✅' : '❌';
    console.log(`  ${status} ${file}`);
  }

  console.log();

  const allExists = results.every(r => r.exists);

  if (allExists) {
    console.log(`${colors.green}✅ 所有素材已生成${colors.reset}\n`);
  } else {
    console.log(`${colors.yellow}⚠️  部分素材未生成，请运行: npm run generate-materials:layers${colors.reset}\n`);
  }

  return allExists;
}

async function main() {
  console.log(`\n${colors.cyan}${'='.repeat(60)}`);
  console.log('     更新 Demo 配置工具');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  // 检查素材
  const materialsExist = await checkGeneratedMaterials();

  // 更新配置
  const updated = await updateDemoDataV2();

  // 总结
  console.log(`${colors.cyan}${'='.repeat(60)}`);
  console.log('✨ 完成');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  if (!materialsExist) {
    console.log(`${colors.yellow}💡 提示: 素材尚未生成，但配置已更新为兼容模式`);
    console.log(`   运行 npm run generate-materials:layers 生成素材${colors.reset}\n`);
  }

  if (updated) {
    console.log(`${colors.green}🎉 配置更新成功！现在可以运行应用查看效果${colors.reset}\n`);
  }
}

main().catch(error => {
  console.error(`\n❌ 错误: ${error.message}\n`);
  process.exit(1);
});


