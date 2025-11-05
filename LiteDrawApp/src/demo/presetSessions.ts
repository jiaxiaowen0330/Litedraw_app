/**
 * 预设会话数据
 * 用于离线演示和首次启动展示
 */

import { SessionRecord } from '../types/session';
import { images } from '../assets/images';

/**
 * 户外露营主题预设会话
 */
export const OUTDOOR_CAMPING_SESSION: SessionRecord = {
  sessionId: 'preset_outdoor_camping_002', // 版本号更新，强制重新加载
  timestamp: Date.now() - 86400000, // 1天前
  title: '我是一个小红书户外运动博主，我想要生成一张户外露营的配图',
  isFavorite: true,
  
  initialPrompt: '我是一个小红书户外运动博主，我想要生成一张户外露营的配图',
  
  chatHistory: 'User: 我是一个小红书户外运动博主，我想要生成一张户外露营的配图\nBot: 太棒了！让我帮你打造一张吸引眼球的露营配图。为了更好地满足小红书的风格，请帮我确认几个细节：',
  
  steps: [
    // Step 1: 表单生成
    {
      stepType: 'form',
      timestamp: Date.now() - 86400000 + 1000,
      duration: 1200,
      request: {
        prompt: '我是一个小红书户外运动博主，我想要生成一张户外露营的配图',
      },
      response: {
        text_response: '太棒了！让我帮你打造一张吸引眼球的露营配图。为了更好地满足小红书的风格，请帮我确认几个细节：',
        form: [
          {
            title: '视觉风格',
            options: [
              '清新自然风',
              '温馨治愈系',
              'ins风格调色',
              '复古胶片感'
            ]
          },
          {
            title: '画面焦点',
            options: [
              '露营装备展示',
              '山野风光为主',
              '人物与自然结合',
              '营地氛围感'
            ]
          },
          {
            title: '氛围营造',
            options: [
              '清晨的宁静',
              '日落的温暖',
              '篝火旁的惬意',
              '星空下的浪漫'
            ]
          }
        ],
        json_object: {
          text_response: '太棒了！让我帮你打造一张吸引眼球的露营配图。为了更好地满足小红书的风格，请帮我确认几个细节：',
          form: [
            {
              title: '视觉风格',
              options: [
                '清新自然风',
                '温馨治愈系',
                'ins风格调色',
                '复古胶片感'
              ]
            },
            {
              title: '画面焦点',
              options: [
                '露营装备展示',
                '山野风光为主',
                '人物与自然结合',
                '营地氛围感'
              ]
            },
            {
              title: '氛围营造',
              options: [
                '清晨的宁静',
                '日落的温暖',
                '篝火旁的惬意',
                '星空下的浪漫'
              ]
            }
          ]
        }
      },
      userSelections: {
        '视觉风格': ['清新自然风'],
        '画面焦点': ['营地氛围感', '人物与自然结合'],
        '氛围营造': ['日落的温暖']
      }
    },
    
    // Step 2: 编辑界面生成
    {
      stepType: 'edit',
      timestamp: Date.now() - 86400000 + 3000,
      duration: 2500,
      layoutRequest: {
        prompt: '创建一张小红书风格的户外露营配图，清新自然风格，展现营地氛围和人物与自然的结合，营造日落的温暖感',
        chat_history: 'User: 我是一个小红书户外运动博主，我想要生成一张户外露营的配图\nBot: 太棒了！让我帮你打造一张吸引眼球的露营配图。为了更好地满足小红书的风格，请帮我确认几个细节：',
        selected_options: {
          '视觉风格': ['清新自然风'],
          '画面焦点': ['营地氛围感', '人物与自然结合'],
          '氛围营造': ['日落的温暖']
        }
      },
      layoutResponse: {
        text_response: '已为您生成编辑界面，包含背景、装备和人物元素',
        layoutConfig: {
          meta: {
            sourcePrompt: '我是一个小红书户外运动博主，我想要生成一张户外露营的配图',
            summary: '户外露营风格配图，包含山野背景、帐篷、背包客和文字装饰',
            promptSeed: 'camping-outdoor-xiaohongshu'
          },
          sections: [
            {
              id: 'materials-section',
              title: '图层素材',
              components: [
                {
                  id: 'layer-materials',
                  type: 'media-uploader',
                  title: '素材库',
                  description: '预设的露营场景素材（已抠图处理）',
                  allowMultiple: false,
                  slots: [
                    {
                      id: 'background-slot',
                      label: '背景层',
                      defaultEnabled: true,
                      defaultUri: images.presets.campingBackground,
                      metadata: {
                        layerId: 'background',
                        layerName: '山野营地背景',
                        layerType: 'background',
                        prompt: 'A serene mountain camping scene at sunset, with campfire, orange tent, camping chair, warm golden hour lighting, pine trees in background, professional photography, high quality',
                        zIndex: 0,
                        enabled: true,
                        source: 'preset',
                        hasTransparentBg: false
                      }
                    },
                    {
                      id: 'tent-slot',
                      label: '帐篷',
                      defaultEnabled: true,
                      defaultUri: images.presets.campingTent,
                      metadata: {
                        layerId: 'tent-layer',
                        layerName: '黄色帐篷',
                        layerType: 'subject',
                        prompt: 'Yellow orange camping tent, glowing from inside, warm light, isolated on transparent background, realistic, high quality',
                        zIndex: 2,
                        enabled: true,
                        position: { x: 30, y: 40 },
                        scale: 0.6,
                        source: 'preset',
                        hasTransparentBg: true
                      }
                    },
                    {
                      id: 'hiker-slot',
                      label: '背包客',
                      defaultEnabled: true,
                      defaultUri: images.presets.hikerBackpack,
                      metadata: {
                        layerId: 'hiker-layer',
                        layerName: '背包客背影',
                        layerType: 'subject',
                        prompt: 'Back view of a hiker with blue backpack, wearing cap, outdoor clothing, brown shorts, hiking boots, ready for adventure, isolated on transparent background, realistic',
                        zIndex: 3,
                        enabled: true,
                        position: { x: 65, y: 15 },
                        scale: 0.45,
                        source: 'preset',
                        hasTransparentBg: true
                      }
                    },
                    {
                      id: 'text-overlay-slot',
                      label: '文字装饰',
                      defaultEnabled: true,
                      defaultUri: images.presets.campingText,
                      metadata: {
                        layerId: 'text-overlay',
                        layerName: '标题文字',
                        layerType: 'decoration',
                        text: '自然露营季\n探索山野之趣',
                        zIndex: 4,
                        enabled: true,
                        position: { x: 20, y: 5 },
                        scale: 1.0,
                        source: 'preset',
                        hasTransparentBg: true,
                        style: {
                          fontFamily: 'bold',
                          fontSize: 32,
                          color: '#2D5016',
                          strokeColor: '#FEFAE5',
                          strokeWidth: 6
                        }
                      }
                    }
                  ]
                }
              ]
            },
            {
              id: 'composition-section',
              title: '画面构图',
              components: [
                {
                  id: 'aspect-ratio',
                  type: 'ratio-selector',
                  title: '画布比例',
                  options: [
                    { id: '3:4', label: '3:4', width: 32, height: 42 },
                    { id: '9:16', label: '9:16', width: 32, height: 56 },
                    { id: '1:1', label: '1:1', width: 40, height: 40 },
                    { id: '16:9', label: '16:9', width: 56, height: 32 }
                  ],
                  defaultOptionId: '3:4'
                }
              ]
            },
            {
              id: 'color-section',
              title: '色彩调性',
              components: [
                {
                  id: 'color-palette',
                  type: 'color-palette',
                  title: '色彩方案',
                  options: [
                    {
                      id: 'warm-sunset',
                      label: '暖色日落',
                      colors: ['#FF9A56', '#FFB347', '#FFC470']
                    },
                    {
                      id: 'cool-mountain',
                      label: '清新山野',
                      colors: ['#6FA8DC', '#93C5FD', '#BAE6FD']
                    },
                    {
                      id: 'natural-earth',
                      label: '自然大地',
                      colors: ['#8B7355', '#A0826D', '#C9ADA7']
                    },
                    {
                      id: 'vibrant-adventure',
                      label: '活力探险',
                      colors: ['#FB923C', '#34D399', '#FBBF24']
                    }
                  ],
                  defaultOptionId: 'warm-sunset'
                },
                {
                  id: 'brightness',
                  type: 'slider-group',
                  title: '光线调节',
                  sliders: [
                    {
                      id: 'brightness-value',
                      label: '亮度',
                      min: -30,
                      max: 30,
                      defaultValue: 10
                    },
                    {
                      id: 'contrast-value',
                      label: '对比度',
                      min: -20,
                      max: 20,
                      defaultValue: 5
                    }
                  ]
                },
                {
                  id: 'atmosphere',
                  type: 'chip-group',
                  title: '氛围感',
                  multiple: true,
                  options: [
                    { id: 'warm-glow', label: '温暖光晕' },
                    { id: 'misty', label: '薄雾效果' },
                    { id: 'golden-hour', label: '黄金时刻' }
                  ],
                  defaultValue: ['warm-glow', 'golden-hour']
                }
              ]
            }
            
          ]
        }
      },
      layerPlanRequest: {
        chat_history: 'User: 我是一个小红书户外运动博主，我想要生成一张户外露营的配图\nBot: 太棒了！让我帮你打造一张吸引眼球的露营配图。',
        selected_options: {
          '视觉风格': ['清新自然风'],
          '画面焦点': ['营地氛围感', '人物与自然结合'],
          '氛围营造': ['日落的温暖']
        },
        ui_state: {}
      },
      layerPlanResponse: {
        estimated_layers: 4,
        estimated_time_seconds: 45,
        layer_plan: [
          {
            layer_id: 'background',
            layer_type: 'background',
            layer_name: '山野营地背景',
            prompt: 'A serene mountain camping scene at sunset, with campfire, orange tent, camping chair, warm golden hour lighting, pine trees in background, professional photography, high quality',
            order: 0,
            enabled: true,
            placement: { x: 50, y: 50, scale: 1.0, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: false,
              aspect_ratio: '3:4'
            }
          },
          {
            layer_id: 'tent-layer',
            layer_type: 'subject',
            layer_name: '黄色帐篷',
            prompt: 'Yellow orange camping tent, glowing from inside, warm light, isolated on transparent background, realistic, high quality',
            order: 1,
            enabled: true,
            placement: { x: 30, y: 40, scale: 0.6, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: true,
              aspect_ratio: '1:1'
            }
          },
          {
            layer_id: 'hiker-layer',
            layer_type: 'subject',
            layer_name: '背包客背影',
            prompt: 'Back view of a hiker with blue backpack, wearing cap, outdoor clothing, brown shorts, hiking boots, ready for adventure, isolated on transparent background, realistic',
            order: 2,
            enabled: true,
            placement: { x: 65, y: 15, scale: 0.45, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: true,
              aspect_ratio: '1:1'
            }
          },
          {
            layer_id: 'text-overlay',
            layer_type: 'decoration',
            layer_name: '标题文字',
            prompt: '自然露营季 探索山野之趣',
            order: 3,
            enabled: true,
            placement: { x: 20, y: 5, scale: 1.0, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: true,
              aspect_ratio: '1:1'
            }
          }
        ]
      },
      userUiState: {
        'aspect-ratio': '3:4',
        'color-tone': ['warm-tone'],
        'brightness': {
          'brightness-value': 10
        }
      }
    },
    
    // Step 3: 素材生成
    {
      stepType: 'loading',
      timestamp: Date.now() - 86400000 + 6000,
      duration: 3000,
      compositionMode: true,
      layerPlan: {
        estimated_layers: 4,
        estimated_time_seconds: 45,
        layer_plan: [
          {
            layer_id: 'background',
            layer_type: 'background',
            layer_name: '山野营地背景',
            prompt: 'A serene mountain camping scene at sunset, with campfire, orange tent, camping chair, warm golden hour lighting, pine trees in background, professional photography, high quality',
            order: 0,
            enabled: true,
            placement: { x: 50, y: 50, scale: 1.0, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: false,
              aspect_ratio: '3:4'
            }
          },
          {
            layer_id: 'tent-layer',
            layer_type: 'subject',
            layer_name: '黄色帐篷',
            prompt: 'Yellow orange camping tent, glowing from inside, warm light, isolated on transparent background, realistic, high quality',
            order: 1,
            enabled: true,
            placement: { x: 30, y: 40, scale: 0.6, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: true,
              aspect_ratio: '1:1'
            }
          },
          {
            layer_id: 'hiker-layer',
            layer_type: 'subject',
            layer_name: '背包客背影',
            prompt: 'Back view of a hiker with blue backpack, wearing cap, outdoor clothing, brown shorts, hiking boots, ready for adventure, isolated on transparent background, realistic',
            order: 2,
            enabled: true,
            placement: { x: 65, y: 15, scale: 0.45, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: true,
              aspect_ratio: '1:1'
            }
          },
          {
            layer_id: 'text-overlay',
            layer_type: 'decoration',
            layer_name: '标题文字',
            prompt: '自然露营季 探索山野之趣',
            order: 3,
            enabled: true,
            placement: { x: 20, y: 5, scale: 1.0, opacity: 1.0 },
            generation_params: {
              needs_transparent_bg: true,
              aspect_ratio: '1:1'
            }
          }
        ]
      },
      materialsData: [
        {
          layerId: 'background',
          layerName: '山野营地背景',
          layerType: 'background',
          enabled: true,
          uri: 'camping-background',
          source: 'preset',
          hasTransparentBg: false
        },
        {
          layerId: 'tent-layer',
          layerName: '黄色帐篷',
          layerType: 'object',
          enabled: true,
          uri: 'camping-tent',
          source: 'preset',
          hasTransparentBg: true
        },
        {
          layerId: 'hiker-layer',
          layerName: '背包客背影',
          layerType: 'character',
          enabled: true,
          uri: 'hiker-backpack',
          source: 'preset',
          hasTransparentBg: true
        },
        {
          layerId: 'text-overlay',
          layerName: '标题文字',
          layerType: 'text',
          enabled: true,
          uri: 'camping-text',
          source: 'preset',
          hasTransparentBg: true
        }
      ],
      originalPayload: {
        mode: 'live',
        generatedPrompt: '户外露营风格配图，清新自然风，展现营地氛围和人物与自然结合，日落温暖感',
        uiState: {
          'aspect-ratio': '3:4',
          'color-tone': ['warm-tone'],
          'brightness': {
            'brightness-value': 10
          }
        },
        selectedOptionsFromChat: {
          '视觉风格': ['清新自然风'],
          '画面焦点': ['营地氛围感', '人物与自然结合'],
          '氛围营造': ['日落的温暖']
        },
        chatHistory: 'User: 我是一个小红书户外运动博主，我想要生成一张户外露营的配图\nBot: 太棒了！让我帮你打造一张吸引眼球的露营配图。'
      }
    },
    
    // Step 4: 预览结果
    {
      stepType: 'preview',
      timestamp: Date.now() - 86400000 + 9000,
      duration: 500,
      layers: [
        {
          id: 'tent-layer',
          type: 'image',
          name: '黄色帐篷',
          uri: 'camping-tent',
          sourceType: 'generated',
          locked: false,
          hidden: false,
          opacity: 1,
          zIndex: 2,
          transform: {
            x: 30,
            y: 40,
            scale: 0.6,
            rotation: 0
          },
          createdAt: Date.now() - 86400000 + 9000,
          updatedAt: Date.now() - 86400000 + 9000,
          metadata: {
            layerType: 'subject',
            materialSource: 'preset',
            hasTransparentBg: true
          }
        },
        {
          id: 'hiker-layer',
          type: 'image',
          name: '背包客背影',
          uri: 'hiker-backpack',
          sourceType: 'generated',
          locked: false,
          hidden: false,
          opacity: 1,
          zIndex: 3,
          transform: {
            x: 65,
            y: 15,
            scale: 0.45,
            rotation: 0
          },
          createdAt: Date.now() - 86400000 + 9000,
          updatedAt: Date.now() - 86400000 + 9000,
          metadata: {
            layerType: 'subject',
            materialSource: 'preset',
            hasTransparentBg: true
          }
        },
        {
          id: 'text-overlay',
          type: 'image',
          name: '标题文字',
          uri: 'camping-text',
          sourceType: 'generated',
          locked: false,
          hidden: false,
          opacity: 1,
          zIndex: 4,
          transform: {
            x: 20,
            y: 5,
            scale: 1.0,
            rotation: 0
          },
          createdAt: Date.now() - 86400000 + 9000,
          updatedAt: Date.now() - 86400000 + 9000,
          metadata: {
            layerType: 'decoration',
            materialSource: 'preset',
            hasTransparentBg: true
          }
        }
      ],
      background: {
        mode: 'image',
        imageUri: 'camping-background',
        color: '#FFFFFF',
        fitMode: 'cover',
        opacity: 1.0,
        blurRadius: 0,
        metadata: {
          source: 'preset',
          timestamp: Date.now() - 86400000 + 9000
        }
      },
      generationContext: {
        mode: 'live',
        generatedPrompt: '户外露营风格配图，清新自然风，展现营地氛围和人物与自然结合，日落温暖感',
        uiState: {
          'aspect-ratio': '3:4',
          'color-tone': ['warm-tone'],
          'brightness': {
            'brightness-value': 10
          }
        },
        selectedOptionsFromChat: {
          '视觉风格': ['清新自然风'],
          '画面焦点': ['营地氛围感', '人物与自然结合'],
          '氛围营造': ['日落的温暖']
        },
        chatHistory: 'User: 我是一个小红书户外运动博主，我想要生成一张户外露营的配图\nBot: 太棒了！让我帮你打造一张吸引眼球的露营配图。'
      },
      previewImageUri: 'camping-background'
    }
  ],
  
  totalDuration: 9000,
  thumbnailUri: 'camping-background'
};

/**
 * 所有预设会话
 */
export const PRESET_SESSIONS: SessionRecord[] = [
  OUTDOOR_CAMPING_SESSION
];


