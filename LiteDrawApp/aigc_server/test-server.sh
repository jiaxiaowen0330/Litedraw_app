#!/bin/bash
# 测试 AIGC 服务器

# 颜色输出
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 默认配置
BASE_URL=${1:-http://localhost:5001}
SKIP_IMAGE=${2:-""}

echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}   测试 AIGC 服务器${NC}"
echo -e "${BLUE}===========================================${NC}"
echo ""
echo -e "${YELLOW}目标地址: ${BASE_URL}${NC}"
echo ""

cd "$(dirname "$0")"

# 构建命令
CMD="python3 servertest.py --base-url $BASE_URL"

if [ "$SKIP_IMAGE" = "--skip-image" ]; then
    CMD="$CMD --skip-image"
    echo -e "${YELLOW}注意: 将跳过图片生成测试${NC}"
    echo ""
fi

# 运行测试
$CMD

