# PDF Compressor & Converter

A simple web app to upload PDFs and run compress or convert actions. Built with React and Vite.

## Features

- **Homepage** with a clean, minimal UI
- **File upload** with drag & drop support
- **Compress PDF** button
- **Convert PDF** button
- **Success / error messages** after upload and after each action

## Project structure

```
pdf-compressor-app/
├── index.html          # Entry HTML
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── README.md           # This file
└── src/
    ├── main.jsx        # React entry point
    ├── index.css       # Global styles
    ├── App.jsx         # Main app component (upload, buttons, messages)
    └── App.css         # App-specific styles
```

## How to run

1. **Install dependencies**

   From the project folder:

   ```bash
   cd pdf-compressor-app
   npm install
   ```

2. **Start the dev server**

   ```bash
   npm run dev
   ```

   Vite will start a local server (usually at `http://localhost:5173`). Open that URL in your browser.

3. **Build for production** (optional)

   ```bash
   npm run build
   ```

   Output goes to the `dist/` folder.

4. **Preview production build** (optional)

   ```bash
   npm run preview
   ```

## Usage

1. Drag and drop a PDF onto the upload area, or click it to select a file.
2. After a valid PDF is uploaded, a success message is shown.
3. Click **Compress PDF** or **Convert PDF** to run the corresponding action (success/error feedback is shown).
4. Use **Remove** to clear the file and try another.

Non-PDF files show an error message when selected.
