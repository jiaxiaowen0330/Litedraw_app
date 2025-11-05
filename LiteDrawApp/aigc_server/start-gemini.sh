#!/bin/bash
# 启动 Gemini AI 服务器

# 颜色输出
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}   启动 Gemini AI 服务器${NC}"
echo -e "${BLUE}===========================================${NC}"
echo ""

# 检查环境变量
if [ -z "$GEMINI_API_KEY" ]; then
    echo -e "${RED}错误: GEMINI_API_KEY 环境变量未设置!${NC}"
    echo ""
    echo "请先设置环境变量:"
    echo "  export GEMINI_API_KEY='your-api-key-here'"
    echo ""
    exit 1
fi

# 检查依赖
echo -e "${BLUE}→ 检查 Python 依赖...${NC}"
python3 -c "import flask, flask_cors, google.genai" 2>/dev/null
if [ $? -ne 0 ]; then
    echo -e "${RED}缺少必要的 Python 包!${NC}"
    echo ""
    echo "请安装依赖:"
    echo "  pip install flask flask-cors google-generativeai"
    echo ""
    exit 1
fi

echo -e "${GREEN}✓ 依赖检查通过${NC}"
echo ""

# 启动服务器
echo -e "${BLUE}→ 启动服务器 (端口 5001)...${NC}"
echo ""

cd "$(dirname "$0")"
python3 aigc-gemini-server.py

