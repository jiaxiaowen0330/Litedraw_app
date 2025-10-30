/**
 * Demo 素材生成脚本
 * 
 * 调用后端API生成demo所需的素材图片
 * 
 * 使用方法:
 * node scripts/generate-demo-materials.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const SERVER_URL = 'http://60.205.2.116:5001';

// Demo 素材配置
const DEMO_MATERIALS = [
  {
    id: 'demo-background',
    name: '清新背景',
    prompt: 'Fresh gradient background, mint green to white, clean and minimal, soft lighting, studio photography style, high quality',
    imageSize: '768x1024',
    filename: 'demo-background.txt'
  },
  {
    id: 'demo-product',
    name: '护肤品瓶子',
    prompt: 'Luxury skincare bottle, elegant glass container, white and gold design, product photography, white background, centered, high detail, professional lighting',
    imageSize: '512x512',
    filename: 'demo-product.txt',
    needsTransparent: true
  },
  {
    id: 'demo-leaf',
    name: '绿叶装饰',
    prompt: 'Fresh green leaves, natural plant leaves, tropical monstera leaf, white background, high detail, studio photography',
    imageSize: '512x512',
    filename: 'demo-leaf.txt',
    needsTransparent: true
  },
  {
    id: 'demo-droplet',
    name: '水滴装饰',
    prompt: 'Water droplets, fresh water drops, transparent and clear, white background, macro photography, high detail',
    imageSize: '512x512',
    filename: 'demo-droplet.txt',
    needsTransparent: true
  }
];

async function generateMaterial(material) {
  console.log(`\n✨ 生成素材: ${material.name}`);
  console.log(`   提示词: ${material.prompt}`);
  console.log(`   尺寸: ${material.imageSize}`);
  
  try {
    // 调用生成接口
    const response = await axios.post(`${SERVER_URL}/generate-image`, {
      prompt: material.prompt,
      image_size: material.imageSize,
    }, {
      timeout: 120000,
    });
    
    let imageBase64 = response.data.image_base64;
    
    // 如果需要抠图
    if (material.needsTransparent) {
      console.log(`   🎨 开始抠图...`);
      
      const bgRemoveResponse = await axios.post(`${SERVER_URL}/remove-background`, {
        image_base64: imageBase64,
      }, {
        timeout: 60000,
      });
      
      imageBase64 = bgRemoveResponse.data.image_base64;
      console.log(`   ✅ 抠图完成`);
    }
    
    // 保存为 base64 文本文件（用于 demo）
    const outputDir = path.join(__dirname, '../src/demo/materials');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const outputPath = path.join(outputDir, material.filename);
    fs.writeFileSync(outputPath, imageBase64);
    
    console.log(`✅ 素材生成完成: ${material.filename}`);
    console.log(`   保存路径: ${outputPath}`);
    console.log(`   大小: ${(imageBase64.length / 1024).toFixed(2)} KB`);
    
    return {
      id: material.id,
      name: material.name,
      base64: imageBase64,
      filename: material.filename,
    };
    
  } catch (error) {
    console.error(`❌ 生成失败: ${material.name}`, error.message);
    throw error;
  }
}

async function main() {
  console.log('🎨 开始生成 Demo 素材');
  console.log(`服务器: ${SERVER_URL}`);
  console.log(`素材数量: ${DEMO_MATERIALS.length}`);
  
  try {
    // 串行生成（避免服务器压力过大）
    for (const material of DEMO_MATERIALS) {
      await generateMaterial(material);
      
      // 等待一下，避免请求过快
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    console.log('\n✅ 所有素材生成完成！');
    console.log('📁 素材保存在: src/demo/materials/');
    console.log('\n下一步: 运行 node scripts/build-demo-data.js 构建demo数据');
    
  } catch (error) {
    console.error('\n❌ 生成过程中出错:', error.message);
    process.exit(1);
  }
}

main();

