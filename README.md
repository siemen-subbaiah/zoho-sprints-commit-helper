# Zoho Sprints Commit Helper

A Chrome extension to quickly fetch and format your done tasks from Zoho Sprints for commit messages.

## ⚠️ Disclaimer

**This extension uses unofficial Zoho Sprints APIs obtained through reverse engineering.**

- ✅ For personal/team use only
- ✅ All data stays in your browser - nothing is sent externally
- ✅ Uses your existing Zoho authentication
- ⚠️ Not affiliated with or endorsed by Zoho Corporation
- ⚠️ Use at your own risk - Zoho may change their APIs at any time
- ⚠️ Check Zoho's Terms of Service before using in production environments

**Privacy:** This extension only accesses your own tasks and does not collect, store, or transmit any data outside your browser.

---

## Setup

### 1. Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select this folder

### 2. Configure Your Settings

**First time setup:**

1. Click the extension icon
2. Click "Show" under Settings
3. Fill in your IDs (see below for how to find them)
4. Click "Save Settings"

**How to find these values:**

1. Open Zoho Sprints and navigate to your project sprint
2. Open DevTools (F12)
3. Go to the Network tab
4. Click on any task or refresh the page
5. Look for API calls to `zsapi/team/...`
6. The URL will contain your **Team ID**, **Project ID**, **Owner ID** (your user ID), and **Done Lane ID**

Example URL:

```
https://sprints.zoho.in/zsapi/team/60118433529/projects/13969123456722011/sprints/...
                                   ^^^^^^^^^^^          ^^^^^^^^^^^^^^^^^^^^
                                   Team ID              Project ID
```

### 3. Add an Icon (Optional)

Create or download a `logo.png` (48x48 or larger) and place it in this folder.

## Usage

### Quick Start:

1. Navigate to any page on `sprints.zoho.in`
2. Click the extension icon
3. Enter your Sprint ID (find it from the Network tab)
4. Click "Fetch Done Tasks"
5. Select the tasks you want to include
6. Click "Copy Selected Tasks"
7. Paste into your commit message!

### Output Format:

```
1. Task Name Here - IQ-1234
2. Another Task Name - IQ-1235
3. Yet Another Task - IQ-1236
```

## Features

✅ **Configurable Settings** - Set your IDs once through the UI, no code editing needed  
✅ **Authenticated requests** - Uses your existing Zoho session (no API keys needed)  
✅ **Multi-select** - Choose which tasks to include in your commit  
✅ **Auto-numbering** - Tasks are automatically numbered in sequence  
✅ **Persistent config** - All settings are remembered between sessions  
✅ **Select All** - Quick toggle to select/deselect all tasks  
✅ **Team-friendly** - Easy to share with colleagues, everyone uses their own IDs
