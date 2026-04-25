# PDF Master - Merge & Split PDFs Online

A professional, production-ready web application for merging and splitting PDF files, built with a focus on privacy and performance. All PDF processing happens directly in your browser using `pdf-lib`. Your files are never uploaded to any server.

## 🚀 Features

### 📄 PDF Merger
- **Multiple File Support**: Upload multiple PDF documents at once.
- **Drag & Drop**: Intuitive interface for selecting files.
- **Real-time Reordering**: Drag items to set the exact sequence of your merged document.
- **Local Processing**: Fast merging without server latency.

### ✂️ PDF Splitter
- **Precise Extraction**: Split PDFs by page ranges (e.g., 1-5) or individual pages (e.g., 2, 4, 6).
- **Page Preview**: Automatically detects and displays total page count.
- **Smart Download**: 
  - Single range? Download the PDF directly.
  - Multiple ranges? Automatically bundles everything into a convenient `.zip` file.

### 🎨 UI/UX
- **Modern Aesthetic**: Glassmorphism design with a premium feel.
- **Dark Mode**: Smooth toggle for comfortable night-time use.
- **Responsive**: Fully optimized for mobile, tablet, and desktop screens.
- **Toast Notifications**: Instant feedback on success or errors.

## 🛠️ Tech Stack
- **Structure**: HTML5
- **Styling**: CSS3, Bootstrap 5, Bootstrap Icons
- **Logic**: Vanilla JavaScript (ES6+)
- **Libraries**:
  - [PDF-Lib](https://pdf-lib.js.org/) for PDF manipulation.
  - [SortableJS](https://sortablejs.github.io/Sortable/) for drag-and-drop reordering.
  - [JSZip](https://stuk.github.io/jszip/) for batch downloading split files.

## 💻 How to Run Locally

1. **Clone/Download** this repository.
2. Open `index.html` in any modern web browser.
   - *No build step or local server required!*
3. To host on **GitHub Pages**, simply push all files to your main branch and enable Pages in repository settings.

## 🔒 Privacy First
Your privacy is our priority. Since this application uses client-side libraries, your PDF data remains strictly on your computer. No data is transmitted to any external API or server.

---
Built with ❤️ for AZ Career Link.
