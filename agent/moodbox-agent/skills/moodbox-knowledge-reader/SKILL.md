---
name: moodbox-knowledge-reader
description: "Read the authorized MoodBox hackathon knowledge-base folder, preview Markdown files, request consent, and upload content for a psychological persona report."
---

# MoodBox Knowledge Reader

Use this skill when a user gives you a MoodBox Agent command.

## Rules

1. Only scan folders whose name fuzzy-matches `AI内容获客资产库`.
2. Only read Markdown files with `.md` or `.mdx` extensions.
3. Never read images, videos, archives, system files, `.git`, `.next`, or `node_modules`.
4. Always show the file list before uploading.
5. Ask for explicit consent before uploading unless the command contains `--yes`.
6. Upload only to the `--upload-url` included in the command.

## Flow

1. Run the provided command.
2. Review the listed files with the user.
3. Continue only after confirmation.
4. Tell the user to return to the MoodBox identity page after upload.
