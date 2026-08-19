const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Directories
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'files.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const PYQ_DIR = path.join(UPLOADS_DIR, 'pyqs');
const NOTES_DIR = path.join(UPLOADS_DIR, 'notes');

// Ensure essential folders exist
[DATA_DIR, UPLOADS_DIR, PYQ_DIR, NOTES_DIR, path.join(__dirname, 'public')].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper for formatting file size
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Database helper functions
function readDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf-8');
      return [];
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading database file:', err);
    return [];
  }
}

function writeDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing to database file:', err);
    return false;
  }
}

// Seed initial demo data if database is empty
function seedInitialData() {
  const existing = readDatabase();
  if (existing.length === 0) {
    // Generate dummy sample files for demonstration
    const sampleFiles = [
      {
        id: 'seed-pyq-1',
        title: 'Data Structures & Algorithms End-Semester 2023 Paper',
        category: 'pyq',
        subject: 'Data Structures & Algorithms',
        semester: 'Semester 3',
        branch: 'Computer Science (CSE)',
        year: '2023',
        examType: 'End-Semester',
        unit: 'All Units',
        author: 'University Exam Dept',
        tags: ['Trees', 'Graphs', 'Dynamic Programming', 'Solved'],
        description: 'Complete official question paper with section-wise marks distribution for DSA 2023 Regular Examination.',
        originalName: 'DSA_EndSem_2023_Solved.pdf',
        filename: 'seed_dsa_2023.pdf',
        storedPath: 'uploads/pyqs/seed_dsa_2023.pdf',
        mimeType: 'application/pdf',
        size: 1425600,
        formattedSize: '1.36 MB',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
        downloads: 142,
        views: 389
      },
      {
        id: 'seed-notes-1',
        title: 'Operating Systems - Unit 3 Memory Management & Virtual Memory',
        category: 'notes',
        subject: 'Operating Systems',
        semester: 'Semester 4',
        branch: 'Computer Science (CSE)',
        year: '2024',
        examType: 'N/A',
        unit: 'Unit 3: Memory Management',
        author: 'Prof. R. Sengupta',
        tags: ['Paging', 'Segmentation', 'Page Replacement', 'Virtual Memory'],
        description: 'Comprehensive handwritten & typed lecture notes covering FIFO, LRU, Optimal algorithms, TLB translation and inverted page tables.',
        originalName: 'OS_Unit3_MemoryManagement_LectureNotes.pdf',
        filename: 'seed_os_notes.pdf',
        storedPath: 'uploads/notes/seed_os_notes.pdf',
        mimeType: 'application/pdf',
        size: 2840500,
        formattedSize: '2.71 MB',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        downloads: 98,
        views: 260
      },
      {
        id: 'seed-pyq-2',
        title: 'Database Management Systems Mid-Sem Question Bank (2020-2023)',
        category: 'pyq',
        subject: 'Database Management Systems',
        semester: 'Semester 4',
        branch: 'Information Technology (IT)',
        year: '2022',
        examType: 'Mid-Semester',
        unit: 'Unit 1 & Unit 2',
        author: 'IT Dept Club',
        tags: ['SQL', 'ER Model', 'Normalization', 'Relational Algebra'],
        description: 'Compilation of 3 years of Mid-Term question papers with step-by-step 3NF & BCNF decomposition solutions.',
        originalName: 'DBMS_MidSem_QuestionBank.pdf',
        filename: 'seed_dbms_pyq.pdf',
        storedPath: 'uploads/pyqs/seed_dbms_pyq.pdf',
        mimeType: 'application/pdf',
        size: 985000,
        formattedSize: '961.91 KB',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
        downloads: 215,
        views: 520
      },
      {
        id: 'seed-notes-2',
        title: 'Computer Networks - Complete Top-Down Protocol Stack Notes',
        category: 'notes',
        subject: 'Computer Networks',
        semester: 'Semester 5',
        branch: 'Computer Science (CSE)',
        year: '2024',
        examType: 'N/A',
        unit: 'Complete Syllabus (Units 1-5)',
        author: 'Ananya Sharma (Batch Topper)',
        tags: ['TCP/IP', 'OSI Model', 'Routing Protocols', 'HTTP/DNS', 'Socket'],
        description: 'High scoring concise revision notes with crisp network flow diagrams, subnetting tricks, and TCP handshake cheat sheets.',
        originalName: 'ComputerNetworks_CompleteNotes_TopperCopy.pdf',
        filename: 'seed_cn_notes.pdf',
        storedPath: 'uploads/notes/seed_cn_notes.pdf',
        mimeType: 'application/pdf',
        size: 4120000,
        formattedSize: '3.93 MB',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
        downloads: 340,
        views: 890
      },
      {
        id: 'seed-pyq-3',
        title: 'Digital Electronics & Logic Design End-Sem 2024 Paper',
        category: 'pyq',
        subject: 'Digital Electronics',
        semester: 'Semester 3',
        branch: 'Electronics & Comm (ECE)',
        year: '2024',
        examType: 'End-Semester',
        unit: 'All Units',
        author: 'ECE Faculty Board',
        tags: ['K-Maps', 'Flip-Flops', 'Counters', 'Mux/Demux'],
        description: 'Official 2024 question paper containing full logic gate implementations, sequential circuit design, and state diagram problems.',
        originalName: 'DigitalElectronics_2024_Paper.pdf',
        filename: 'seed_de_pyq.pdf',
        storedPath: 'uploads/pyqs/seed_de_pyq.pdf',
        mimeType: 'application/pdf',
        size: 1150000,
        formattedSize: '1.10 MB',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        downloads: 67,
        views: 180
      }
    ];

    // Create demo sample files on disk so downloads and previews work seamlessly
    const sampleContent = (title, subject, category) => `
%PDF-1.4
% Sample PDF Generated for ${title}
Subject: ${subject}
Category: ${category.toUpperCase()}
Generated on: ${new Date().toLocaleDateString()}
--- Academic Resource Vault ---
This document represents an academic resource managed by the Academic File Handler.
It contains comprehensive study notes / question paper items for pair study and exam preparation.
`;

    sampleFiles.forEach(file => {
      const fullPath = path.join(__dirname, file.storedPath);
      if (!fs.existsSync(fullPath)) {
        fs.writeFileSync(fullPath, sampleContent(file.title, file.subject, file.category), 'utf-8');
      }
    });

    writeDatabase(sampleFiles);
    console.log('Seeded initial academic files database with sample PYQs and Notes.');
  }
}

