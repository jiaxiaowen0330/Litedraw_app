#!/bin/bash
# 启动 SiliconFlow (硅基流动) 服务器

# 颜色输出
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}   启动 SiliconFlow 服务器${NC}"
echo -e "${BLUE}===========================================${NC}"
echo ""

# 检查环境变量
if [ -z "$SILICONFLOW_API_KEY" ]; then
    echo -e "${RED}错误: SILICONFLOW_API_KEY 环境变量未设置!${NC}"
    echo ""
    echo "请先设置 SiliconFlow API Key:"
    echo "  export SILICONFLOW_API_KEY='sk-your-api-key'"
    echo ""
    echo "获取 API Key："
    echo "  1. 访问 https://siliconflow.cn/"
    echo "  2. 注册/登录账户"
    echo "  3. 在控制台生成 API Key"
    echo ""
    exit 1
fi

# 检查依赖
echo -e "${BLUE}→ 检查 Python 依赖...${NC}"
python3 -c "import flask, flask_cors, requests" 2>/dev/null
if [ $? -ne 0 ]; then
    echo -e "${RED}缺少必要的 Python 包!${NC}"
    echo ""
    echo "请安装依赖:"
    echo "  pip install flask flask-cors requests"
    echo ""
    exit 1
fi

echo -e "${GREEN}✓ 依赖检查通过${NC}"
echo ""

# 显示配置
echo -e "${BLUE}→ 当前配置:${NC}"
echo "  API Key: ${SILICONFLOW_API_KEY:0:15}..."
echo "  Text Model: ${SILICONFLOW_TEXT_MODEL:-Qwen/Qwen2.5-7B-Instruct (默认)}"
echo "  Image Model: ${SILICONFLOW_IMAGE_MODEL:-Kwai-Kolors/Kolors (默认)}"
echo "  Image Size: ${SILICONFLOW_IMAGE_SIZE:-1024x1024 (默认)}"
echo ""
echo -e "${GREEN}✓ SiliconFlow 配置完成${NC}"
echo -e "${YELLOW}  使用国内服务商，速度更快！${NC}"
echo ""

# 启动服务器
echo -e "${BLUE}→ 启动服务器 (端口 5001)...${NC}"
echo ""

cd "$(dirname "$0")"
python3 aigc-siliconflow-server.py

