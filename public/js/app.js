/**
 * EduVault Application Main Controller
 * Professional PYQs & Lecture Notes File Manager
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // Application State
  // ==========================================
  const state = {
    category: 'all', // 'all' | 'pyq' | 'notes'
    search: '',
    subject: 'all',
    semester: 'all',
    branch: 'all',
    sort: 'newest',
    viewMode: 'grid', // 'grid' | 'table'
    files: [],
    stats: {},
    selectedFileToDelete: null,
    uploadFileObject: null
  };

  // ==========================================
  // DOM Elements Selection
  // ==========================================
  const elements = {
    // Search & Global
    globalSearchInput: document.getElementById('globalSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    refreshBtn: document.getElementById('refreshBtn'),
    
    // Stats Elements
    statTotalFiles: document.getElementById('statTotalFiles'),
    statTotalSize: document.getElementById('statTotalSize'),
    statPyqCount: document.getElementById('statPyqCount'),
    statNotesCount: document.getElementById('statNotesCount'),
    statTotalDownloads: document.getElementById('statTotalDownloads'),
    statTotalViews: document.getElementById('statTotalViews'),
    
    // Badges & Counts
    countAllBadge: document.getElementById('countAllBadge'),
    countPyqBadge: document.getElementById('countPyqBadge'),
    countNotesBadge: document.getElementById('countNotesBadge'),
    displayedCount: document.getElementById('displayedCount'),

    // Category Tabs
    tabAll: document.getElementById('tabAll'),
    tabPyq: document.getElementById('tabPyq'),
    tabNotes: document.getElementById('tabNotes'),

    // Filter Dropdowns
    filterSubject: document.getElementById('filterSubject'),
    filterSemester: document.getElementById('filterSemester'),
    filterBranch: document.getElementById('filterBranch'),
    filterSort: document.getElementById('filterSort'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    activeFiltersBar: document.getElementById('activeFiltersBar'),
    activeTagsContainer: document.getElementById('activeTagsContainer'),
    clearAllFiltersBtn: document.getElementById('clearAllFiltersBtn'),

    // View Mode Switchers
    viewGridBtn: document.getElementById('viewGridBtn'),
    viewTableBtn: document.getElementById('viewTableBtn'),
    filesGridView: document.getElementById('filesGridView'),
    filesTableView: document.getElementById('filesTableView'),
    filesTableBody: document.getElementById('filesTableBody'),
    loadingState: document.getElementById('loadingState'),
    emptyState: document.getElementById('emptyState'),
    emptyUploadBtn: document.getElementById('emptyUploadBtn'),

    // Upload Modal Elements
    openUploadModalBtn: document.getElementById('openUploadModalBtn'),
    uploadModal: document.getElementById('uploadModal'),
    closeUploadModalBtn: document.getElementById('closeUploadModalBtn'),
    cancelUploadBtn: document.getElementById('cancelUploadBtn'),
    uploadForm: document.getElementById('uploadForm'),
    choicePyqCard: document.getElementById('choicePyqCard'),
    choiceNotesCard: document.getElementById('choiceNotesCard'),
    fieldPyqYearWrap: document.getElementById('fieldPyqYearWrap'),
    fieldPyqExamTypeWrap: document.getElementById('fieldPyqExamTypeWrap'),
    fieldNotesUnitWrap: document.getElementById('fieldNotesUnitWrap'),
    uploadDropzone: document.getElementById('uploadDropzone'),
    fileInput: document.getElementById('fileInput'),
    dropzoneDefaultState: document.getElementById('dropzoneDefaultState'),
    dropzoneFileSelected: document.getElementById('dropzoneFileSelected'),
    selectedFileName: document.getElementById('selectedFileName'),
    selectedFileSize: document.getElementById('selectedFileSize'),
    selectedFileIcon: document.getElementById('selectedFileIcon'),
    removeSelectedFileBtn: document.getElementById('removeSelectedFileBtn'),
    uploadProgressWrap: document.getElementById('uploadProgressWrap'),
    progressBar: document.getElementById('progressBar'),
    progressStatusText: document.getElementById('progressStatusText'),
    progressPercentText: document.getElementById('progressPercentText'),
    submitUploadBtn: document.getElementById('submitUploadBtn'),

    // Preview Modal Elements
    previewModal: document.getElementById('previewModal'),
    closePreviewModalBtn: document.getElementById('closePreviewModalBtn'),
    previewModalTitle: document.getElementById('previewModalTitle'),
    previewModalMeta: document.getElementById('previewModalMeta'),
    previewCategoryBadge: document.getElementById('previewCategoryBadge'),
    previewDownloadBtn: document.getElementById('previewDownloadBtn'),
    previewIframe: document.getElementById('previewIframe'),
    previewLoading: document.getElementById('previewLoading'),
    previewCategory: document.getElementById('previewCategory'),
    previewSubject: document.getElementById('previewSubject'),
    previewSemester: document.getElementById('previewSemester'),
    previewBranch: document.getElementById('previewBranch'),
    previewFocus: document.getElementById('previewFocus'),
    previewAuthor: document.getElementById('previewAuthor'),

    // Delete Modal Elements
    deleteModal: document.getElementById('deleteModal'),
    closeDeleteModalBtn: document.getElementById('cancelDeleteBtn'),
    deleteFileTitle: document.getElementById('deleteFileTitle'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),

    // Toast Container
    toastContainer: document.getElementById('toastContainer')
  };

  // Helper for human-readable file size
  function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  // ==========================================
  // Toast Notification Helper
  // ==========================================
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconClass = 'fa-solid fa-circle-info';
    if (type === 'success') iconClass = 'fa-solid fa-circle-check';
    if (type === 'error') iconClass = 'fa-solid fa-circle-exclamation';

    toast.innerHTML = `
      <div class="toast-icon"><i class="${iconClass}"></i></div>
      <span class="toast-message">${escapeHtml(message)}</span>
    `;

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-exit');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3500);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Determine file icon class
  function getFileIconClass(filename, mimeType) {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf' || mimeType.includes('pdf')) return 'fa-solid fa-file-pdf';
    if (['doc', 'docx'].includes(ext) || mimeType.includes('word')) return 'fa-solid fa-file-word';
    if (['ppt', 'pptx'].includes(ext) || mimeType.includes('presentation')) return 'fa-solid fa-file-powerpoint';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) || mimeType.includes('image')) return 'fa-solid fa-file-image';
    if (ext === 'zip' || ext === 'rar') return 'fa-solid fa-file-zipper';
    return 'fa-solid fa-file-lines';
  }

  // ==========================================
  // Core Data Loading & Stats
  // ==========================================
  async function loadData() {
    try {
      showLoading(true);
      
      const params = {
        category: state.category,
        search: state.search,
        subject: state.subject,
        semester: state.semester,
        branch: state.branch,
        sort: state.sort
      };

      const [filesResponse, statsResponse] = await Promise.all([
        API.getFiles(params),
        API.getStats()
      ]);

      if (filesResponse.success) {
        state.files = filesResponse.files || [];
        renderFiles(state.files);
      }

      if (statsResponse.success) {
        state.stats = statsResponse.stats || {};
        updateStatsUI(state.stats);
        populateSubjectDropdown(state.stats.subjects);
      }

      updateActiveFilterPills();
    } catch (err) {
      console.error('Error loading academic files:', err);
      showToast(err.message || 'Error fetching resources from server', 'error');
    } finally {
      showLoading(false);
    }
  }

  function showLoading(isLoading) {
    if (isLoading) {
      elements.loadingState.style.display = 'flex';
      elements.filesGridView.style.display = 'none';
      elements.filesTableView.style.display = 'none';
      elements.emptyState.style.display = 'none';
    } else {
      elements.loadingState.style.display = 'none';
    }
  }

  function updateStatsUI(stats) {
    elements.statTotalFiles.textContent = stats.totalFiles || '0';
    elements.statTotalSize.textContent = `${stats.formattedTotalSize || '0 Bytes'} Storage`;
    elements.statPyqCount.textContent = stats.pyqsCount || '0';
    elements.statNotesCount.textContent = stats.notesCount || '0';
    elements.statTotalDownloads.textContent = stats.totalDownloads || '0';
    elements.statTotalViews.textContent = `${stats.totalViews || '0'} views`;

    // Badges on category tabs
    elements.countAllBadge.textContent = stats.totalFiles || '0';
    elements.countPyqBadge.textContent = stats.pyqsCount || '0';
    elements.countNotesBadge.textContent = stats.notesCount || '0';
  }

  function populateSubjectDropdown(subjectsMap = {}) {
    const currentSubject = elements.filterSubject.value;
    elements.filterSubject.innerHTML = '<option value="all">All Subjects</option>';

    // Merge default popular subjects with discovered subjects
    const subjects = new Set([
      'Data Structures & Algorithms',
      'Operating Systems',
      'Database Management Systems',
      'Computer Networks',
      'Artificial Intelligence',
      'Digital Electronics',
      'Mathematics III',
      'Software Engineering',
      ...Object.keys(subjectsMap)
    ]);

    subjects.forEach(sub => {
      const option = document.createElement('option');
      option.value = sub;
      option.textContent = sub;
      if (sub === currentSubject) option.selected = true;
      elements.filterSubject.appendChild(option);
    });
  }

  // ==========================================
  // Render Files (Grid & Table)
  // ==========================================
  function renderFiles(files) {
    elements.displayedCount.textContent = files.length;

    if (!files || files.length === 0) {
      elements.filesGridView.style.display = 'none';
      elements.filesTableView.style.display = 'none';
      elements.emptyState.style.display = 'flex';
      return;
    }

    elements.emptyState.style.display = 'none';

    if (state.viewMode === 'grid') {
      elements.filesGridView.style.display = 'grid';
      elements.filesTableView.style.display = 'none';
      renderGridView(files);
    } else {
      elements.filesGridView.style.display = 'none';
      elements.filesTableView.style.display = 'block';
      renderTableView(files);
    }
  }

  function renderGridView(files) {
    elements.filesGridView.innerHTML = '';

    files.forEach(file => {
      const isPyq = file.category === 'pyq';
      const card = document.createElement('div');
      card.className = `file-card ${isPyq ? 'card-pyq' : 'card-notes'}`;
      card.dataset.id = file.id;

      const ext = (file.originalName || file.filename).split('.').pop().toUpperCase();
      const iconClass = getFileIconClass(file.originalName || file.filename, file.mimeType || '');
      const createdFormatted = new Date(file.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      // Focus label (Year + Exam Type for PYQ, Unit for Notes)
      const focusPillText = isPyq 
        ? `${file.year || 'Exam'} &bull; ${file.examType || 'End-Sem'}` 
        : (file.unit || 'Lecture Notes');

      const tagsHtml = (file.tags || []).slice(0, 3).map(tag => 
        `<span class="tag-mini">#${escapeHtml(tag)}</span>`
      ).join('');

      card.innerHTML = `
        <div class="file-card-main">
          <div class="file-card-header">
            <span class="category-tag ${isPyq ? 'tag-pyq' : 'tag-notes'}">
              <i class="${isPyq ? 'fa-solid fa-scroll' : 'fa-solid fa-book-open'}"></i>
              ${isPyq ? 'PYQ' : 'NOTES'}
            </span>
            <span class="file-ext-badge"><i class="${iconClass}"></i> ${ext}</span>
          </div>

          <h3 class="file-title" title="${escapeHtml(file.title)}">${escapeHtml(file.title)}</h3>
          
          <div class="file-subject-row">
            <i class="fa-solid fa-book-bookmark"></i>
            <span>${escapeHtml(file.subject)}</span>
          </div>

          <div class="file-meta-pills">
            <span class="meta-pill"><i class="fa-solid fa-layer-group"></i> ${escapeHtml(file.semester)}</span>
            <span class="meta-pill"><i class="fa-solid fa-graduation-cap"></i> ${escapeHtml(file.branch || 'Engineering')}</span>
            <span class="meta-pill highlight-focus">${focusPillText}</span>
          </div>

          <p class="file-desc-text" title="${escapeHtml(file.description || '')}">
            ${escapeHtml(file.description || 'No description provided.')}
          </p>

          ${tagsHtml ? `<div class="file-tags-list">${tagsHtml}</div>` : ''}
        </div>

        <div class="file-card-footer">
          <div class="file-stats-summary">
            <span title="File Size"><i class="fa-solid fa-hard-drive"></i> ${file.formattedSize || formatBytes(file.size)}</span>
            <span title="Total Downloads"><i class="fa-solid fa-download"></i> ${file.downloads || 0}</span>
          </div>

          <div class="file-actions-group">
            <button class="btn-card-action action-preview" title="Preview Document" data-action="preview" data-id="${file.id}">
              <i class="fa-solid fa-eye"></i>
            </button>
            <a href="/api/files/${file.id}/download" class="btn-card-action action-download" title="Download Document" data-action="download" data-id="${file.id}">
              <i class="fa-solid fa-arrow-down"></i>
            </a>
            <button class="btn-card-action" title="Copy Resource Link" data-action="share" data-id="${file.id}">
              <i class="fa-solid fa-link"></i>
            </button>
            <button class="btn-card-action action-delete" title="Delete Document" data-action="delete" data-id="${file.id}">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      `;

      elements.filesGridView.appendChild(card);
    });
  }

  function renderTableView(files) {
    elements.filesTableBody.innerHTML = '';

    files.forEach(file => {
      const isPyq = file.category === 'pyq';
      const tr = document.createElement('tr');
      const iconClass = getFileIconClass(file.originalName || file.filename, file.mimeType || '');
      const ext = (file.originalName || file.filename).split('.').pop().toUpperCase();
      const focusText = isPyq 
        ? `${file.year || ''} (${file.examType || 'End-Sem'})` 
        : (file.unit || 'General Notes');

      tr.innerHTML = `
        <td>
          <div class="table-doc-info">
            <span class="table-doc-title" title="${escapeHtml(file.title)}">
              <i class="${iconClass}" style="color: var(--accent-primary); margin-right: 0.4rem;"></i>
              ${escapeHtml(file.title)}
            </span>
            <span class="table-doc-meta">${escapeHtml(file.originalName)} &bull; ${file.author || 'Academic'}</span>
          </div>
        </td>
        <td>
          <span class="category-tag ${isPyq ? 'tag-pyq' : 'tag-notes'}">
            ${isPyq ? 'PYQ' : 'NOTES'}
          </span>
        </td>
        <td>
          <div>
            <strong>${escapeHtml(file.subject)}</strong>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(file.semester)} &bull; ${escapeHtml(file.branch || '')}</div>
          </div>
        </td>
        <td>
          <span class="meta-pill highlight-focus">${escapeHtml(focusText)}</span>
        </td>
        <td>
          <span style="font-family: var(--font-mono); font-size: 0.78rem;">${file.formattedSize || formatBytes(file.size)}</span>
        </td>
        <td>
          <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted);">
            <div><i class="fa-solid fa-download"></i> ${file.downloads || 0} dl</div>
            <div><i class="fa-solid fa-eye"></i> ${file.views || 0} views</div>
          </div>
        </td>
        <td>
          <div class="file-actions-group">
            <button class="btn-card-action action-preview" title="Preview" data-action="preview" data-id="${file.id}">
              <i class="fa-solid fa-eye"></i>
            </button>
            <a href="/api/files/${file.id}/download" class="btn-card-action action-download" title="Download" data-action="download" data-id="${file.id}">
              <i class="fa-solid fa-arrow-down"></i>
            </a>
            <button class="btn-card-action" title="Copy Link" data-action="share" data-id="${file.id}">
              <i class="fa-solid fa-link"></i>
            </button>
            <button class="btn-card-action action-delete" title="Delete" data-action="delete" data-id="${file.id}">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      `;

      elements.filesTableBody.appendChild(tr);
    });
  }

  // ==========================================
  // Active Filter Pills
  // ==========================================
  function updateActiveFilterPills() {
    elements.activeTagsContainer.innerHTML = '';
    const pills = [];

    if (state.category !== 'all') {
      pills.push({ key: 'category', label: `Category: ${state.category.toUpperCase()}` });
    }
    if (state.search.trim() !== '') {
      pills.push({ key: 'search', label: `Search: "${state.search}"` });
    }
    if (state.subject !== 'all') {
      pills.push({ key: 'subject', label: `Subject: ${state.subject}` });
    }
    if (state.semester !== 'all') {
      pills.push({ key: 'semester', label: `Sem: ${state.semester}` });
    }
    if (state.branch !== 'all') {
      pills.push({ key: 'branch', label: `Branch: ${state.branch}` });
    }

    if (pills.length > 0) {
      elements.activeFiltersBar.style.display = 'flex';
      pills.forEach(pill => {
        const span = document.createElement('span');
        span.className = 'filter-pill';
        span.innerHTML = `
          ${escapeHtml(pill.label)}
          <i class="fa-solid fa-xmark" data-filter-key="${pill.key}"></i>
        `;
        elements.activeTagsContainer.appendChild(span);
      });
    } else {
      elements.activeFiltersBar.style.display = 'none';
    }
  }

  function resetAllFilters() {
    state.category = 'all';
    state.search = '';
    state.subject = 'all';
    state.semester = 'all';
    state.branch = 'all';
    state.sort = 'newest';

    elements.globalSearchInput.value = '';
    elements.clearSearchBtn.style.display = 'none';
    elements.filterSubject.value = 'all';
    elements.filterSemester.value = 'all';
    elements.filterBranch.value = 'all';
    elements.filterSort.value = 'newest';

    // Tabs update
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    elements.tabAll.classList.add('active');

    loadData();
  }

  // ==========================================
  // Category Tab Switches
  // ==========================================
  function switchCategoryTab(category) {
    state.category = category;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      if (btn.dataset.category === category) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    loadData();
  }

  // ==========================================
  // Modal Handlers: Upload, Preview, Delete
  // ==========================================
  function openModal(modalEl) {
    modalEl.classList.add('active');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('active');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Upload Modal State Switcher (PYQ vs Notes Form Fields)
  function setUploadCategory(category) {
    const isPyq = category === 'pyq';
    
    if (isPyq) {
      elements.choicePyqCard.classList.add('active');
      elements.choiceNotesCard.classList.remove('active');
      elements.choicePyqCard.querySelector('input').checked = true;

      elements.fieldPyqYearWrap.style.display = 'block';
      elements.fieldPyqExamTypeWrap.style.display = 'block';
      elements.fieldNotesUnitWrap.style.display = 'none';
      
      document.getElementById('formTitle').placeholder = 'e.g., Data Structures & Algorithms End-Semester 2023 Solved Paper';
    } else {
      elements.choiceNotesCard.classList.add('active');
      elements.choicePyqCard.classList.remove('active');
      elements.choiceNotesCard.querySelector('input').checked = true;

      elements.fieldPyqYearWrap.style.display = 'none';
      elements.fieldPyqExamTypeWrap.style.display = 'none';
      elements.fieldNotesUnitWrap.style.display = 'block';

      document.getElementById('formTitle').placeholder = 'e.g., Operating Systems - Unit 3 Memory Management Complete Notes';
    }
  }

  function handleFileSelected(file) {
    if (!file) return;

    state.uploadFileObject = file;
    elements.selectedFileName.textContent = file.name;
    elements.selectedFileSize.textContent = formatBytes(file.size);

    const iconClass = getFileIconClass(file.name, file.type || '');
    elements.selectedFileIcon.innerHTML = `<i class="${iconClass}"></i>`;

    elements.dropzoneDefaultState.style.display = 'none';
    elements.dropzoneFileSelected.style.display = 'flex';

    // Auto populate Title if empty
    const titleInput = document.getElementById('formTitle');
    if (!titleInput.value || titleInput.value.trim() === '') {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_|-]/g, ' ');
      titleInput.value = cleanName;
    }
  }

  function clearSelectedUploadFile() {
    state.uploadFileObject = null;
    elements.fileInput.value = '';
    elements.dropzoneDefaultState.style.display = 'block';
    elements.dropzoneFileSelected.style.display = 'none';
  }

  function resetUploadForm() {
    elements.uploadForm.reset();
    clearSelectedUploadFile();
    setUploadCategory('pyq');
    elements.uploadProgressWrap.style.display = 'none';
    elements.progressBar.style.width = '0%';
    elements.submitUploadBtn.disabled = false;
    elements.submitUploadBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i><span>Upload Document</span>';
  }

  // Preview Modal
  async function openPreviewModal(fileId) {
    try {
      const file = state.files.find(f => f.id === fileId) || (await API.getFileById(fileId)).file;
      if (!file) {
        showToast('Resource details not found', 'error');
        return;
      }

      const isPyq = file.category === 'pyq';
      elements.previewModalTitle.textContent = file.title;
      elements.previewModalMeta.textContent = `${file.subject} &bull; ${file.formattedSize || formatBytes(file.size)}`;

      elements.previewCategory.textContent = isPyq ? 'PYQ Paper' : 'Lecture Note';
      elements.previewCategory.className = `detail-val badge ${isPyq ? 'tag-pyq' : 'tag-notes'}`;

      elements.previewSubject.textContent = file.subject;
      elements.previewSemester.textContent = file.semester;
      elements.previewBranch.textContent = file.branch || 'N/A';
      elements.previewFocus.textContent = isPyq 
        ? `${file.year} (${file.examType || 'End-Sem'})` 
        : (file.unit || 'All Modules');
      elements.previewAuthor.textContent = file.author || 'Academic Hub';

      elements.previewDownloadBtn.href = API.getDownloadUrl(file.id);
      elements.previewDownloadBtn.setAttribute('download', file.originalName);

      // Stream file in iframe
      elements.previewLoading.style.display = 'flex';
      const viewUrl = API.getViewUrl(file.id);
      elements.previewIframe.src = viewUrl;

      elements.previewIframe.onload = () => {
        elements.previewLoading.style.display = 'none';
      };

      openModal(elements.previewModal);
    } catch (err) {
      console.error('Error opening preview modal:', err);
      showToast('Could not load document preview', 'error');
    }
  }

  // Delete Modal
  function openDeleteModal(fileId) {
    const file = state.files.find(f => f.id === fileId);
    if (!file) return;

    state.selectedFileToDelete = file;
    elements.deleteFileTitle.textContent = `"${file.title}"`;
    openModal(elements.deleteModal);
  }

  // ==========================================
  // Event Listeners Initialization
  // ==========================================
  function initEventListeners() {
    
    // Search input with debounce
    let searchDebounceTimer = null;
    elements.globalSearchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      state.search = val;
      elements.clearSearchBtn.style.display = val.length > 0 ? 'block' : 'none';

      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        loadData();
      }, 250);
    });

    elements.clearSearchBtn.addEventListener('click', () => {
      elements.globalSearchInput.value = '';
      elements.clearSearchBtn.style.display = 'none';
      state.search = '';
      loadData();
    });

    // Keyboard shortcut: '/' to focus search, 'Esc' to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== elements.globalSearchInput && !document.querySelector('.modal-overlay.active')) {
        e.preventDefault();
        elements.globalSearchInput.focus();
      }
      if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
          closeModal(activeModal);
        }
      }
    });

    // Refresh Button
    elements.refreshBtn.addEventListener('click', () => {
      elements.refreshBtn.classList.add('fa-spin');
      loadData().finally(() => {
        setTimeout(() => elements.refreshBtn.classList.remove('fa-spin'), 600);
      });
      showToast('Refreshed file list and statistics', 'info');
    });

    // Category Tabs
    elements.tabAll.addEventListener('click', () => switchCategoryTab('all'));
    elements.tabPyq.addEventListener('click', () => switchCategoryTab('pyq'));
    elements.tabNotes.addEventListener('click', () => switchCategoryTab('notes'));

    // Filter Dropdowns
    elements.filterSubject.addEventListener('change', (e) => {
      state.subject = e.target.value;
      loadData();
    });

    elements.filterSemester.addEventListener('change', (e) => {
      state.semester = e.target.value;
      loadData();
    });

    elements.filterBranch.addEventListener('change', (e) => {
      state.branch = e.target.value;
      loadData();
    });

    elements.filterSort.addEventListener('change', (e) => {
      state.sort = e.target.value;
      loadData();
    });

    elements.resetFiltersBtn.addEventListener('click', resetAllFilters);
    elements.clearAllFiltersBtn.addEventListener('click', resetAllFilters);

    // Active tag pill removal
    elements.activeTagsContainer.addEventListener('click', (e) => {
      if (e.target.matches('.fa-xmark')) {
        const filterKey = e.target.dataset.filterKey;
        if (filterKey === 'category') {
          switchCategoryTab('all');
        } else if (filterKey === 'search') {
          elements.globalSearchInput.value = '';
          elements.clearSearchBtn.style.display = 'none';
          state.search = '';
          loadData();
        } else if (filterKey === 'subject') {
          elements.filterSubject.value = 'all';
          state.subject = 'all';
          loadData();
        } else if (filterKey === 'semester') {
          elements.filterSemester.value = 'all';
          state.semester = 'all';
          loadData();
        } else if (filterKey === 'branch') {
          elements.filterBranch.value = 'all';
          state.branch = 'all';
          loadData();
        }
      }
    });

    // View Switcher (Grid vs Table)
    elements.viewGridBtn.addEventListener('click', () => {
      state.viewMode = 'grid';
      elements.viewGridBtn.classList.add('active');
      elements.viewTableBtn.classList.remove('active');
      renderFiles(state.files);
    });

    elements.viewTableBtn.addEventListener('click', () => {
      state.viewMode = 'table';
      elements.viewTableBtn.classList.add('active');
      elements.viewGridBtn.classList.remove('active');
      renderFiles(state.files);
    });

    // Delegated actions on file cards & table (preview, download, delete, share)
    document.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;

      const action = actionBtn.dataset.action;
      const id = actionBtn.dataset.id;

      if (action === 'preview') {
        e.preventDefault();
        openPreviewModal(id);
      } else if (action === 'delete') {
        e.preventDefault();
        openDeleteModal(id);
      } else if (action === 'share') {
        e.preventDefault();
        const shareUrl = API.getViewUrl(id);
        navigator.clipboard.writeText(shareUrl).then(() => {
          showToast('Resource link copied to clipboard!', 'success');
        }).catch(() => {
          showToast('Link: ' + shareUrl, 'info');
        });
      } else if (action === 'download') {
        // Triggered natively by <a> tag, increment visual counter shortly
        setTimeout(() => {
          const file = state.files.find(f => f.id === id);
          if (file) {
            file.downloads = (file.downloads || 0) + 1;
            renderFiles(state.files);
          }
        }, 800);
      }
    });

    // Upload Modal Triggers
    elements.openUploadModalBtn.addEventListener('click', () => {
      resetUploadForm();
      openModal(elements.uploadModal);
    });

    elements.emptyUploadBtn.addEventListener('click', () => {
      resetUploadForm();
      openModal(elements.uploadModal);
    });

    elements.closeUploadModalBtn.addEventListener('click', () => closeModal(elements.uploadModal));
    elements.cancelUploadBtn.addEventListener('click', () => closeModal(elements.uploadModal));

    // Upload Category Radio Selection Cards
    elements.choicePyqCard.addEventListener('click', () => setUploadCategory('pyq'));
    elements.choiceNotesCard.addEventListener('click', () => setUploadCategory('notes'));

    // Dropzone Events (Drag & Drop + File Select)
    elements.fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFileSelected(e.target.files[0]);
      }
    });

    elements.removeSelectedFileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearSelectedUploadFile();
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      elements.uploadDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        elements.uploadDropzone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      elements.uploadDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        elements.uploadDropzone.classList.remove('drag-over');
      });
    });

    elements.uploadDropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt.files && dt.files.length > 0) {
        elements.fileInput.files = dt.files;
        handleFileSelected(dt.files[0]);
      }
    });

    // Upload Form Submit
    elements.uploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!state.uploadFileObject && (!elements.fileInput.files || elements.fileInput.files.length === 0)) {
        showToast('Please select a file to upload', 'error');
        return;
      }

      try {
        elements.submitUploadBtn.disabled = true;
        elements.uploadProgressWrap.style.display = 'block';
        elements.progressStatusText.textContent = 'Uploading file to server...';
        elements.progressBar.style.width = '0%';
        elements.progressPercentText.textContent = '0%';

        const formData = new FormData(elements.uploadForm);

        // Ensure category is accurately attached
        const checkedCategory = document.querySelector('input[name="category"]:checked').value;
        formData.set('category', checkedCategory);

        const response = await API.uploadFile(formData, (percent) => {
          elements.progressBar.style.width = `${percent}%`;
          elements.progressPercentText.textContent = `${percent}%`;
          if (percent === 100) {
            elements.progressStatusText.textContent = 'Processing and storing metadata...';
          }
        });

        if (response.success) {
          showToast(response.message || 'Resource uploaded successfully!', 'success');
          closeModal(elements.uploadModal);
          resetUploadForm();
          await loadData();
        }
      } catch (err) {
        console.error('Upload error:', err);
        showToast(err.message || 'File upload failed', 'error');
        elements.progressStatusText.textContent = 'Upload failed.';
        elements.submitUploadBtn.disabled = false;
      }
    });

    // Preview Modal Close
    elements.closePreviewModalBtn.addEventListener('click', () => {
      elements.previewIframe.src = 'about:blank';
      closeModal(elements.previewModal);
    });

    // Delete Modal Actions
    elements.closeDeleteModalBtn.addEventListener('click', () => closeModal(elements.deleteModal));
    
    elements.confirmDeleteBtn.addEventListener('click', async () => {
      if (!state.selectedFileToDelete) return;

      try {
        elements.confirmDeleteBtn.disabled = true;
        elements.confirmDeleteBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Deleting...';

        const res = await API.deleteFile(state.selectedFileToDelete.id);
        if (res.success) {
          showToast(res.message || 'File deleted successfully', 'success');
          closeModal(elements.deleteModal);
          state.selectedFileToDelete = null;
          await loadData();
        }
      } catch (err) {
        console.error('Delete error:', err);
        showToast(err.message || 'Failed to delete file', 'error');
      } finally {
        elements.confirmDeleteBtn.disabled = false;
        elements.confirmDeleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i><span>Confirm Delete</span>';
      }
    });

    // Close modals on clicking overlay backdrop
    [elements.uploadModal, elements.previewModal, elements.deleteModal].forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          if (modal === elements.previewModal) elements.previewIframe.src = 'about:blank';
          closeModal(modal);
        }
      });
    });
  }

  // ==========================================
  // App Bootstrapping
  // ==========================================
  initEventListeners();
  loadData();
});
