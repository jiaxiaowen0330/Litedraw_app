#!/usr/bin/env node
/**
 * Demo 素材生成脚本 (Node.js 版本)
 * 自动生成演示模式所需的所有图层素材和变体
 * 
 * 使用方法:
 *   node scripts/generate-demo-materials.js [选项]
 *   npm run generate-materials [选项]
 * 
 * 选项:
 *   --server URL        服务器地址 (默认: http://60.205.2.116:5001)
 *   --output DIR        输出目录 (默认: src/assets/images/examples)
 *   --layers            只生成图层素材
 *   --variants          只生成配色变体
 *   --layout            只生成布局示例
 *   --all              生成所有素材 (默认)
 *   --dry-run          不实际生成，只显示计划
 *   --help             显示帮助信息
 * 
 * 示例:
 *   npm run generate-materials
 *   npm run generate-materials -- --layers
 *   npm run generate-materials -- --server http://localhost:5001
 */

const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');

// ============================================================================
// 配置
// ============================================================================

const DEFAULT_SERVER = 'http://60.205.2.116:5001';

// 图层定义（来自 DEMO_V2_LAYER_PLAN）
const LAYER_DEFINITIONS = [
  {
    layer_id: 'background-gradient',
    layer_name: '清新背景',
    layer_type: 'background',
    prompt: 'Fresh mint green gradient background, soft and clean, natural light, studio photography, high quality, minimal and elegant',
    needs_transparent_bg: false,
    filename: 'layer-background.png',
    order: 0,
  },
  {
    layer_id: 'skincare-bottle',
    layer_name: '护肤品瓶',
    layer_type: 'subject',
    prompt: 'Luxury skincare serum bottle, elegant frosted glass, minimalist design, white and gold accents, product photography, transparent background, centered composition, soft lighting',
    needs_transparent_bg: true,
    filename: 'layer-bottle.png',
    order: 1,
  },
  {
    layer_id: 'green-leaves',
    layer_name: '绿叶装饰',
    layer_type: 'decoration',
    prompt: 'Fresh green monstera leaves, tropical plant, natural and vibrant, transparent background, studio photography, high detail',
    needs_transparent_bg: true,
    filename: 'layer-leaves.png',
    order: 2,
  },
  {
    layer_id: 'water-droplets',
    layer_name: '水滴元素',
    layer_type: 'decoration',
    prompt: 'Crystal clear water droplets, fresh and pure, transparent background, macro photography, high detail, sparkling',
    needs_transparent_bg: true,
    filename: 'layer-droplets.png',
    order: 3,
  },
];

// 配色变体定义
const COLOR_VARIANTS = [
  {
    id: 'fresh-green',
    name: '清新绿调',
    description: '薄荷绿主调，清新自然',
    colors: ['#A8E6CF', '#56C596', '#2F7F7B', '#FFFFFF'],
    prompt_modifier: 'mint green color palette, fresh and natural atmosphere',
    filename: 'variant-green.png',
  },
  {
    id: 'elegant-white',
    name: '优雅白调',
    description: '珍珠白为主，高级优雅',
    colors: ['#FFFFFF', '#F5F5F5', '#C4B5A0', '#8B7355'],
    prompt_modifier: 'pearl white and beige color palette, elegant and sophisticated',
    filename: 'variant-white.png',
  },
  {
    id: 'soft-pink',
    name: '柔和粉调',
    description: '玫瑰粉调，温柔细腻',
    colors: ['#FFE5EC', '#FFC2D4', '#D4A5A5', '#9B8B8B'],
    prompt_modifier: 'soft pink and rose color palette, gentle and delicate',
    filename: 'variant-pink.png',
  },
];

// 布局样式示例
const LAYOUT_EXAMPLES = [
  {
    id: 'central-focus',
    name: '中心构图',
    prompt: 'Fresh natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle as focal point in center, tropical green leaves decoration, crystal water droplets, clean minimal composition, soft natural lighting, centered layout, high-end product photography style',
    filename: 'layout-central.png',
  },
  {
    id: 'diagonal-dynamic',
    name: '对角线动势',
    prompt: 'Fresh natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle placed diagonally, dynamic composition with diagonal lines, tropical green leaves decoration, crystal water droplets, energetic layout, soft natural lighting, high-end product photography style',
    filename: 'layout-diagonal.png',
  },
  {
    id: 'white-space',
    name: '留白强调',
    prompt: 'Fresh natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle with lots of negative space, minimalist composition with generous white space, sparse tropical green leaves, subtle water droplets, clean and spacious layout, soft natural lighting, high-end product photography style',
    filename: 'layout-whitespace.png',
  },
];

