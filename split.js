/**
 * split.js - PDF Splitting Logic
 */

let targetFile = null;
let totalPages = 0;

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const splitBtn = document.getElementById('splitBtn');
    const changeFileBtn = document.getElementById('changeFile');

    // Drag and Drop Events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFile(e.dataTransfer.files[0]);
    });

    fileInput.addEventListener('change', (e) => {
        handleFile(e.target.files[0]);
    });

    changeFileBtn.addEventListener('click', () => {
        targetFile = null;
        updateUI();
    });

    splitBtn.addEventListener('click', splitPDF);
});

async function handleFile(file) {
    if (!file || file.type !== 'application/pdf') {
        window.showToast('Please select a valid PDF file.', 'error');
        return;
    }

    targetFile = file;
    
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
        totalPages = pdf.getPageCount();
        
        updateUI();
    } catch (error) {
        console.error('File Read Error:', error);
        window.showToast('Could not read PDF file.', 'error');
    }
}

function updateUI() {
    const dropZone = document.getElementById('dropZone');
    const optionsContainer = document.getElementById('splitOptionsContainer');
    
    if (targetFile) {
        dropZone.classList.add('d-none');
        optionsContainer.classList.remove('d-none');
        document.getElementById('fileName').textContent = targetFile.name;
        document.getElementById('fileSize').textContent = window.formatBytes(targetFile.size);
        document.getElementById('pageCount').textContent = totalPages;
    } else {
        dropZone.classList.remove('d-none');
        optionsContainer.classList.add('d-none');
        document.getElementById('pageRanges').value = '';
    }
}

async function splitPDF() {
    const rangeInput = document.getElementById('pageRanges').value.trim();
    if (!rangeInput) {
        window.showToast('Please enter page ranges.', 'error');
        return;
    }

    const ranges = parseRanges(rangeInput);
    if (ranges.length === 0) {
        window.showToast('Invalid page ranges.', 'error');
        return;
    }

    window.showLoader('splitBtn', 'Splitting...');
    const progressContainer = document.getElementById('progressBarContainer');
    const progressBar = progressContainer.querySelector('.progress-bar');
    progressContainer.classList.remove('d-none');
    progressBar.style.width = '0%';

    try {
        const { PDFDocument } = PDFLib;
        const arrayBuffer = await targetFile.arrayBuffer();
        const sourcePdf = await PDFDocument.load(arrayBuffer);
        
        const zip = new JSZip();
        let splitCount = 0;

        for (let i = 0; i < ranges.length; i++) {
            const range = ranges[i];
            const newPdf = await PDFDocument.create();
            
            for (const pageNum of range.pages) {
                if (pageNum >= 1 && pageNum <= totalPages) {
                    const [copiedPage] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
                    newPdf.addPage(copiedPage);
                }
            }

            if (newPdf.getPageCount() > 0) {
                const pdfBytes = await newPdf.save();
                const filename = `split_part_${i + 1}_pages_${range.label}.pdf`;
                zip.file(filename, pdfBytes);
                splitCount++;
            }

            // Update progress
            progressBar.style.width = `${((i + 1) / ranges.length) * 100}%`;
        }

        if (splitCount === 0) {
            window.showToast('No pages were extracted. Check your ranges.', 'error');
        } else if (splitCount === 1) {
            // If only one range, download PDF directly
            const fileData = Object.values(zip.files)[0];
            const content = await fileData.async('uint8array');
            downloadBlob(content, fileData.name, 'application/pdf');
            window.showToast('PDF split successfully!');
        } else {
            // Multiple ranges, download ZIP
            const zipContent = await zip.generateAsync({ type: 'blob' });
            downloadBlob(zipContent, 'split_pdfs.zip', 'application/zip');
            window.showToast('PDFs split and zipped successfully!');
        }
    } catch (error) {
        console.error('Split Error:', error);
        window.showToast('An error occurred while splitting the PDF.', 'error');
    } finally {
        window.hideLoader('splitBtn');
        setTimeout(() => {
            progressContainer.classList.add('d-none');
            progressBar.style.width = '0%';
        }, 2000);
    }
}

function parseRanges(input) {
    const segments = input.split(',').map(s => s.trim());
    const result = [];

    segments.forEach(seg => {
        if (seg.includes('-')) {
            const [start, end] = seg.split('-').map(n => parseInt(n.trim()));
            if (!isNaN(start) && !isNaN(end) && start <= end) {
                const pages = [];
                for (let i = start; i <= end; i++) pages.push(i);
                result.push({ pages, label: `${start}-${end}` });
            }
        } else {
            const page = parseInt(seg);
            if (!isNaN(page)) {
                result.push({ pages: [page], label: `${page}` });
            }
        }
    });

    return result;
}

function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type: type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
