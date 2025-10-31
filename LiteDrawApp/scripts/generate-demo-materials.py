#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Demo 素材生成脚本
自动生成演示模式所需的所有图层素材和变体

使用方法:
    python scripts/generate-demo-materials.py [选项]

选项:
    --server URL        服务器地址 (默认: http://60.205.2.116:5001)
    --output DIR        输出目录 (默认: src/assets/images/examples)
    --layers            只生成图层素材
    --variants          只生成配色变体
    --layout            只生成布局示例
    --all              生成所有素材 (默认)
    --dry-run          不实际生成，只显示计划
    
示例:
    # 生成所有素材
    python scripts/generate-demo-materials.py --all
    
    # 只生成图层素材
    python scripts/generate-demo-materials.py --layers
    
    # 使用本地服务器
    python scripts/generate-demo-materials.py --server http://localhost:5001
"""

import os
import sys
import json
import base64
import argparse
import time
from pathlib import Path
from typing import Dict, List, Optional
import requests
from datetime import datetime


# ============================================================================
# 配置
# ============================================================================

# 默认服务器地址
DEFAULT_SERVER = "http://60.205.2.116:5001"

# 图层定义（来自 DEMO_V2_LAYER_PLAN）
LAYER_DEFINITIONS = [
    {
        "layer_id": "background-gradient",
        "layer_name": "清新背景",
        "layer_type": "background",
        "prompt": "Fresh mint green gradient background, soft and clean, natural light, studio photography, high quality, minimal and elegant",
        "needs_transparent_bg": False,
        "filename": "layer-background.png",
        "order": 0,
    },
    {
        "layer_id": "skincare-bottle",
        "layer_name": "护肤品瓶",
        "layer_type": "subject",
        "prompt": "Luxury skincare serum bottle, elegant frosted glass, minimalist design, white and gold accents, product photography, transparent background, centered composition, soft lighting",
        "needs_transparent_bg": True,
        "filename": "layer-bottle.png",
        "order": 1,
    },
    {
        "layer_id": "green-leaves",
        "layer_name": "绿叶装饰",
        "layer_type": "decoration",
        "prompt": "Fresh green monstera leaves, tropical plant, natural and vibrant, transparent background, studio photography, high detail",
        "needs_transparent_bg": True,
        "filename": "layer-leaves.png",
        "order": 2,
    },
    {
        "layer_id": "water-droplets",
        "layer_name": "水滴元素",
        "layer_type": "decoration",
        "prompt": "Crystal clear water droplets, fresh and pure, transparent background, macro photography, high detail, sparkling",
        "needs_transparent_bg": True,
        "filename": "layer-droplets.png",
        "order": 3,
    },
]

# 配色变体定义（来自 DEMO_V2_LAYOUT_CONFIG）
COLOR_VARIANTS = [
    {
        "id": "fresh-green",
        "name": "清新绿调",
        "description": "薄荷绿主调，清新自然",
        "colors": ["#A8E6CF", "#56C596", "#2F7F7B", "#FFFFFF"],
        "prompt_modifier": "mint green color palette, fresh and natural atmosphere",
        "filename": "variant-green.png",
    },
    {
        "id": "elegant-white",
        "name": "优雅白调",
        "description": "珍珠白为主，高级优雅",
        "colors": ["#FFFFFF", "#F5F5F5", "#C4B5A0", "#8B7355"],
        "prompt_modifier": "pearl white and beige color palette, elegant and sophisticated",
        "filename": "variant-white.png",
    },
    {
        "id": "soft-pink",
        "name": "柔和粉调",
        "description": "玫瑰粉调，温柔细腻",
        "colors": ["#FFE5EC", "#FFC2D4", "#D4A5A5", "#9B8B8B"],
        "prompt_modifier": "soft pink and rose color palette, gentle and delicate",
        "filename": "variant-pink.png",
    },
]

# 布局样式示例
LAYOUT_EXAMPLES = [
    {
        "id": "central-focus",
        "name": "中心构图",
        "prompt": "Fresh natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle as focal point in center, tropical green leaves decoration, crystal water droplets, clean minimal composition, soft natural lighting, centered layout, high-end product photography style",
        "filename": "layout-central.png",
    },
    {
        "id": "diagonal-dynamic",
        "name": "对角线动势",
        "prompt": "Fresh natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle placed diagonally, dynamic composition with diagonal lines, tropical green leaves decoration, crystal water droplets, energetic layout, soft natural lighting, high-end product photography style",
        "filename": "layout-diagonal.png",
    },
    {
        "id": "white-space",
        "name": "留白强调",
        "prompt": "Fresh natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle with lots of negative space, minimalist composition with generous white space, sparse tropical green leaves, subtle water droplets, clean and spacious layout, soft natural lighting, high-end product photography style",
        "filename": "layout-whitespace.png",
    },
]


# ============================================================================
# 工具函数
# ============================================================================

class Colors:
    """终端颜色"""
    HEADER = '\033[95m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    END = '\033[0m'
    BOLD = '\033[1m'


def log_info(message: str):
    """打印信息日志"""
    print(f"{Colors.CYAN}ℹ️  {message}{Colors.END}")


def log_success(message: str):
    """打印成功日志"""
    print(f"{Colors.GREEN}✅ {message}{Colors.END}")


def log_warning(message: str):
    """打印警告日志"""
    print(f"{Colors.YELLOW}⚠️  {message}{Colors.END}")


def log_error(message: str):
    """打印错误日志"""
    print(f"{Colors.RED}❌ {message}{Colors.END}")


def log_step(step: int, total: int, message: str):
    """打印步骤日志"""
    print(f"{Colors.BOLD}[{step}/{total}] {message}{Colors.END}")


def save_base64_image(base64_data: str, output_path: Path):
    """保存 base64 图片到文件"""
    try:
        # 解码 base64
        image_data = base64.b64decode(base64_data)
        
        # 保存文件
        with open(output_path, 'wb') as f:
            f.write(image_data)
        
        # 获取文件大小
        size_kb = len(image_data) / 1024
        log_success(f"保存图片: {output_path.name} ({size_kb:.1f} KB)")
        
        return True
    except Exception as e:
        log_error(f"保存图片失败: {e}")
        return False


# ============================================================================
# API 调用
# ============================================================================

class AIGCClient:
    """AIGC 服务客户端"""
    
    def __init__(self, server_url: str):
        self.server_url = server_url.rstrip('/')
        self.session = requests.Session()
        
    def health_check(self) -> bool:
        """健康检查"""
        try:
            response = self.session.get(
                f"{self.server_url}/health",
                timeout=5
            )
            return response.status_code == 200
        except Exception as e:
            log_error(f"服务器连接失败: {e}")
            return False
    
    def generate_image(
        self,
        prompt: str,
        negative_prompt: Optional[str] = None,
        image_size: str = "1024x1024",
        seed: Optional[int] = None,
    ) -> Optional[str]:
        """
        生成图片
        
        返回: base64 编码的图片数据
        """
        try:
            log_info(f"生成图片: {prompt[:60]}...")
            
            payload = {
                "prompt": prompt,
                "negative_prompt": negative_prompt or "low quality, blurry, text, watermark, signature, ugly, distorted, deformed",
                "image_size": image_size,
                "num_inference_steps": 20,
                "guidance_scale": 7.5,
            }
            
            if seed is not None:
                payload["seed"] = seed
            
            response = self.session.post(
                f"{self.server_url}/generate-image",
                json=payload,
                timeout=120
            )
            
            if response.status_code != 200:
                log_error(f"API 错误: {response.status_code} - {response.text}")
                return None
            
            data = response.json()
            image_base64 = data.get('image_base64')
            
            if not image_base64:
                log_error("响应中没有图片数据")
                return None
            
            log_success("图片生成成功")
            return image_base64
            
        except Exception as e:
            log_error(f"生成图片失败: {e}")
            return None
    
    def remove_background(self, image_base64: str) -> Optional[str]:
        """
        移除背景
        
        返回: 移除背景后的 base64 图片数据
        """
        try:
            log_info("正在移除背景...")
            
            payload = {
                "image_base64": image_base64
            }
            
            response = self.session.post(
                f"{self.server_url}/remove-background",
                json=payload,
                timeout=60
            )
            
            if response.status_code != 200:
                log_error(f"API 错误: {response.status_code} - {response.text}")
                return None
            
            data = response.json()
            result_base64 = data.get('image_base64')
            
            if not result_base64:
                log_error("响应中没有图片数据")
                return None
            
            log_success("背景移除成功")
            return result_base64
            
        except Exception as e:
            log_error(f"移除背景失败: {e}")
            return None


# ============================================================================
# 生成任务
# ============================================================================

def generate_layer_materials(client: AIGCClient, output_dir: Path, dry_run: bool = False):
    """生成图层素材"""
    print(f"\n{Colors.HEADER}{'='*60}")
    print("🎨 生成图层素材")
    print(f"{'='*60}{Colors.END}\n")
    
    total = len(LAYER_DEFINITIONS)
    success_count = 0
    
    for i, layer in enumerate(LAYER_DEFINITIONS, 1):
        log_step(i, total, f"生成 {layer['layer_name']}")
        
        output_path = output_dir / layer['filename']
        
        if dry_run:
            log_info(f"[DRY RUN] 将生成: {output_path}")
            log_info(f"  Prompt: {layer['prompt'][:80]}...")
            log_info(f"  需要透明背景: {layer['needs_transparent_bg']}")
            continue
        
        # 检查是否已存在
        if output_path.exists():
            log_warning(f"文件已存在: {output_path.name}，跳过")
            continue
        
        # 生成图片
        image_base64 = client.generate_image(
            prompt=layer['prompt'],
            seed=42 + i  # 使用固定 seed 保证可重现
        )
        
        if not image_base64:
            log_error(f"生成失败: {layer['layer_name']}")
            continue
        
        # 如果需要透明背景，移除背景
        if layer['needs_transparent_bg']:
            image_base64 = client.remove_background(image_base64)
            if not image_base64:
                log_error(f"移除背景失败: {layer['layer_name']}")
                continue
        
        # 保存图片
        if save_base64_image(image_base64, output_path):
            success_count += 1
        
        # 避免请求过快
        time.sleep(2)
    
    print(f"\n{Colors.BOLD}图层素材生成完成: {success_count}/{total}{Colors.END}\n")


def generate_color_variants(client: AIGCClient, output_dir: Path, dry_run: bool = False):
    """生成配色变体"""
    print(f"\n{Colors.HEADER}{'='*60}")
    print("🎨 生成配色变体")
    print(f"{'='*60}{Colors.END}\n")
    
    total = len(COLOR_VARIANTS)
    success_count = 0
    
    base_prompt = "Fresh natural skincare product poster, organic beauty theme, luxury serum bottle as focal point, tropical green leaves decoration, crystal water droplets, clean minimal composition, soft natural lighting, high-end product photography style"
    
    for i, variant in enumerate(COLOR_VARIANTS, 1):
        log_step(i, total, f"生成 {variant['name']}")
        
        output_path = output_dir / variant['filename']
        
        # 构建完整提示词
        full_prompt = f"{base_prompt}, {variant['prompt_modifier']}"
        
        if dry_run:
            log_info(f"[DRY RUN] 将生成: {output_path}")
            log_info(f"  配色: {variant['colors']}")
            log_info(f"  Prompt: {full_prompt[:80]}...")
            continue
        
        # 检查是否已存在
        if output_path.exists():
            log_warning(f"文件已存在: {output_path.name}，跳过")
            continue
        
        # 生成图片
        image_base64 = client.generate_image(
            prompt=full_prompt,
            image_size="768x1024",  # 3:4 比例
            seed=100 + i
        )
        
        if not image_base64:
            log_error(f"生成失败: {variant['name']}")
            continue
        
        # 保存图片
        if save_base64_image(image_base64, output_path):
            success_count += 1
        
        # 避免请求过快
        time.sleep(2)
    
    print(f"\n{Colors.BOLD}配色变体生成完成: {success_count}/{total}{Colors.END}\n")


def generate_layout_examples(client: AIGCClient, output_dir: Path, dry_run: bool = False):
    """生成布局示例"""
    print(f"\n{Colors.HEADER}{'='*60}")
    print("🎨 生成布局示例")
    print(f"{'='*60}{Colors.END}\n")
    
    total = len(LAYOUT_EXAMPLES)
    success_count = 0
    
    for i, layout in enumerate(LAYOUT_EXAMPLES, 1):
        log_step(i, total, f"生成 {layout['name']}")
        
        output_path = output_dir / layout['filename']
        
        if dry_run:
            log_info(f"[DRY RUN] 将生成: {output_path}")
            log_info(f"  Prompt: {layout['prompt'][:80]}...")
            continue
        
        # 检查是否已存在
        if output_path.exists():
            log_warning(f"文件已存在: {output_path.name}，跳过")
            continue
        
        # 生成图片
        image_base64 = client.generate_image(
            prompt=layout['prompt'],
            image_size="768x1024",  # 3:4 比例
            seed=200 + i
        )
        
        if not image_base64:
            log_error(f"生成失败: {layout['name']}")
            continue
        
        # 保存图片
        if save_base64_image(image_base64, output_path):
            success_count += 1
        
        # 避免请求过快
        time.sleep(2)
    
    print(f"\n{Colors.BOLD}布局示例生成完成: {success_count}/{total}{Colors.END}\n")


def generate_metadata(output_dir: Path):
    """生成元数据文件"""
    metadata = {
        "generated_at": datetime.now().isoformat(),
        "version": "2.0",
        "layers": LAYER_DEFINITIONS,
        "color_variants": COLOR_VARIANTS,
        "layout_examples": LAYOUT_EXAMPLES,
    }
    
    metadata_path = output_dir / "demo-materials-metadata.json"
    
    try:
        with open(metadata_path, 'w', encoding='utf-8') as f:
            json.dump(metadata, f, indent=2, ensure_ascii=False)
        log_success(f"元数据已保存: {metadata_path.name}")
    except Exception as e:
        log_error(f"保存元数据失败: {e}")


# ============================================================================
# 主程序
# ============================================================================

def main():
    parser = argparse.ArgumentParser(
        description="生成 Demo 模式所需的素材",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    
    parser.add_argument(
        '--server',
        default=DEFAULT_SERVER,
        help=f'服务器地址 (默认: {DEFAULT_SERVER})'
    )
    
    parser.add_argument(
        '--output',
        default='src/assets/images/examples',
        help='输出目录 (默认: src/assets/images/examples)'
    )
    
    parser.add_argument(
        '--layers',
        action='store_true',
        help='只生成图层素材'
    )
    
    parser.add_argument(
        '--variants',
        action='store_true',
        help='只生成配色变体'
    )
    
    parser.add_argument(
        '--layout',
        action='store_true',
        help='只生成布局示例'
    )
    
    parser.add_argument(
        '--all',
        action='store_true',
        help='生成所有素材 (默认)'
    )
    
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='不实际生成，只显示计划'
    )
    
    args = parser.parse_args()
    
    # 如果没有指定任何选项，默认生成所有
    if not (args.layers or args.variants or args.layout):
        args.all = True
    
    # 打印标题
    print(f"\n{Colors.HEADER}{Colors.BOLD}")
    print("=" * 60)
    print("     Demo 素材生成脚本")
    print("=" * 60)
    print(f"{Colors.END}\n")
    
    # 显示配置
    print(f"{Colors.BOLD}配置:{Colors.END}")
    print(f"  服务器: {args.server}")
    print(f"  输出目录: {args.output}")
    print(f"  生成图层素材: {args.all or args.layers}")
    print(f"  生成配色变体: {args.all or args.variants}")
    print(f"  生成布局示例: {args.all or args.layout}")
    print(f"  干运行: {args.dry_run}")
    print()
    
    # 确认输出目录
    output_dir = Path(args.output)
    if not args.dry_run:
        output_dir.mkdir(parents=True, exist_ok=True)
        log_success(f"输出目录: {output_dir.absolute()}")
    
    # 创建客户端
    client = AIGCClient(args.server)
    
    # 健康检查
    if not args.dry_run:
        log_info("检查服务器连接...")
        if not client.health_check():
            log_error("服务器连接失败，请检查服务器地址和状态")
            sys.exit(1)
        log_success("服务器连接成功")
    
    # 执行生成任务
    start_time = time.time()
    
    try:
        if args.all or args.layers:
            generate_layer_materials(client, output_dir, args.dry_run)
        
        if args.all or args.variants:
            generate_color_variants(client, output_dir, args.dry_run)
        
        if args.all or args.layout:
            generate_layout_examples(client, output_dir, args.dry_run)
        
        # 生成元数据
        if not args.dry_run:
            generate_metadata(output_dir)
        
    except KeyboardInterrupt:
        log_warning("\n\n用户中断，程序退出")
        sys.exit(1)
    
    # 统计
    elapsed = time.time() - start_time
    
    print(f"\n{Colors.HEADER}{'='*60}")
    print(f"✨ 完成")
    print(f"{'='*60}{Colors.END}\n")
    print(f"总耗时: {elapsed:.1f} 秒")
    print(f"输出目录: {output_dir.absolute()}\n")
    
    if args.dry_run:
        log_info("这是干运行模式，没有实际生成文件")
        log_info("移除 --dry-run 参数以实际生成")


if __name__ == '__main__':
    main()


