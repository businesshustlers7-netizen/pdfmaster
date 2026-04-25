/**
 * merge.js - PDF Merging Logic
 */

let selectedFiles = [];

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const mergeBtn = document.getElementById('mergeBtn');
    const clearAllBtn = document.getElementById('clearAll');
    const fileList = document.getElementById('fileList');

    // Initialize Sortable
    new Sortable(fileList, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        handle: '.drag-handle',
        onEnd: () => {
            // Update selectedFiles array based on UI order
            const newOrder = Array.from(fileList.children).map(el => el.dataset.id);
            selectedFiles = newOrder.map(id => selectedFiles.find(f => f.id === id));
        }
    });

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
        handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    clearAllBtn.addEventListener('click', () => {
        selectedFiles = [];
        updateUI();
    });

    mergeBtn.addEventListener('click', mergePDFs);
});

function handleFiles(files) {
    const pdfFiles = Array.from(files).filter(file => file.type === 'application/pdf');
    
    if (pdfFiles.length < files.length) {
        window.showToast('Only PDF files are allowed!', 'error');
    }

    pdfFiles.forEach(file => {
        const fileId = Math.random().toString(36).substr(2, 9);
        selectedFiles.push({
            id: fileId,
            file: file,
            name: file.name,
            size: file.size
        });
    });

    updateUI();
}

function updateUI() {
    const fileList = document.getElementById('fileList');
    const fileListContainer = document.getElementById('fileListContainer');
    const fileCount = document.getElementById('fileCount');
    
    fileList.innerHTML = '';
    
    if (selectedFiles.length > 0) {
        fileListContainer.classList.remove('d-none');
        fileCount.textContent = selectedFiles.length;
        
        selectedFiles.forEach(f => {
            const item = document.createElement('div');
            item.className = 'file-item';
            item.dataset.id = f.id;
            item.innerHTML = `
                <div class="drag-handle me-3 cursor-move">
                    <i class="bi bi-grip-vertical opacity-50 fs-5"></i>
                </div>
                <div class="flex-grow-1 overflow-hidden">
                    <div class="text-truncate fw-semibold">${f.name}</div>
                    <div class="small opacity-50">${window.formatBytes(f.size)}</div>
                </div>
                <button class="btn btn-sm text-danger border-0" onclick="removeFile('${f.id}')">
                    <i class="bi bi-trash3"></i>
                </button>
            `;
            fileList.appendChild(item);
        });
    } else {
        fileListContainer.classList.add('d-none');
    }
}

window.removeFile = (id) => {
    selectedFiles = selectedFiles.filter(f => f.id !== id);
    updateUI();
};

async function mergePDFs() {
    if (selectedFiles.length < 2) {
        window.showToast('Please select at least 2 PDFs to merge.', 'error');
        return;
    }

    window.showLoader('mergeBtn', 'Merging...');
    const progressContainer = document.getElementById('progressBarContainer');
    const progressBar = progressContainer.querySelector('.progress-bar');
    progressContainer.classList.remove('d-none');
    progressBar.style.width = '0%';

    try {
        const { PDFDocument } = PDFLib;
        const mergedPdf = await PDFDocument.create();

        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i].file;
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
            
            // Update progress
            const progress = ((i + 1) / selectedFiles.length) * 100;
            progressBar.style.width = `${progress}%`;
        }

        const pdfBytes = await mergedPdf.save();
        downloadPDF(pdfBytes, 'merged_document.pdf');
        
        window.showToast('PDFs merged successfully!');
    } catch (error) {
        console.error('Merge Error:', error);
        window.showToast('An error occurred while merging PDFs.', 'error');
    } finally {
        window.hideLoader('mergeBtn');
        setTimeout(() => {
            progressContainer.classList.add('d-none');
            progressBar.style.width = '0%';
        }, 2000);
    }
}

function downloadPDF(bytes, filename) {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
