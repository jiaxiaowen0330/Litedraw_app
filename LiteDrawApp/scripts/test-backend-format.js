/**
 * 测试脚本：调用后端接口，查看真实的数据格式
 * 运行：node scripts/test-backend-format.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 配置后端地址
const BACKEND_URL = 'http://localhost:5001';

// 测试数据
const TEST_PROMPT = '我是一个小红书户外运动博主，我想要生成一张户外露营的配图';

async function testFormGeneration() {
  console.log('\n=== 测试 1: 表单生成 (/generate-json) ===\n');
  
  try {
    const response = await axios.post(`${BACKEND_URL}/generate-json`, {
      prompt: TEST_PROMPT
    });
    
    console.log('✅ 表单生成成功');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
    // 保存到文件
    fs.writeFileSync(
      path.join(__dirname, 'form-response.json'),
      JSON.stringify(response.data, null, 2)
    );
    console.log('\n📁 已保存到 scripts/form-response.json');
    
    return response.data;
  } catch (error) {
    console.error('❌ 表单生成失败:', error.message);
    return null;
  }
}

async function testLayoutGeneration(formData) {
  console.log('\n=== 测试 2: 编辑界面生成 (/generate-layout) ===\n');
  
  // 模拟用户选择
  const selectedOptions = {
    '视觉风格': ['清新自然风'],
    '画面焦点': ['营地氛围感', '人物与自然结合'],
    '氛围营造': ['日落的温暖']
  };
  
  const chatHistory = `User: ${TEST_PROMPT}\nBot: ${formData?.text_response || ''}`;
  
  try {
    const response = await axios.post(`${BACKEND_URL}/generate-layout`, {
      prompt: TEST_PROMPT,
      chat_history: chatHistory,
      selected_options: selectedOptions
    });
    
    console.log('✅ 编辑界面生成成功');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
    // 保存到文件
    fs.writeFileSync(
      path.join(__dirname, 'layout-response.json'),
      JSON.stringify(response.data, null, 2)
    );
    console.log('\n📁 已保存到 scripts/layout-response.json');
    
    return response.data;
  } catch (error) {
    console.error('❌ 编辑界面生成失败:', error.message);
    return null;
  }
}

async function testLayerPlanGeneration() {
  console.log('\n=== 测试 3: 图层计划生成 (/analyze-layer-plan) ===\n');
  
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
    });
    
    console.log('✅ 图层计划生成成功');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
    // 保存到文件
    fs.writeFileSync(
      path.join(__dirname, 'layer-plan-response.json'),
      JSON.stringify(response.data, null, 2)
    );
    console.log('\n📁 已保存到 scripts/layer-plan-response.json');
    
    return response.data;
  } catch (error) {
    console.error('❌ 图层计划生成失败:', error.message);
    return null;
  }
}

async function main() {
  console.log('🚀 开始测试后端接口...\n');
  console.log(`后端地址: ${BACKEND_URL}`);
  console.log(`测试提示词: ${TEST_PROMPT}\n`);
  
  // 测试 1: 表单生成
  const formData = await testFormGeneration();
  
  if (!formData) {
    console.log('\n⚠️ 表单生成失败，跳过后续测试');
    return;
  }
  
  // 等待一秒
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 测试 2: 编辑界面生成
  const layoutData = await testLayoutGeneration(formData);
  
  // 等待一秒
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 测试 3: 图层计划生成
  const layerPlanData = await testLayerPlanGeneration();
  
  console.log('\n✅ 所有测试完成！');
  console.log('\n📋 生成的文件:');
  console.log('  - scripts/form-response.json');
  console.log('  - scripts/layout-response.json');
  console.log('  - scripts/layer-plan-response.json');
}

main().catch(error => {
  console.error('\n❌ 发生错误:', error);
  process.exit(1);
});

