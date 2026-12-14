#!/bin/zsh
cd "${0:A:h}" || exit 1
if ! command -v node >/dev/null; then
  echo "请先安装 Node.js 20 或以上版本，也可直接打开 design-system.html 浏览图标。"
  exit 1
fi
echo "关闭此窗口或按 Control+C 结束本地管理。"
exec node scripts/icons.mjs serve 0 --open
