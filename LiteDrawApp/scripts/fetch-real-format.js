/**
 * 获取真实的后端数据格式
 * 运行：node scripts/fetch-real-format.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BACKEND_URL = 'http://60.205.2.116:5001';
const TEST_PROMPT = '我是一个小红书户外运动博主，我想要生成一张户外露营的配图';

async function fetchFormGeneration() {
  console.log('\n=== 1. 获取表单生成数据 ===\n');
  
  try {
    const response = await axios.post(`${BACKEND_URL}/generate-json`, {
      prompt: TEST_PROMPT
    }, { timeout: 30000 });
    
    console.log('✅ 表单生成成功');
    
    const output = path.join(__dirname, 'real-form-response.json');
    fs.writeFileSync(output, JSON.stringify(response.data, null, 2));
    console.log(`📁 已保存到 ${output}\n`);
    
    return response.data;
  } catch (error) {
    console.error('❌ 失败:', error.message);
    return null;
  }
}

async function fetchLayoutGeneration(formData) {
  console.log('\n=== 2. 获取编辑界面数据 ===\n');
  
  const selectedOptions = {
    '视觉风格': ['清新自然风'],
    '画面焦点': ['营地氛围感', '人物与自然结合'],
    '氛围营造': ['日落的温暖']
  };
  
  const chatHistory = `User: ${TEST_PROMPT}\nBot: ${formData?.text_response || '太棒了！'}`;
  
  try {
    const response = await axios.post(`${BACKEND_URL}/generate-layout`, {
      prompt: TEST_PROMPT,
      chat_history: chatHistory,
      selected_options: selectedOptions
    }, { timeout: 30000 });
    
    console.log('✅ 编辑界面生成成功');
    
    const output = path.join(__dirname, 'real-layout-response.json');
    fs.writeFileSync(output, JSON.stringify(response.data, null, 2));
    console.log(`📁 已保存到 ${output}\n`);
    
    return response.data;
  } catch (error) {
    console.error('❌ 失败:', error.message);
    return null;
  }
}

async function fetchLayerPlan() {
  console.log('\n=== 3. 获取图层计划数据 ===\n');
  
  const selectedOptions = {
    '视觉风格': ['清新自然风'],
    '画面焦点': ['营地氛围感', '人物与自然结合'],
    '氛围营造': ['日落的温暖']
  };
  
  const chatHistory = `User: ${TEST_PROMPT}\nBot: 太棒了！让我帮你打造一张吸引眼球的露营配图。`;
  
  try {
    const response = await axios.post(`${BACKEND_URL}/analyze-layer-plan`, {
      chat_history: chatHistory,
      selected_options: selectedOptions,
      ui_state: {
        'aspect-ratio': '3:4',
        'composition-style': '三分法则',
        'color-tone': '暖色系',
        'brightness': 10
      }
    }, { timeout: 30000 });
    
    console.log('✅ 图层计划生成成功');
    
    const output = path.join(__dirname, 'real-layer-plan-response.json');
    fs.writeFileSync(output, JSON.stringify(response.data, null, 2));
    console.log(`📁 已保存到 ${output}\n`);
    
    return response.data;
  } catch (error) {
    console.error('❌ 失败:', error.message);
    return null;
  }
}

async function main() {
  console.log('🚀 开始获取真实数据格式...');
  console.log(`后端地址: ${BACKEND_URL}\n`);
  
  const formData = await fetchFormGeneration();
  if (!formData) return;
  
  await new Promise(r => setTimeout(r, 1000));
  
  const layoutData = await fetchLayoutGeneration(formData);
  if (!layoutData) return;
  
  await new Promise(r => setTimeout(r, 1000));
  
  const layerPlan = await fetchLayerPlan();
  
  console.log('\n✅ 所有数据获取完成！');
  console.log('\n生成的文件:');
  console.log('  - scripts/real-form-response.json');
  console.log('  - scripts/real-layout-response.json');
  console.log('  - scripts/real-layer-plan-response.json');
}

main().catch(err => {
  console.error('\n❌ 错误:', err.message);
  process.exit(1);
});