// ============================================================================
// 工具函数
// ============================================================================

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function logInfo(message) {
  console.log(`${colors.cyan}ℹ️  ${message}${colors.reset}`);
}

function logSuccess(message) {
  console.log(`${colors.green}✅ ${message}${colors.reset}`);
}

function logWarning(message) {
  console.log(`${colors.yellow}⚠️  ${message}${colors.reset}`);
}

function logError(message) {
  console.error(`${colors.red}❌ ${message}${colors.reset}`);
}

function logStep(step, total, message) {
  console.log(`${colors.bright}[${step}/${total}] ${message}${colors.reset}`);
}

async function saveBase64Image(base64Data, outputPath) {
  try {
    const buffer = Buffer.from(base64Data, 'base64');
    await fs.writeFile(outputPath, buffer);
    
    const sizeKB = (buffer.length / 1024).toFixed(1);
    logSuccess(`保存图片: ${path.basename(outputPath)} (${sizeKB} KB)`);
    
    return true;
  } catch (error) {
    logError(`保存图片失败: ${error.message}`);
    return false;
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================================
// API 客户端
// ============================================================================

class AIGCClient {
  constructor(serverUrl) {
    this.serverUrl = serverUrl.replace(/\/$/, '');
    this.axios = axios.create({
      baseURL: this.serverUrl,
      timeout: 120000, // 120秒
    });
  }

  async healthCheck() {
    try {
      const response = await this.axios.get('/health', { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      logError(`服务器连接失败: ${error.message}`);
      return false;
    }
  }

  async generateImage(prompt, options = {}) {
    try {
      logInfo(`生成图片: ${prompt.substring(0, 60)}...`);

      const payload = {
        prompt,
        negative_prompt: options.negativePrompt || 
          'low quality, blurry, text, watermark, signature, ugly, distorted, deformed',
        image_size: options.imageSize || '1024x1024',
        num_inference_steps: 20,
        guidance_scale: 7.5,
      };

      if (options.seed !== undefined) {
        payload.seed = options.seed;
      }

      const response = await this.axios.post('/generate-image', payload);

      if (response.status !== 200) {
        logError(`API 错误: ${response.status}`);
        return null;
      }

      const imageBase64 = response.data.image_base64;

      if (!imageBase64) {
        logError('响应中没有图片数据');
        return null;
      }

      logSuccess('图片生成成功');
      return imageBase64;
    } catch (error) {
      logError(`生成图片失败: ${error.message}`);
      return null;
    }
  }

  async removeBackground(imageBase64) {
    try {
      logInfo('正在移除背景...');

      const response = await this.axios.post('/remove-background', {
        image_base64: imageBase64,
      }, {
        timeout: 60000,
      });

      if (response.status !== 200) {
        logError(`API 错误: ${response.status}`);
        return null;
      }

      const resultBase64 = response.data.image_base64;

      if (!resultBase64) {
        logError('响应中没有图片数据');
        return null;
      }

      logSuccess('背景移除成功');
      return resultBase64;
    } catch (error) {
      logError(`移除背景失败: ${error.message}`);
      return null;
    }
  }
}

// ============================================================================
// 生成任务
// ============================================================================

async function generateLayerMaterials(client, outputDir, dryRun) {
  console.log(`\n${colors.magenta}${'='.repeat(60)}`);
  console.log('🎨 生成图层素材');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  const total = LAYER_DEFINITIONS.length;
  let successCount = 0;

  for (let i = 0; i < total; i++) {
    const layer = LAYER_DEFINITIONS[i];
    logStep(i + 1, total, `生成 ${layer.layer_name}`);

    const outputPath = path.join(outputDir, layer.filename);

    if (dryRun) {
      logInfo(`[DRY RUN] 将生成: ${outputPath}`);
      logInfo(`  Prompt: ${layer.prompt.substring(0, 80)}...`);
      logInfo(`  需要透明背景: ${layer.needs_transparent_bg}`);
      continue;
    }

    // 检查是否已存在
    try {
      await fs.access(outputPath);
      logWarning(`文件已存在: ${layer.filename}，跳过`);
      continue;
    } catch {
      // 文件不存在，继续生成
    }

    // 生成图片
    let imageBase64 = await client.generateImage(layer.prompt, {
      seed: 42 + i,
    });

    if (!imageBase64) {
      logError(`生成失败: ${layer.layer_name}`);
      continue;
    }

    // 如果需要透明背景，移除背景
    if (layer.needs_transparent_bg) {
      imageBase64 = await client.removeBackground(imageBase64);
      if (!imageBase64) {
        logError(`移除背景失败: ${layer.layer_name}`);
        continue;
      }
    }

    // 保存图片
    if (await saveBase64Image(imageBase64, outputPath)) {
      successCount++;
    }

    // 避免请求过快
    await sleep(2000);
  }

  console.log(`\n${colors.bright}图层素材生成完成: ${successCount}/${total}${colors.reset}\n`);
}

async function generateColorVariants(client, outputDir, dryRun) {
  console.log(`\n${colors.magenta}${'='.repeat(60)}`);
  console.log('🎨 生成配色变体');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  const total = COLOR_VARIANTS.length;
  let successCount = 0;

  const basePrompt = 'Fresh natural skincare product poster, organic beauty theme, luxury serum bottle as focal point, tropical green leaves decoration, crystal water droplets, clean minimal composition, soft natural lighting, high-end product photography style';

  for (let i = 0; i < total; i++) {
    const variant = COLOR_VARIANTS[i];
    logStep(i + 1, total, `生成 ${variant.name}`);

    const outputPath = path.join(outputDir, variant.filename);

    // 构建完整提示词
    const fullPrompt = `${basePrompt}, ${variant.prompt_modifier}`;

    if (dryRun) {
      logInfo(`[DRY RUN] 将生成: ${outputPath}`);
      logInfo(`  配色: ${variant.colors.join(', ')}`);
      logInfo(`  Prompt: ${fullPrompt.substring(0, 80)}...`);
      continue;
    }

    // 检查是否已存在
    try {
      await fs.access(outputPath);
      logWarning(`文件已存在: ${variant.filename}，跳过`);
      continue;
    } catch {
      // 文件不存在，继续生成
    }

    // 生成图片
    const imageBase64 = await client.generateImage(fullPrompt, {
      imageSize: '768x1024', // 3:4 比例
      seed: 100 + i,
    });

    if (!imageBase64) {
      logError(`生成失败: ${variant.name}`);
      continue;
    }

    // 保存图片
    if (await saveBase64Image(imageBase64, outputPath)) {
      successCount++;
    }

    // 避免请求过快
    await sleep(2000);
  }

  console.log(`\n${colors.bright}配色变体生成完成: ${successCount}/${total}${colors.reset}\n`);
}

async function generateLayoutExamples(client, outputDir, dryRun) {
  console.log(`\n${colors.magenta}${'='.repeat(60)}`);
  console.log('🎨 生成布局示例');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);

  const total = LAYOUT_EXAMPLES.length;
  let successCount = 0;

  for (let i = 0; i < total; i++) {
    const layout = LAYOUT_EXAMPLES[i];
    logStep(i + 1, total, `生成 ${layout.name}`);

    const outputPath = path.join(outputDir, layout.filename);

    if (dryRun) {
      logInfo(`[DRY RUN] 将生成: ${outputPath}`);
      logInfo(`  Prompt: ${layout.prompt.substring(0, 80)}...`);
      continue;
    }

    // 检查是否已存在
    try {
      await fs.access(outputPath);
      logWarning(`文件已存在: ${layout.filename}，跳过`);
      continue;
    } catch {
      // 文件不存在，继续生成
    }

    // 生成图片
    const imageBase64 = await client.generateImage(layout.prompt, {
      imageSize: '768x1024', // 3:4 比例
      seed: 200 + i,
    });

    if (!imageBase64) {
      logError(`生成失败: ${layout.name}`);
      continue;
    }

    // 保存图片
    if (await saveBase64Image(imageBase64, outputPath)) {
      successCount++;
    }

    // 避免请求过快
    await sleep(2000);
  }

  console.log(`\n${colors.bright}布局示例生成完成: ${successCount}/${total}${colors.reset}\n`);
}

async function generateMetadata(outputDir) {
  const metadata = {
    generated_at: new Date().toISOString(),
    version: '2.0',
    layers: LAYER_DEFINITIONS,
    color_variants: COLOR_VARIANTS,
    layout_examples: LAYOUT_EXAMPLES,
  };

  const metadataPath = path.join(outputDir, 'demo-materials-metadata.json');

  try {
    await fs.writeFile(
      metadataPath,
      JSON.stringify(metadata, null, 2),
      'utf8'
    );
    logSuccess(`元数据已保存: ${path.basename(metadataPath)}`);
  } catch (error) {
    logError(`保存元数据失败: ${error.message}`);
  }
}

// ============================================================================
// 主程序
// ============================================================================

async function main() {
  // 解析命令行参数
  const args = process.argv.slice(2);
  
  const config = {
    server: DEFAULT_SERVER,
    output: 'src/assets/images/examples',
    layers: false,
    variants: false,
    layout: false,
    all: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--server' && i + 1 < args.length) {
      config.server = args[++i];
    } else if (arg === '--output' && i + 1 < args.length) {
      config.output = args[++i];
    } else if (arg === '--layers') {
      config.layers = true;
    } else if (arg === '--variants') {
      config.variants = true;
    } else if (arg === '--layout') {
      config.layout = true;
    } else if (arg === '--all') {
      config.all = true;
    } else if (arg === '--dry-run') {
      config.dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      config.help = true;
    }
  }

  // 显示帮助
  if (config.help) {
    console.log(__doc__);
    process.exit(0);
  }

  // 如果没有指定任何选项，默认生成所有
  if (!config.layers && !config.variants && !config.layout) {
    config.all = true;
  }

  // 打印标题
  console.log(`\n${colors.magenta}${colors.bright}`);
  console.log('='.repeat(60));
  console.log('     Demo 素材生成脚本 (Node.js)');
  console.log('='.repeat(60));
  console.log(`${colors.reset}\n`);

  // 显示配置
  console.log(`${colors.bright}配置:${colors.reset}`);
  console.log(`  服务器: ${config.server}`);
  console.log(`  输出目录: ${config.output}`);
  console.log(`  生成图层素材: ${config.all || config.layers}`);
  console.log(`  生成配色变体: ${config.all || config.variants}`);
  console.log(`  生成布局示例: ${config.all || config.layout}`);
  console.log(`  干运行: ${config.dryRun}`);
  console.log();

  // 确认输出目录
  const outputDir = path.resolve(process.cwd(), config.output);
  if (!config.dryRun) {
    await fs.mkdir(outputDir, { recursive: true });
    logSuccess(`输出目录: ${outputDir}`);
  }

  // 创建客户端
  const client = new AIGCClient(config.server);

  // 健康检查
  if (!config.dryRun) {
    logInfo('检查服务器连接...');
    if (!(await client.healthCheck())) {
      logError('服务器连接失败，请检查服务器地址和状态');
      process.exit(1);
    }
    logSuccess('服务器连接成功');
  }

  // 执行生成任务
  const startTime = Date.now();

  try {
    if (config.all || config.layers) {
      await generateLayerMaterials(client, outputDir, config.dryRun);
    }

    if (config.all || config.variants) {
      await generateColorVariants(client, outputDir, config.dryRun);
    }

    if (config.all || config.layout) {
      await generateLayoutExamples(client, outputDir, config.dryRun);
    }

    // 生成元数据
    if (!config.dryRun) {
      await generateMetadata(outputDir);
    }
  } catch (error) {
    if (error.message === 'USER_INTERRUPT') {
      logWarning('\n\n用户中断，程序退出');
      process.exit(1);
    }
    throw error;
  }

  // 统计
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log(`\n${colors.magenta}${'='.repeat(60)}`);
  console.log('✨ 完成');
  console.log(`${'='.repeat(60)}${colors.reset}\n`);
  console.log(`总耗时: ${elapsed} 秒`);
  console.log(`输出目录: ${outputDir}\n`);

  if (config.dryRun) {
    logInfo('这是干运行模式，没有实际生成文件');
    logInfo('移除 --dry-run 参数以实际生成');
  }
}

// 处理中断信号
process.on('SIGINT', () => {
  throw new Error('USER_INTERRUPT');
});

// 运行主程序
main().catch(error => {
  if (error.message !== 'USER_INTERRUPT') {
    logError(`程序错误: ${error.message}`);
    console.error(error);
  }
  process.exit(1);
});
