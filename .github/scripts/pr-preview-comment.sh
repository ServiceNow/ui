#!/usr/bin/env bash
# Creates or updates the single sticky preview comment on a pull request.
#
# Usage: pr-preview-comment.sh <published|removed>
#
# Environment (required): GH_TOKEN, GITHUB_REPOSITORY, PR_NUMBER, COMMIT_SHA.
# The comment is found by a hidden marker on a github-actions[bot] comment, so it is never
# duplicated and a user pasting the marker cannot hijack it. Removing a preview that never
# had a comment posts nothing. Pull requests
# are issues for the comments API, which works whatever the PR's base branch is.
set -euo pipefail

state="${1:-}"
marker="<!-- docs-pr-preview -->"
short_sha="${COMMIT_SHA:0:7}"

case "$state" in
  published)
    # The Pages URL needs the "pages: read" permission. Without it, post a link-free message.
    pages_url="$(gh api "repos/$GITHUB_REPOSITORY/pages" --jq .html_url 2>/dev/null || true)"
    if [[ -n "$pages_url" ]]; then
      link="${pages_url%/}/pr-preview/pr-$PR_NUMBER/"
      body="$marker
Docs preview for \`$short_sha\`: $link"
    else
      body="$marker
Docs preview for \`$short_sha\` is published under \`pr-preview/pr-$PR_NUMBER/\` on the Pages site."
    fi
    ;;
  removed)
    body="$marker
The docs preview for this pull request was removed."
    ;;
  *)
    echo "usage: $0 <published|removed>" >&2
    exit 2
    ;;
esac

comments="repos/$GITHUB_REPOSITORY/issues/$PR_NUMBER/comments"
# awk reads all input, so gh is never cut off by a closed pipe (unlike head under pipefail).
existing="$(gh api --paginate "$comments" --jq ".[] | select(.user.login == \"github-actions[bot]\" and (.body | startswith(\"$marker\"))) | .id" | awk 'NR==1')"
if [[ -n "$existing" ]]; then
  gh api --method PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$existing" -f body="$body" >/dev/null
elif [[ "$state" == "published" ]]; then
  gh api --method POST "$comments" -f body="$body" >/dev/null
fi
