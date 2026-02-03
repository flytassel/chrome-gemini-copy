# Gemini Copy with Formulas

[中文版](./README.md)

A simple Chrome extension to perfectly copy conversation content from Google Gemini, specifically preserving LaTeX math formulas.

## Features

- **Formula Preservation**: Automatically identifies and converts Gemini's math formulas into `$$ ... $$` format, ready for pasting into Feishu (Lark), Obsidian, Notion, or other Markdown-supported editors.
- **Clean Output**: Filters out UI elements like buttons, icons, and footnotes.
- **Text Optimization**:
    - Cleans up redundant newlines.
    - Removes all `**` bold markers (customized per user request).
    - Preserves basic Markdown structure (headings, lists, code blocks, etc.).
- **Real-time Injection**: Automatically adds a "Formula" copy button next to the native copy button whenever Gemini generates a new response.

## Installation

1. Download or clone this project to your local machine.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **"Developer mode"** in the top right corner.
4. Click **"Load unpacked"** and select the folder containing this project.

## Usage

1. Visit [Gemini](https://gemini.google.com/) and start a conversation.
2. Below each response, you will find a **"Formula"** button with an icon next to the native copy button.
3. Click the button, and the formatted content will be copied to your clipboard.

## Technical Details

The extension uses `MutationObserver` to monitor page changes and a content script (`content.js`) to perform deep DOM parsing and cleaning, ensuring the exported content is clean and Markdown-compliant.
