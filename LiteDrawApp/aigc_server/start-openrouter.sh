#!/bin/bash
# 启动 OpenRouter 服务器（支持图像生成）

# 颜色输出
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}   启动 OpenRouter 服务器${NC}"
echo -e "${BLUE}===========================================${NC}"
echo ""

# 检查环境变量
if [ -z "$OPENAI_API_KEY" ]; then
    echo -e "${RED}错误: OPENAI_API_KEY 环境变量未设置!${NC}"
    echo ""
    echo "请先设置 OpenRouter API Key:"
    echo "  export OPENAI_API_KEY='sk-or-v1-你的OpenRouter-Key'"
    echo ""
    exit 1
fi

# 设置 OpenRouter URL（如果未设置）
if [ -z "$OPENAI_BASE_URL" ]; then
    export OPENAI_BASE_URL='https://openrouter.ai/api/v1'
    echo -e "${YELLOW}→ 自动设置 OPENAI_BASE_URL=${OPENAI_BASE_URL}${NC}"
fi

# 设置默认图像模型（如果未设置）
if [ -z "$OPENAI_IMAGE_MODEL" ]; then
    export OPENAI_IMAGE_MODEL='google/gemini-2.5-flash-image-preview'
    echo -e "${YELLOW}→ 自动设置图像模型为 ${OPENAI_IMAGE_MODEL}${NC}"
fi

# 检查依赖
echo ""
echo -e "${BLUE}→ 检查 Python 依赖...${NC}"
python3 -c "import flask, flask_cors, openai" 2>/dev/null
if [ $? -ne 0 ]; then
    echo -e "${RED}缺少必要的 Python 包!${NC}"
    echo ""
    echo "请安装依赖:"
    echo "  pip install flask flask-cors openai"
    echo ""
    exit 1
fi

echo -e "${GREEN}✓ 依赖检查通过${NC}"
echo ""

# 显示配置
echo -e "${BLUE}→ 当前配置:${NC}"
echo "  Base URL: ${OPENAI_BASE_URL}"
echo "  API Key: ${OPENAI_API_KEY:0:15}..."
echo "  Text Model: ${OPENAI_TEXT_MODEL:-google/gemini-2.5-flash (默认)}"
echo "  Image Model: ${OPENAI_IMAGE_MODEL}"
echo ""
echo -e "${GREEN}✓ OpenRouter 图像生成已启用${NC}"
echo -e "${YELLOW}  服务器会自动使用 chat/completions + modalities 格式${NC}"
echo ""

# 启动服务器
echo -e "${BLUE}→ 启动服务器 (端口 5001)...${NC}"
echo ""

cd "$(dirname "$0")"
python3 aigc-openai-server.py

