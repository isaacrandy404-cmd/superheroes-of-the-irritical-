# Email Collector Pro

A premium Chrome extension for collecting email addresses from webpages with beautiful graph visualization.

![Email Collector Pro](https://private-us-east-1.manuscdn.com/sessionFile/PaKN20IPeLHSWRrWtxZSok/sandbox/QDANpIgPYDPHc7H6Rwd1fK-images_1767831656753_na1fn_L2hvbWUvdWJ1bnR1L2VtYWlsLWNvbGxlY3Rvci1leHRlbnNpb24vaWNvbnMvaWNvbjEyOA.png?Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUvUGFLTjIwSVBlTEhTV1JyV3R4WlNvay9zYW5kYm94L1FEQU5wSWdQWURQSGM3SDZSd2QxZkstaW1hZ2VzXzE3Njc4MzE2NTY3NTNfbmExZm5fTDJodmJXVXZkV0oxYm5SMUwyVnRZV2xzTFdOdmJHeGxZM1J2Y2kxbGVIUmxibk5wYjI0dmFXTnZibk12YVdOdmJqRXlPQS5wbmciLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg3NjE2MDB9fX1dfQ__&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=qOw2A84Ec9CLe10xCpz-~gdSBI6OTHDjtlCmuTEP2Vpqg6JWBXbCEaxniKP8euoQJXcQ7~WxE-szlOirvCRZOX5hetN~q58PXMSWYS-uVhqU8IMuJFcfTnt~i127dc-K~fT6JlSqd9dz6ihVbiUahz2U8xdWMgWFBCuGy4QTB6CzHqnridbNA5w~4GOLRGQ~vtva-rggZcustTYjacG0qSNZtnpXnZAtRezFzRQlxcNDH1k8~DQo4kGL2HSLPxLhqu246IwFVT5nDALJDWsOIlsnidonSEXnm5IdB5KjMJRARFECloPbP-G3nsJ2MWXeaXq10ynrpY8yEiBmWhY1TA__)

## Features

- **Smart Email Extraction**: Automatically detects and extracts email addresses from any webpage
- **Domain Distribution Chart**: Beautiful doughnut chart visualization showing email distribution by domain
- **Collection History**: Keeps track of all your email collection sessions
- **One-Click Export**: Export collected emails to CSV format
- **Premium UI Design**: Dark theme with gradient accents and smooth animations
- **Privacy-Focused**: All data stored locally in your browser

## Installation

### Method 1: Load Unpacked (Developer Mode)

1. Download or clone this extension folder
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the `email-collector-extension` folder
6. The extension icon will appear in your toolbar

### Method 2: From ZIP File

1. Extract the `email-collector-extension.zip` file
2. Follow steps 2-6 from Method 1

## Usage

### Scanning for Emails

1. Navigate to any webpage containing email addresses
2. Click the Email Collector Pro icon in your toolbar
3. Click the **"Scan Page"** button
4. View extracted emails in the list and chart

### Viewing Results

- **Chart Tab**: See domain distribution as a beautiful doughnut chart
- **Email List Tab**: Browse all collected emails with copy functionality
- **History Tab**: View past collection sessions

### Exporting Data

1. Click the **"Export"** button
2. A CSV file will be downloaded containing all unique emails

### Managing Data

- Click the **trash icon** in the footer to clear all history
- Each email has a copy button for quick clipboard access

## Interface Overview

```
┌─────────────────────────────────────┐
│  📧 Email Collector Pro             │
│  Extract & visualize email data     │
├─────────────────────────────────────┤
│  ┌─────┐  ┌─────┐  ┌─────┐         │
│  │  12 │  │  5  │  │  47 │         │
│  │Emails│  │Domains│ │History│       │
│  └─────┘  └─────┘  └─────┘         │
├─────────────────────────────────────┤
│  [🔍 Scan Page]  [📥 Export]        │
├─────────────────────────────────────┤
│  [Chart] [Email List] [History]     │
├─────────────────────────────────────┤
│                                     │
│     ┌─────────────────────┐         │
│     │   Domain Chart      │         │
│     │   (Doughnut)        │         │
│     └─────────────────────┘         │
│                                     │
└─────────────────────────────────────┘
```

## Technical Details

### Permissions Required

| Permission | Purpose |
|------------|---------|
| `activeTab` | Access current tab content for email extraction |
| `storage` | Store collection history locally |
| `scripting` | Inject content script for email detection |

### File Structure

```
email-collector-extension/
├── manifest.json      # Extension configuration
├── popup.html         # Main popup interface
├── css/
│   └── popup.css      # Premium styling
├── js/
│   ├── popup.js       # UI logic and chart rendering
│   ├── content.js     # Email extraction logic
│   └── background.js  # Storage and messaging
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

### Email Detection

The extension uses a comprehensive regex pattern to detect emails:
- Standard email formats (user@domain.com)
- Mailto links
- Filters out common false positives (example.com, test.com, etc.)
- Removes duplicates automatically

## Customization

### Color Scheme

The extension uses CSS custom properties for easy theming. Edit `css/popup.css`:

```css
:root {
  --primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --bg-primary: #0f0f1a;
  --text-primary: #ffffff;
  /* ... more variables */
}
```

## Privacy

- **No data collection**: All emails are stored locally in Chrome storage
- **No external servers**: The extension works entirely offline
- **No tracking**: No analytics or user tracking

## Troubleshooting

### Extension Not Working?

1. Ensure Developer mode is enabled
2. Try reloading the extension
3. Refresh the webpage and try again
4. Check if the page allows content scripts

### No Emails Found?

- Some pages may load emails dynamically via JavaScript
- Try waiting for the page to fully load
- Check if emails are in images (not extractable)

## Version History

### v1.0.0
- Initial release
- Email extraction from webpages
- Domain distribution chart
- Collection history
- CSV export functionality
- Premium dark theme UI

## License

MIT License - Feel free to modify and distribute.

---

**Email Collector Pro** - Extract emails with style! 📧✨