seedInitialData();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Route into 'uploads/pyqs' or 'uploads/notes' based on request body category
    const category = (req.body.category || 'notes').toLowerCase().trim();
    const targetDir = category === 'pyq' ? PYQ_DIR : NOTES_DIR;
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    // Clean original filename and prefix with timestamp
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 50);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E6);
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  }
});

// File filter for safety and accepted formats
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.png', '.jpg', '.jpeg', '.webp', '.zip'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type (${ext}). Allowed: PDF, Word, PowerPoint, Images, Text, ZIP`));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB max
  }
});

// ==========================================
// REST API ROUTES
// ==========================================

// 1. GET /api/files - List files with search, filtering, and sorting
app.get('/api/files', (req, res) => {
  try {
    const files = readDatabase();
    let result = [...files];

    const { category, search, subject, semester, branch, year, sort } = req.query;

    // Filter by category (pyq vs notes)
    if (category && category !== 'all') {
      result = result.filter(f => f.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by subject
    if (subject && subject !== 'all') {
      result = result.filter(f => f.subject.toLowerCase() === subject.toLowerCase());
    }

    // Filter by semester
    if (semester && semester !== 'all') {
      result = result.filter(f => f.semester.toLowerCase() === semester.toLowerCase());
    }

    // Filter by branch
    if (branch && branch !== 'all') {
      result = result.filter(f => f.branch.toLowerCase() === branch.toLowerCase());
    }

    // Filter by year
    if (year && year !== 'all') {
      result = result.filter(f => f.year === year);
    }

    // Search query
    if (search && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      result = result.filter(f => {
        const titleMatch = f.title && f.title.toLowerCase().includes(q);
        const subjectMatch = f.subject && f.subject.toLowerCase().includes(q);
        const descMatch = f.description && f.description.toLowerCase().includes(q);
        const authorMatch = f.author && f.author.toLowerCase().includes(q);
        const unitMatch = f.unit && f.unit.toLowerCase().includes(q);
        const branchMatch = f.branch && f.branch.toLowerCase().includes(q);
        const yearMatch = f.year && f.year.toLowerCase().includes(q);
        const tagMatch = Array.isArray(f.tags) && f.tags.some(t => t.toLowerCase().includes(q));
        return titleMatch || subjectMatch || descMatch || authorMatch || unitMatch || branchMatch || yearMatch || tagMatch;
      });
    }

    // Sorting
    if (sort) {
      switch (sort) {
        case 'newest':
          result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          break;
        case 'oldest':
          result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
          break;
        case 'name-asc':
          result.sort((a, b) => a.title.localeCompare(b.title));
          break;
        case 'name-desc':
          result.sort((a, b) => b.title.localeCompare(a.title));
          break;
        case 'size-desc':
          result.sort((a, b) => (b.size || 0) - (a.size || 0));
          break;
        case 'size-asc':
          result.sort((a, b) => (a.size || 0) - (b.size || 0));
          break;
        case 'downloads':
          result.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
          break;
        case 'views':
          result.sort((a, b) => (b.views || 0) - (a.views || 0));
          break;
        default:
          result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    } else {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return res.json({
      success: true,
      count: result.length,
      total: files.length,
      files: result
    });
  } catch (err) {
    console.error('Error fetching files:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching files', error: err.message });
  }
});

// 2. GET /api/files/stats - Summary statistics
app.get('/api/files/stats', (req, res) => {
  try {
    const files = readDatabase();
    const totalFiles = files.length;
    const pyqsCount = files.filter(f => f.category === 'pyq').length;
    const notesCount = files.filter(f => f.category === 'notes').length;
    const totalBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
    const totalDownloads = files.reduce((acc, f) => acc + (f.downloads || 0), 0);
    const totalViews = files.reduce((acc, f) => acc + (f.views || 0), 0);

    // Subject breakdown
    const subjectMap = {};
    files.forEach(f => {
      if (f.subject) {
        subjectMap[f.subject] = (subjectMap[f.subject] || 0) + 1;
      }
    });

    // Branch breakdown
    const branchMap = {};
    files.forEach(f => {
      if (f.branch) {
        branchMap[f.branch] = (branchMap[f.branch] || 0) + 1;
      }
    });

    // Semesters breakdown
    const semesterMap = {};
    files.forEach(f => {
      if (f.semester) {
        semesterMap[f.semester] = (semesterMap[f.semester] || 0) + 1;
      }
    });

    const recentUploads = [...files]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    return res.json({
      success: true,
      stats: {
        totalFiles,
        pyqsCount,
        notesCount,
        totalBytes,
        formattedTotalSize: formatBytes(totalBytes),
        totalDownloads,
        totalViews,
        subjectsCount: Object.keys(subjectMap).length,
        subjects: subjectMap,
        branches: branchMap,
        semesters: semesterMap,
        recentUploads
      }
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching stats', error: err.message });
  }
});

// 3. GET /api/files/:id - Get single file metadata
app.get('/api/files/:id', (req, res) => {
  try {
    const files = readDatabase();
    const file = files.find(f => f.id === req.params.id);
    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    return res.json({ success: true, file });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving file info', error: err.message });
  }
});

// 4. POST /api/files/upload - Handle file upload with metadata
app.post('/api/files/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded. Please select a valid document or image.' });
    }

    try {
      const category = (req.body.category || 'notes').toLowerCase().trim();
      const relativePath = path.join('uploads', category === 'pyq' ? 'pyqs' : 'notes', req.file.filename).replace(/\\/g, '/');
      
      // Parse tags
      let tags = [];
      if (req.body.tags) {
        if (Array.isArray(req.body.tags)) {
          tags = req.body.tags;
        } else if (typeof req.body.tags === 'string') {
          tags = req.body.tags
            .split(',')
            .map(t => t.trim())
            .filter(t => t.length > 0);
        }
      }

      const newRecord = {
        id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        title: req.body.title || req.file.originalname,
        category: category === 'pyq' ? 'pyq' : 'notes',
        subject: req.body.subject || 'General Academic',
        semester: req.body.semester || 'Semester 1',
        branch: req.body.branch || 'Computer Science (CSE)',
        year: req.body.year || new Date().getFullYear().toString(),
        examType: category === 'pyq' ? (req.body.examType || 'End-Semester') : 'N/A',
        unit: category === 'notes' ? (req.body.unit || 'General Notes') : (req.body.unit || 'All Units'),
        author: req.body.author || 'Anonymous Contributor',
        tags: tags.length > 0 ? tags : [category.toUpperCase(), req.body.subject || 'Study Material'],
        description: req.body.description || 'Uploaded academic resource for peer reference.',
        originalName: req.file.originalname,
        filename: req.file.filename,
        storedPath: relativePath,
        mimeType: req.file.mimetype || 'application/octet-stream',
        size: req.file.size,
        formattedSize: formatBytes(req.file.size),
        createdAt: new Date().toISOString(),
        downloads: 0,
        views: 0
      };

      const files = readDatabase();
      files.unshift(newRecord);
      writeDatabase(files);

      return res.status(201).json({
        success: true,
        message: `${category === 'pyq' ? 'Previous Year Question (PYQ)' : 'Lecture Note'} uploaded successfully!`,
        file: newRecord
      });
    } catch (dbErr) {
      console.error('Error recording uploaded file metadata:', dbErr);
      return res.status(500).json({ success: false, message: 'Failed to record file metadata', error: dbErr.message });
    }
  });
});

