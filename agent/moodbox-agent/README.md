# MoodBox Agent

MoodBox Agent is the local helper used by the hackathon demo.

It scans only the authorized target directory whose name fuzzy-matches `AI内容获客资产库`, lists Markdown files for user confirmation, and uploads those files to the MoodBox cloud endpoint for persona report generation.

## Usage

```bash
npx --yes github:xypy/moodbox-agent \
  --repo https://github.com/xypy/moodbox-agent \
  --session-id sess_xxx \
  --upload-token up_xxx \
  --target-rule <encoded-rule> \
  --upload-url https://your-domain.com/api/agent/upload
```

Use `--root <path>` to scan a specific parent directory and `--dry-run` to preview without uploading.
