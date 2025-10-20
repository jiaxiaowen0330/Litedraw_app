import { DynamicLayoutConfig } from '../types/editLayout';

export const DEMO_INITIAL_USER_PROMPT = '我想生成一张中国风的商品海报，面向学生群体。';

export const DEMO_FORM_PAYLOAD = {
  text_response:
    '了解啦！为了更好地设计这张中国风的学生海报，我准备了几个问题，请选择最符合你想法的选项～',
  form: [
    {
      title: '海报核心主题',
      options: ['学习氛围', '校园生活', '文化传承', '节日活动'],
    },
    {
      title: '主打产品类型',
      options: ['学习用品', '文创礼盒', '国潮服饰', '智能学习设备'],
    },
    {
      title: '视觉风格偏好',
      options: ['传统水墨', '现代国潮', '新中式插画', '古风霓虹混搭'],
    },
    {
      title: '色彩倾向',
      options: ['暖色系', '清爽青绿', '深蓝金', '撞色拼接'],
    },
  ],
};

export const DEMO_FOLLOWUP_RESPONSE = {
  text_response:
    '好的，我会结合这些选择来构建编辑界面。若还有新的想法，也可以继续告诉我～',
};

export const DEMO_FINAL_PROMPT =
  'Design a Chinese-style promotional poster targeting students. Highlight study supplies with a lively campus atmosphere, blending traditional ink wash textures with modern graphic layouts, using warm palette accents and dynamic typography. Emphasize cultural heritage while keeping the overall mood energetic and youthful.';

export const DEMO_LAYOUT_CONFIG: DynamicLayoutConfig = {
  meta: {
    summary:
      '以国风调性呈现学习用品，营造年轻学生的活力氛围。',
    sourcePrompt: DEMO_FINAL_PROMPT,
  },
  sections: [
    {
      id: 'product-showcase',
      title: '商品与元素',
      components: [
        {
          type: 'toggle-list',
          id: 'feature-elements',
          title: '优先展示元素',
          options: [
            { id: 'stationary-kit', label: '学习文具礼盒', defaultActive: true },
            { id: 'calligraphy', label: '毛笔书法元素', defaultActive: true },
            { id: 'student-figures', label: '学生角色剪影', defaultActive: true },
            { id: 'campus-icons', label: '校园建筑剪影' },
            { id: 'qr-code', label: '二维码扫码区' },
          ],
        },
        {
          type: 'text-area',
          id: 'selling-points',
          title: '卖点文案',
          placeholder: '例如：开学特惠 / 国风手账 / 限量定制。',
          autoGrow: true,
        },
        {
          type: 'media-uploader',
          id: 'reference-assets',
          title: '构成元素',
          description: '根据默认标注上传或替换关键元素素材。',
          allowMultiple: true,
          uploadToggleLabel: '用户上传',
          placeholderLabel: '待上传',
          addButtonLabel: '新增元素',
          slots: [
            { id: 'primary-product', label: '主体产品', defaultEnabled: true },
            { id: 'secondary-product', label: '辅助产品', defaultEnabled: true, removable: true },
            { id: 'background-scene', label: '背景氛围', defaultEnabled: true },
            { id: 'decor-detail', label: '装饰元素', defaultEnabled: true, removable: true },
          ],
        },
      ],
    },
    {
      id: 'brand-positioning',
      title: '品牌定位',
      description: '根据你的描述，以下要素将帮助我们明确这张海报的调性。',
      components: [
        {
          type: 'chip-group',
          id: 'target-audience',
          title: '目标群体',
          multiple: false,
          defaultValue: ['college'],
          options: [
            { id: 'middle-school', label: '初高中学生' },
            { id: 'college', label: '大学生' },
            { id: 'postgraduate', label: '备考人群' },
            { id: 'club', label: '社团成员' },
          ],
        },
        {
          type: 'chip-group',
          id: 'poster-goal',
          title: '海报目标',
          multiple: true,
          defaultValue: ['drive-interest', 'brand-awareness'],
          options: [
            { id: 'drive-interest', label: '激发兴趣' },
            { id: 'brand-awareness', label: '品牌曝光' },
            { id: 'promote-sale', label: '转化成交' },
            { id: 'event-signup', label: '活动报名' },
          ],
        },
        {
          type: 'text-area',
          id: 'core-message',
          title: '主文案思路',
          placeholder: '例如：国潮新学期，书写你的精彩故事！',
          defaultValue: '国潮学习季，点燃少年成长力。',
          maxLength: 120,
        },
      ],
    },
    {
      id: 'visual-style',
      title: '视觉风格',
      description: '通过配色与风格权重调节视觉基调。',
      components: [
        {
          type: 'color-palette',
          id: 'color-scheme',
          title: '推荐色彩搭配',
          defaultOptionId: 'warm-tradition',
          options: [
            {
              id: 'warm-tradition',
              label: '暖金朱砂',
              description: '以朱砂与米白组合营造温暖而庄重的氛围。',
              colors: ['#F4D19B', '#C13F2C', '#F8EAD8', '#7A2117'],
            },
            {
              id: 'fresh-jade',
              label: '青绿山水',
              description: '青绿对比带来清爽感，更显青春活力。',
              colors: ['#2F7F7B', '#92D5BB', '#F5F9F1', '#1D4042'],
            },
            {
              id: 'ink-gold',
              label: '水墨金辉',
              description: '深蓝与金色点缀突出质感与科技感。',
              colors: ['#0F2A3F', '#1C4B67', '#CFA64E', '#F3E7C6'],
            },
          ],
        },
        {
          type: 'slider-group',
          id: 'style-weights',
          title: '风格权重',
          sliders: [
            {
              id: 'tradition-modern',
              label: '传统 vs. 现代',
              min: 0,
              max: 10,
              defaultValue: 7,
            },
            {
              id: 'serenity-energy',
              label: '静谧 vs. 活力',
              min: 0,
              max: 10,
              defaultValue: 6,
            },
            {
              id: 'detail-minimal',
              label: '写实 vs. 极简',
              min: 0,
              max: 10,
              defaultValue: 4,
            },
          ],
        },
      ],
    },
    {
      id: 'composition',
      title: '画面结构',
      components: [
        {
          type: 'ratio-selector',
          id: 'aspect-ratio',
          title: '画幅比例',
          defaultOptionId: '3:4',
          options: [
            { id: '1:1', label: '1:1', width: 40, height: 40 },
            { id: '3:4', label: '3:4', width: 32, height: 42 },
            { id: '16:9', label: '16:9', width: 48, height: 28 },
            { id: '9:16', label: '9:16', width: 28, height: 48 },
          ],
        },
        {
          type: 'chip-group',
          id: 'composition-style',
          title: '版式偏好',
          multiple: true,
          defaultValue: ['central-focus'],
          options: [
            { id: 'central-focus', label: '中心构图' },
            { id: 'symmetry', label: '对称排布' },
            { id: 'dynamic-diagonal', label: '对角线动势' },
            { id: 'white-space', label: '留白强调' },
          ],
        },
      ],
    },
  ],
};
