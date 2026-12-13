#!/usr/bin/env bash
# Kiểm tra trước khi push lên repo PUBLIC: chặn nội dung bản quyền bên thứ ba và thông tin cá nhân.
# Dùng: bash _scripts/check-before-push.sh   (exit 0 = an toàn để push)
set -uo pipefail
cd "$(dirname "$0")/.."

SELF="_scripts/check-before-push.sh"
PATTERN="Licensed to|wm:[0-9a-f]{8}|Order [A-Z0-9]{8,}|@gmail\.com"

HITS=$(git ls-files | grep -vx "$SELF" | xargs grep -IlE "$PATTERN" 2>/dev/null || true)
if [ -n "$HITS" ]; then
  echo "❌ Không nên push — các file sau chứa dấu bản quyền / thông tin cá nhân:"
  echo "$HITS"
  exit 1
fi
echo "✅ An toàn để push: không thấy nội dung bản quyền hay email cá nhân trong $(git ls-files | wc -l) file."
