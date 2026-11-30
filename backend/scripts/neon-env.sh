#!/usr/bin/env bash
# Записує DB_URL, DB_USERNAME і DB_PASSWORD у backend/.env зі змінних Neon (../.env.local).
# Інші рядки .env не змінює.
set -euo pipefail

backend=$(cd "$(dirname "$0")/.." && pwd)
source_file="$backend/../.env.local"
target="$backend/.env"

# Пряме зʼєднання (не pooler): застосунок має власний пул HikariCP, а міграціям Flyway потрібна пряма сесія
url=$(grep -E '^DATABASE_URL_UNPOOLED=' "$source_file" | head -1 | cut -d= -f2- | tr -d "\"'" || true)
if [ -z "$url" ]; then
    echo "DATABASE_URL_UNPOOLED не знайдено в $source_file. Виконайте: neon env pull" >&2
    exit 1
fi

# postgresql://user:password@host/db?params -> окремо user, password і адреса
rest=${url#*://}
credentials=${rest%%@*}
address=${rest#*@}

updated=$(mktemp "$target.XXXXXX")
if [ -f "$target" ]; then
    grep -vE '^DB_(URL|USERNAME|PASSWORD)=' "$target" > "$updated" || true
fi
{
    # драйвер JDBC знає лише написання channelBinding
    echo "DB_URL=jdbc:postgresql://${address/channel_binding=/channelBinding=}"
    echo "DB_USERNAME=${credentials%%:*}"
    echo "DB_PASSWORD=${credentials#*:}"
} >> "$updated"
mv "$updated" "$target"

echo "Записано DB_URL, DB_USERNAME, DB_PASSWORD у $target"
