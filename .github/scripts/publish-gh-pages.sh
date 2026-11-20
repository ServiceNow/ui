#!/usr/bin/env bash
# Publishes (or removes) one folder of the gh-pages branch without disturbing the rest.
#
# Usage:
#   publish-gh-pages.sh publish <target> <source-dir>
#   publish-gh-pages.sh remove  <target>
#
# <target> is a folder inside gh-pages (for example pr-preview/pr-12), or "." for the
# site root. Publishing to "." replaces everything except pr-preview/. The branch is
# created as an orphan branch when it does not exist yet, and .nojekyll is always kept
# at its root.
#
# Several workflows push to the same branch, each touching its own folder. The script
# rebuilds its commit on top of the latest remote branch and retries when the push loses
# a race, so no publish is dropped.
#
# Environment (all optional):
#   GH_PAGES_REMOTE   Remote to publish to. Default: origin.
#   GH_PAGES_BRANCH   Branch to publish to. Default: gh-pages.
#   GH_PAGES_MESSAGE  Commit message. Default: derived from the arguments.
#   GH_PAGES_ATTEMPTS Maximum push attempts. Default: 5.
set -euo pipefail

usage() {
  echo "usage: $0 publish <target> <source-dir> | $0 remove <target>" >&2
  exit 2
}

mode="${1:-}"
target="${2:-}"
source_dir="${3:-}"
[[ -n "$target" ]] || usage
case "$mode" in
  publish) [[ -d "$source_dir" ]] || { echo "source dir not found: $source_dir" >&2; exit 2; } ;;
  remove) [[ "$target" != "." ]] || { echo "refusing to remove the site root" >&2; exit 2; } ;;
  *) usage ;;
esac
if [[ "$target" == /* || "$target" == ".." || "$target" == ../* || "$target" == */../* || "$target" == */.. ]]; then
  echo "invalid target: $target" >&2
  exit 2
fi

remote="${GH_PAGES_REMOTE:-origin}"
branch="${GH_PAGES_BRANCH:-gh-pages}"
attempts="${GH_PAGES_ATTEMPTS:-5}"
message="${GH_PAGES_MESSAGE:-docs: $mode $target}"
[[ -z "$source_dir" ]] || source_dir="$(cd "$source_dir" && pwd)"

# Work on a throwaway index and work tree so the caller's checkout is left untouched.
export GIT_DIR
GIT_DIR="$(git rev-parse --absolute-git-dir)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
export GIT_WORK_TREE="$work/tree"
export GIT_INDEX_FILE="$work/index"
export GIT_AUTHOR_NAME="github-actions[bot]"
export GIT_COMMITTER_NAME="github-actions[bot]"
export GIT_AUTHOR_EMAIL="41898798+github-actions[bot]@users.noreply.github.com"
export GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"

for ((attempt = 1; attempt <= attempts; attempt++)); do
  rm -rf "$GIT_WORK_TREE" "$GIT_INDEX_FILE"
  mkdir -p "$GIT_WORK_TREE"

  # Start from the latest remote branch, or from nothing when it does not exist yet.
  parent=""
  if git ls-remote --exit-code --heads "$remote" "$branch" >/dev/null 2>&1; then
    # Fetch only the tip: the checkout is shallow, and the new commit needs just this parent.
    git fetch --quiet --no-tags --depth=1 "$remote" "+refs/heads/$branch:refs/remotes/$remote/$branch"
    parent="$(git rev-parse "refs/remotes/$remote/$branch")"
    git read-tree "$parent"
    git checkout-index --all --quiet
  else
    git read-tree --empty
  fi

  if [[ "$target" == "." ]]; then
    find "$GIT_WORK_TREE" -mindepth 1 -maxdepth 1 ! -name pr-preview -exec rm -rf {} +
    cp -R "$source_dir"/. "$GIT_WORK_TREE"/
  else
    rm -rf "${GIT_WORK_TREE:?}/$target"
    if [[ "$mode" == "publish" ]]; then
      mkdir -p "$GIT_WORK_TREE/$target"
      cp -R "$source_dir"/. "$GIT_WORK_TREE/$target"/
    fi
  fi
  touch "$GIT_WORK_TREE/.nojekyll"

  git add --all
  tree="$(git write-tree)"
  if [[ -n "$parent" && "$tree" == "$(git rev-parse "$parent^{tree}")" ]]; then
    echo "gh-pages already up to date for $target"
    exit 0
  fi

  commit_args=(-m "$message")
  [[ -z "$parent" ]] || commit_args=(-p "$parent" "${commit_args[@]}")
  commit="$(git commit-tree "$tree" "${commit_args[@]}")"

  if git push --quiet "$remote" "$commit:refs/heads/$branch"; then
    echo "gh-pages updated for $target ($commit)"
    exit 0
  fi
  echo "push lost a race (attempt $attempt of $attempts), retrying" >&2
  sleep $((attempt * 2 + RANDOM % 3))
done

echo "could not publish $target to $branch after $attempts attempts" >&2
exit 1