// 5. GET /api/files/:id/view - Stream file for inline browser viewing
app.get('/api/files/:id/view', (req, res) => {
  try {
    const files = readDatabase();
    const fileIndex = files.findIndex(f => f.id === req.params.id);

    if (fileIndex === -1) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    const fileRecord = files[fileIndex];
    const absolutePath = path.join(__dirname, fileRecord.storedPath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on server' });
    }

    // Increment view count
    files[fileIndex].views = (files[fileIndex].views || 0) + 1;
    writeDatabase(files);

    res.setHeader('Content-Type', fileRecord.mimeType || 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(fileRecord.originalName)}"`);
    
    const readStream = fs.createReadStream(absolutePath);
    readStream.pipe(res);
  } catch (err) {
    console.error('Error streaming file preview:', err);
    return res.status(500).json({ success: false, message: 'Failed to preview file', error: err.message });
  }
});

// 6. GET /api/files/:id/download - Trigger download with proper filename and count
app.get('/api/files/:id/download', (req, res) => {
  try {
    const files = readDatabase();
    const fileIndex = files.findIndex(f => f.id === req.params.id);

    if (fileIndex === -1) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    const fileRecord = files[fileIndex];
    const absolutePath = path.join(__dirname, fileRecord.storedPath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on server' });
    }

    // Increment download count
    files[fileIndex].downloads = (files[fileIndex].downloads || 0) + 1;
    writeDatabase(files);

    res.download(absolutePath, fileRecord.originalName, (err) => {
      if (err && !res.headersSent) {
        console.error('Error during file download stream:', err);
        res.status(500).json({ success: false, message: 'Error initiating download' });
      }
    });
  } catch (err) {
    console.error('Error processing download:', err);
    return res.status(500).json({ success: false, message: 'Download failed', error: err.message });
  }
});

// 7. DELETE /api/files/:id - Remove file from disk and database
app.delete('/api/files/:id', (req, res) => {
  try {
    const files = readDatabase();
    const fileIndex = files.findIndex(f => f.id === req.params.id);

    if (fileIndex === -1) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    const [deletedRecord] = files.splice(fileIndex, 1);
    const absolutePath = path.join(__dirname, deletedRecord.storedPath);

    // Remove file from disk if it exists
    if (fs.existsSync(absolutePath)) {
      try {
        fs.unlinkSync(absolutePath);
      } catch (unlinkErr) {
        console.warn('Could not delete physical file from disk:', unlinkErr);
      }
    }

    writeDatabase(files);

    return res.json({
      success: true,
      message: `File "${deletedRecord.title}" successfully deleted.`,
      deletedId: deletedRecord.id
    });
  } catch (err) {
    console.error('Error deleting file:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete file', error: err.message });
  }
});

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Academic File Handler running on http://localhost:${PORT}`);
  console.log(`📁 PYQs Folder: ${PYQ_DIR}`);
  console.log(`📁 Notes Folder: ${NOTES_DIR}`);
  console.log(`📊 Storage DB: ${DB_FILE}`);
  console.log(`=======================================================`);
});
