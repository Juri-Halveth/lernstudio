#!/usr/bin/env bash
set -eu

if ! command -v node >/dev/null 2>&1; then
  printf '%s\n' 'Node.js 24+ is required: node --version' >&2
  exit 1
fi

course_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
# Only this fixed example runs in Bash. Learners' input goes to the Node process.
HALVETH_BASH_FIRST_OUTPUT=$(printf 'A\n')
export HALVETH_BASH_FIRST_OUTPUT
if [[ -t 1 ]]; then
  export COLUMNS
fi
exec node "$course_dir/lernkurs.mjs" "$@"
