/**
 * Interface: UI Components Design System
 * Interactive Expense Table with Live Search, Excel Column Resizing,
 * Cell-click Filtering, and Image-Matching Details Modal.
 */
(() => {
  const Qrew = window.Qrew;

  // Expense Data Store with Record IDs
  let expenses = [
    {
      id: 'exp_01',
      recordId: 'REC-001',
      spentBy: 'Sakib',
      category: 'Office',
      amount: '$342.00',
      numericAmount: 342.00,
      date: 'Nov 21, 2026',
      file: 'file1',
      description: 'grh',
      archived: false
    },
    {
      id: 'exp_02',
      recordId: 'REC-002',
      spentBy: 'Sakib',
      category: 'MMD',
      amount: '$180.00',
      numericAmount: 180.00,
      date: 'Nov 20, 2026',
      file: 'Schumi 2',
      description: 'marine survey',
      archived: false
    },
    {
      id: 'exp_03',
      recordId: 'REC-003',
      spentBy: 'Fahim',
      category: 'Office',
      amount: '$342.00',
      numericAmount: 342.00,
      date: 'Nov 21, 2026',
      file: 'file1',
      description: '-',
      archived: false
    },
    {
      id: 'exp_04',
      recordId: 'REC-004',
      spentBy: 'Fahim',
      category: 'Levy Fund',
      amount: '$750.00',
      numericAmount: 750.00,
      date: 'Nov 18, 2026',
      file: 'Schumi 2',
      description: 'escrow deposit',
      archived: false
    },
    {
      id: 'exp_05',
      recordId: 'REC-005',
      spentBy: 'Ratul',
      category: 'MMD',
      amount: '$100.00',
      numericAmount: 100.00,
      date: 'Nov 21, 2026',
      file: 'Schumi 2',
      description: '-',
      archived: false
    },
    {
      id: 'exp_06',
      recordId: 'REC-006',
      spentBy: 'Ratul',
      category: 'Office',
      amount: '$215.00',
      numericAmount: 215.00,
      date: 'Nov 17, 2026',
      file: 'file1',
      description: 'supplies',
      archived: false
    },
    {
      id: 'exp_07',
      recordId: 'REC-007',
      spentBy: 'Soral',
      category: 'Levy Fund',
      amount: '$1000.00',
      numericAmount: 1000.00,
      date: 'Nov 19, 2026',
      file: 'Schumi 2',
      description: '-',
      archived: false
    },
    {
      id: 'exp_08',
      recordId: 'REC-008',
      spentBy: 'Soral',
      category: 'Office',
      amount: '$450.00',
      numericAmount: 450.00,
      date: 'Nov 16, 2026',
      file: 'file1',
      description: 'license renewal',
      archived: false
    }
  ];

  let searchQuery = '';
  // Multi-cell Compound Filter State (filters records matching ALL active cell values)
  let activeCellFilters = {
    spentBy: null,
    category: null,
    file: null
  };

  // Header Column Search State
  let columnFilters = {
    recordId: '',
    spentBy: '',
    category: '',
    amount: '',
    date: '',
    file: ''
  };

  let sortConfig = null; // { col: string, dir: 'asc'|'desc' }
  let currentTab = 'active'; // 'active' | 'archived'

  // Column definitions for the Table View
  const TABLE_COLUMNS = [
    { id: 'recordId', label: 'Record ID' },
    { id: 'spentBy', label: 'Spent By' },
    { id: 'category', label: 'Category' },
    { id: 'amount', label: 'Amount' },
    { id: 'date', label: 'Date' },
    { id: 'file', label: 'File / Project' },
    { id: 'actions', label: 'Action' }
  ];

  // Column Visibility State (true = visible with checkmark, false = hidden)
  let columnVisibility = {
    recordId: true,
    spentBy: true,
    category: true,
    amount: true,
    date: true,
    file: true,
    actions: true
  };

  // Saved column widths for independent resizing and restoring on column show
  const savedColumnWidths = {
    recordId: 140,
    spentBy: 220,
    category: 170,
    amount: 135,
    date: 150,
    file: 190,
    actions: 170
  };

  // Details Modal Mock Data (Matching User Uploaded Image Layout)
  const DETAILS_MODAL_DATA = {
    // Spent By Person details
    'Sakib': {
      title: 'Sakib',
      status: 'Active',
      entityType: 'Member',
      createdAt: 'Nov 21, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'file1', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$342.00' },
        { fileName: 'procurement_it_01', status: 'Completed', arrivalDate: 'Nov 18, 2026', expenses: '$450.00' },
        { fileName: 'qrew_core_specs', status: 'Active', arrivalDate: 'Nov 15, 2026', expenses: '$120.00' }
      ]
    },
    'Fahim': {
      title: 'Fahim',
      status: 'Active',
      entityType: 'Member',
      createdAt: 'Nov 21, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'file1', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$342.00' },
        { fileName: 'cloud_infra_v2', status: 'Active', arrivalDate: 'Nov 20, 2026', expenses: '$280.00' },
        { fileName: 'db_cluster_staging', status: 'Completed', arrivalDate: 'Nov 16, 2026', expenses: '$510.00' }
      ]
    },
    'Ratul': {
      title: 'Ratul',
      status: 'Active',
      entityType: 'Member',
      createdAt: 'Nov 21, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'Schumi 2', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$100.00' },
        { fileName: 'marine_survey_cert', status: 'Active', arrivalDate: 'Nov 19, 2026', expenses: '$350.00' },
        { fileName: 'berth_inspection_b4', status: 'Completed', arrivalDate: 'Nov 17, 2026', expenses: '$220.00' }
      ]
    },
    'Soral': {
      title: 'Soral',
      status: 'Active',
      entityType: 'Member',
      createdAt: 'Nov 19, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'Schumi 2', status: 'Active', arrivalDate: 'Nov 19, 2026', expenses: '$1000.00' },
        { fileName: 'anchorage_levy_cpa', status: 'Active', arrivalDate: 'Nov 14, 2026', expenses: '$1,450.00' },
        { fileName: 'treasury_tax_vessel', status: 'Completed', arrivalDate: 'Nov 10, 2026', expenses: '$890.00' }
      ]
    },

    // Categories details
    'Office': {
      title: 'Office',
      status: 'Active',
      entityType: 'Category',
      createdAt: 'Nov 01, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'file1', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$342.00' },
        { fileName: 'facility_rent_invoice', status: 'Completed', arrivalDate: 'Nov 15, 2026', expenses: '$1,200.00' },
        { fileName: 'stationery_q4', status: 'Active', arrivalDate: 'Nov 10, 2026', expenses: '$180.00' }
      ]
    },
    'MMD': {
      title: 'MMD',
      status: 'Active',
      entityType: 'Category',
      createdAt: 'Oct 25, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'Schumi 2', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$100.00' },
        { fileName: 'cpa_port_clearance', status: 'Active', arrivalDate: 'Nov 18, 2026', expenses: '$650.00' },
        { fileName: 'mercantile_marine_fee', status: 'Completed', arrivalDate: 'Nov 12, 2026', expenses: '$400.00' }
      ]
    },
    'Levy Fund': {
      title: 'Levy Fund',
      status: 'Active',
      entityType: 'Category',
      createdAt: 'Oct 15, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'Schumi 2', status: 'Active', arrivalDate: 'Nov 19, 2026', expenses: '$1000.00' },
        { fileName: 'port_anchorage_escrow', status: 'Active', arrivalDate: 'Nov 16, 2026', expenses: '$2,500.00' },
        { fileName: 'cpa_surcharge_vessel', status: 'Completed', arrivalDate: 'Nov 08, 2026', expenses: '$1,150.00' }
      ]
    },

    // Files details
    'file1': {
      title: 'file1',
      status: 'Active',
      entityType: 'File',
      createdAt: 'Nov 21, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'file1_manifest_doc', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$342.00' },
        { fileName: 'vendor_delivery_receipt', status: 'Completed', arrivalDate: 'Nov 20, 2026', expenses: '$342.00' },
        { fileName: 'customs_assessment_slip', status: 'Active', arrivalDate: 'Nov 18, 2026', expenses: '$150.00' }
      ]
    },
    'Schumi 2': {
      title: 'Schumi 2',
      status: 'Active',
      entityType: 'File',
      createdAt: 'Nov 19, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: 'schumi2_bunkering_levy', status: 'Active', arrivalDate: 'Nov 19, 2026', expenses: '$1000.00' },
        { fileName: 'schumi2_mmd_survey', status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$100.00' },
        { fileName: 'harbor_pilot_voucher', status: 'Completed', arrivalDate: 'Nov 17, 2026', expenses: '$480.00' }
      ]
    }
  };

  // Open Image-Matching Details Modal
  const openDetailsModal = (key, type) => {
    let modalEl = document.getElementById('custom-details-modal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'custom-details-modal';
      modalEl.className = 'custom-details-modal-backdrop';
      document.body.appendChild(modalEl);

      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeDetailsModal();
      });
    }

    const data = DETAILS_MODAL_DATA[key] || {
      title: key,
      status: 'Active',
      entityType: type || 'Client',
      createdAt: 'Nov 22, 2026',
      sectionTitle: 'Client Files',
      subtable: [
        { fileName: key, status: 'Active', arrivalDate: 'Nov 21, 2026', expenses: '$342.00' }
      ]
    };

    const subRowsHtml = data.subtable.map(row => `
      <tr>
        <td style="font-weight:600;color:#FFFFFF;">${QrewUI.escapeHtml(row.fileName)}</td>
        <td><span class="subtable-status-pill">${QrewUI.escapeHtml(row.status)}</span></td>
        <td style="color:#A39B92;">${QrewUI.escapeHtml(row.arrivalDate)}</td>
        <td style="font-family:var(--font-mono);font-weight:700;color:#FFFFFF;">${QrewUI.escapeHtml(row.expenses)}</td>
      </tr>
    `).join('');

    modalEl.innerHTML = `
      <div class="custom-details-modal-dialog">
        <!-- Header -->
        <div class="modal-card-header">
          <div class="modal-card-title-group">
            <h2 class="modal-card-title">${QrewUI.escapeHtml(data.title)}</h2>
            <span class="modal-status-badge">${QrewUI.escapeHtml(data.status)}</span>
          </div>
          <div class="modal-card-actions">
            <button class="modal-edit-btn" id="modal-edit-action-btn">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
              <span>Edit ${QrewUI.escapeHtml(data.entityType)}</span>
            </button>
            <button class="modal-close-icon-btn" id="modal-close-icon-btn" aria-label="Close modal">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>

        <!-- Created At Card Box -->
        <div class="modal-info-box">
          <div class="modal-info-label">Created At</div>
          <div class="modal-info-value">${QrewUI.escapeHtml(data.createdAt)}</div>
        </div>

        <!-- Section: Client Files -->
        <div class="modal-section-title">${QrewUI.escapeHtml(data.sectionTitle)}</div>
        <div class="modal-subtable-wrapper">
          <table class="modal-subtable">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Status</th>
                <th>Arrival Date</th>
                <th>Expenses</th>
              </tr>
            </thead>
            <tbody>
              ${subRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;

    modalEl.classList.add('open');

    // Attach Close Listeners
    const closeBtn = modalEl.querySelector('#modal-close-icon-btn');
    if (closeBtn) closeBtn.onclick = closeDetailsModal;

    const editBtn = modalEl.querySelector('#modal-edit-action-btn');
    if (editBtn) {
      editBtn.onclick = () => {
        closeDetailsModal();
        QrewUI.showToast(`Editing ${data.title}...`, 'info');
      };
    }
  };

  const closeDetailsModal = () => {
    const modalEl = document.getElementById('custom-details-modal');
    if (modalEl) modalEl.classList.remove('open');
  };

  // Close modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDetailsModal();
    }
  });

  // Search Term Character Highlighting Helper
  const highlightMatch = (text, queries) => {
    if (!text && text !== 0) return '';
    const str = String(text);
    const validQueries = (Array.isArray(queries) ? queries : [queries])
      .filter(q => q && typeof q === 'string' && q.trim().length > 0)
      .map(q => q.trim());

    if (validQueries.length === 0) {
      return QrewUI.escapeHtml(str);
    }

    // Sort by length descending to match longest substring first
    validQueries.sort((a, b) => b.length - a.length);
    const escaped = validQueries.map(q => q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${escaped})`, 'gi');

    const parts = str.split(regex);
    return parts.map(part => {
      const isMatch = validQueries.some(q => q.toLowerCase() === part.toLowerCase());
      if (isMatch) {
        return `<mark class="search-highlight">${QrewUI.escapeHtml(part)}</mark>`;
      }
      return QrewUI.escapeHtml(part);
    }).join('');
  };

  // Header Inline Search Setup (All columns, hover-visible)
  const setupHeaderSearch = () => {
    const table = document.getElementById('expense-data-table');
    if (!table) return;

    table.querySelectorAll('.th-search-container').forEach(container => {
      const col = container.getAttribute('data-col');
      const btn = container.querySelector('.th-search-btn');
      const input = container.querySelector('.th-search-input');
      const clearBtn = container.querySelector('.th-search-clear-btn');

      if (!btn || !input) return;

      btn.onclick = (e) => {
        e.stopPropagation();
        const isOpen = container.classList.contains('is-open');
        if (isOpen) {
          if (!input.value.trim()) {
            container.classList.remove('is-open');
          } else {
            input.focus();
          }
        } else {
          container.classList.add('is-open');
          setTimeout(() => input.focus(), 50);
        }
      };

      input.oninput = (e) => {
        columnFilters[col] = e.target.value;
        if (e.target.value.trim()) {
          btn.classList.add('has-filter');
          container.classList.add('has-active-filter');
        } else {
          btn.classList.remove('has-filter');
          container.classList.remove('has-active-filter');
        }
        renderTableRows();
      };

      input.onkeydown = (e) => {
        if (e.key === 'Escape') {
          if (!input.value.trim()) {
            container.classList.remove('is-open');
          } else {
            input.value = '';
            columnFilters[col] = '';
            btn.classList.remove('has-filter');
            container.classList.remove('has-active-filter');
            container.classList.remove('is-open');
            renderTableRows();
          }
        }
      };

      if (clearBtn) {
        clearBtn.onclick = (e) => {
          e.stopPropagation();
          input.value = '';
          columnFilters[col] = '';
          btn.classList.remove('has-filter');
          container.classList.remove('has-active-filter');
          container.classList.remove('is-open');
          renderTableRows();
        };
      }
    });

    // Close empty search inputs when clicking outside
    document.addEventListener('click', (e) => {
      table.querySelectorAll('.th-search-container.is-open').forEach(container => {
        if (!container.contains(e.target)) {
          const input = container.querySelector('.th-search-input');
          const col = container.getAttribute('data-col');
          if (input && !input.value.trim()) {
            container.classList.remove('is-open');
          }
        }
      });
    });
  };

  // Apply Column Visibility (hides unchecked columns and recalculates table width)
  const applyColumnVisibility = () => {
    let styleEl = document.getElementById('table-col-visibility-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'table-col-visibility-style';
      document.head.appendChild(styleEl);
    }

    const hiddenCols = Object.keys(columnVisibility).filter(col => !columnVisibility[col]);
    if (hiddenCols.length === 0) {
      styleEl.textContent = '';
    } else {
      styleEl.textContent = hiddenCols.map(col => `
        #expense-data-table th[data-col="${col}"],
        #expense-data-table td[data-col="${col}"] {
          display: none !important;
        }
      `).join('\n');
    }

    // Re-adjust total table width to sum of visible columns
    const table = document.getElementById('expense-data-table');
    if (table) {
      const headers = Array.from(table.querySelectorAll('thead th.resizable-th'));
      let totalWidth = 0;
      headers.forEach(h => {
        const col = h.getAttribute('data-col');
        if (columnVisibility[col] !== false) {
          const w = savedColumnWidths[col] || Math.round(h.getBoundingClientRect().width) || 150;
          totalWidth += w;
        }
      });
      if (totalWidth > 0) {
        table.style.width = `${totalWidth}px`;
      }
    }
  };

  // Render View Column Dropdown Items
  const renderViewMenu = () => {
    const menu = document.getElementById('ui-view-menu');
    if (!menu) return;

    menu.innerHTML = TABLE_COLUMNS.map(col => {
      const isVisible = columnVisibility[col.id] !== false;
      return `
        <div class="view-menu-item ${isVisible ? '' : 'is-hidden'}" data-col="${col.id}">
          <span class="view-item-name">${QrewUI.escapeHtml(col.label)}</span>
          <span class="view-item-check">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
        </div>
      `;
    }).join('');

    menu.querySelectorAll('.view-menu-item').forEach(item => {
      item.onclick = (e) => {
        e.stopPropagation();
        const colId = item.getAttribute('data-col');
        const visibleCount = Object.values(columnVisibility).filter(Boolean).length;
        if (columnVisibility[colId] && visibleCount <= 1) {
          QrewUI.showToast('At least one column must be visible', 'warning');
          return;
        }
        columnVisibility[colId] = !columnVisibility[colId];
        item.classList.toggle('is-hidden', !columnVisibility[colId]);
        applyColumnVisibility();
      };
    });
  };

  // Setup View Dropdown Events
  const setupViewDropdown = () => {
    const btn = document.getElementById('btn-view-toggle');
    const menu = document.getElementById('ui-view-menu');
    if (!btn || !menu) return;

    renderViewMenu();

    btn.onclick = (e) => {
      e.stopPropagation();
      const isOpen = menu.classList.contains('is-open');
      if (isOpen) {
        menu.classList.remove('is-open');
        btn.classList.remove('is-active');
      } else {
        menu.classList.add('is-open');
        btn.classList.add('is-active');
      }
    };

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && !btn.contains(e.target)) {
        menu.classList.remove('is-open');
        btn.classList.remove('is-active');
      }
    });
  };

  // Switch between Active and Archived Records
  const switchTab = (tab) => {
    currentTab = tab;
    const activeBtn = document.getElementById('tab-btn-active');
    const archivedBtn = document.getElementById('tab-btn-archived');
    if (activeBtn && archivedBtn) {
      activeBtn.classList.toggle('active', tab === 'active');
      archivedBtn.classList.toggle('active', tab === 'archived');
    }
    renderTableRows();
  };

  // Render Table Rows with Multi-cell Filtering & Character Highlighting
  const renderTableRows = () => {
    const tbody = document.getElementById('expense-table-body');
    const badge = document.getElementById('ui-table-badge');
    const resetFiltersBtn = document.getElementById('btn-reset-filters');
    if (!tbody) return;

    // Filter by Active vs Archived Tab
    let list = expenses.filter(e => currentTab === 'active' ? !e.archived : e.archived);

    // 1. Multi-Cell Compound Filters (AND logic across Spent By, Category, File)
    if (activeCellFilters.spentBy) {
      list = list.filter(item => item.spentBy === activeCellFilters.spentBy);
    }
    if (activeCellFilters.category) {
      list = list.filter(item => item.category === activeCellFilters.category);
    }
    if (activeCellFilters.file) {
      list = list.filter(item => item.file === activeCellFilters.file);
    }

    // 2. Column-specific Header Searches
    if (columnFilters.recordId && columnFilters.recordId.trim()) {
      const q = columnFilters.recordId.trim().toLowerCase();
      list = list.filter(item => (item.recordId || '').toLowerCase().includes(q));
    }
    if (columnFilters.spentBy && columnFilters.spentBy.trim()) {
      const q = columnFilters.spentBy.trim().toLowerCase();
      list = list.filter(item => item.spentBy.toLowerCase().includes(q));
    }
    if (columnFilters.category && columnFilters.category.trim()) {
      const q = columnFilters.category.trim().toLowerCase();
      list = list.filter(item => item.category.toLowerCase().includes(q));
    }
    if (columnFilters.amount && columnFilters.amount.trim()) {
      const q = columnFilters.amount.trim().toLowerCase();
      list = list.filter(item => item.amount.toLowerCase().includes(q));
    }
    if (columnFilters.date && columnFilters.date.trim()) {
      const q = columnFilters.date.trim().toLowerCase();
      list = list.filter(item => item.date.toLowerCase().includes(q));
    }
    if (columnFilters.file && columnFilters.file.trim()) {
      const q = columnFilters.file.trim().toLowerCase();
      list = list.filter(item => item.file.toLowerCase().includes(q));
    }

    // 3. Global Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(item =>
        (item.recordId || '').toLowerCase().includes(q) ||
        item.spentBy.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.amount.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.file.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }

    // 4. Sorting
    if (sortConfig) {
      list.sort((a, b) => {
        let valA = a[sortConfig.col] || '';
        let valB = b[sortConfig.col] || '';
        if (sortConfig.col === 'amount') {
          valA = a.numericAmount || 0;
          valB = b.numericAmount || 0;
          return sortConfig.dir === 'asc' ? valA - valB : valB - valA;
        }
        return sortConfig.dir === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    // Check if any filter is active
    const hasAnyFilter = Boolean(
      activeCellFilters.spentBy ||
      activeCellFilters.category ||
      activeCellFilters.file ||
      columnFilters.recordId ||
      columnFilters.spentBy ||
      columnFilters.category ||
      columnFilters.amount ||
      columnFilters.date ||
      columnFilters.file ||
      searchQuery
    );

    if (resetFiltersBtn) {
      resetFiltersBtn.style.display = hasAnyFilter ? 'inline-flex' : 'none';
      resetFiltersBtn.onclick = () => {
        activeCellFilters.spentBy = null;
        activeCellFilters.category = null;
        activeCellFilters.file = null;
        Object.keys(columnFilters).forEach(k => columnFilters[k] = '');
        searchQuery = '';
        const searchInput = document.getElementById('expense-table-search');
        if (searchInput) searchInput.value = '';
        document.querySelectorAll('.th-search-input').forEach(inp => inp.value = '');
        document.querySelectorAll('.th-search-container').forEach(c => {
          c.classList.remove('is-open', 'has-active-filter');
        });
        document.querySelectorAll('.th-search-btn').forEach(b => b.classList.remove('has-filter'));
        renderTableRows();
      };
    }

    // Update Counts for Individual Windows (Active vs Archived)
    const activeCount = expenses.filter(e => !e.archived).length;
    const archivedCount = expenses.filter(e => e.archived).length;

    const activeBadge = document.getElementById('badge-active-count');
    if (activeBadge) activeBadge.textContent = activeCount;
    const archivedBadge = document.getElementById('badge-archived-count');
    if (archivedBadge) archivedBadge.textContent = archivedCount;

    if (badge) {
      const totalCount = currentTab === 'active' ? activeCount : archivedCount;
      const tabName = currentTab === 'active' ? 'active' : 'archived';
      badge.textContent = `Showing ${list.length} of ${totalCount} ${tabName} records`;
    }

    if (list.length === 0) {
      if (currentTab === 'archived' && !hasAnyFilter) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align:center;padding:48px 20px;">
              <div style="font-size:26px;margin-bottom:8px;">📦</div>
              <div style="font-size:15px;font-weight:600;color:var(--color-text-primary);margin-bottom:6px;">No archived records</div>
              <div style="font-size:13px;color:var(--color-text-muted);margin-bottom:14px;">Records archived from the Active tab will appear here. You can unarchive them anytime.</div>
              <button class="btn btn-secondary btn-sm" id="btn-switch-to-active">Go to Active Records</button>
            </td>
          </tr>
        `;
        const switchBtn = document.getElementById('btn-switch-to-active');
        if (switchBtn) {
          switchBtn.onclick = () => switchTab('active');
        }
        return;
      }

      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center;padding:48px 20px;">
            <div style="font-size:15px;font-weight:600;color:var(--color-text-primary);margin-bottom:6px;">No matching records found</div>
            <div style="font-size:13px;color:var(--color-text-muted);margin-bottom:14px;">Try clearing cell filters or search queries</div>
            <button class="btn btn-secondary btn-sm" id="btn-clear-search-empty">Reset All Filters</button>
          </td>
        </tr>
      `;
      const clearEmptyBtn = document.getElementById('btn-clear-search-empty');
      if (clearEmptyBtn) {
        clearEmptyBtn.onclick = () => {
          activeCellFilters.spentBy = null;
          activeCellFilters.category = null;
          activeCellFilters.file = null;
          Object.keys(columnFilters).forEach(k => columnFilters[k] = '');
          searchQuery = '';
          const searchInput = document.getElementById('expense-table-search');
          if (searchInput) searchInput.value = '';
          document.querySelectorAll('.th-search-input').forEach(inp => inp.value = '');
          document.querySelectorAll('.th-search-container').forEach(c => {
            c.classList.remove('is-open', 'has-active-filter');
          });
          document.querySelectorAll('.th-search-btn').forEach(b => b.classList.remove('has-filter'));
          renderTableRows();
        };
      }
      return;
    }

    tbody.innerHTML = list.map(item => {
      const isSpentByActive = activeCellFilters.spentBy === item.spentBy;
      const isCategoryActive = activeCellFilters.category === item.category;
      const isFileActive = activeCellFilters.file === item.file;

      const recordIdHighlight = highlightMatch(item.recordId || '', [columnFilters.recordId, searchQuery]);
      const spentByHighlight = highlightMatch(item.spentBy, [columnFilters.spentBy, searchQuery]);
      const categoryHighlight = highlightMatch(item.category, [columnFilters.category, searchQuery]);
      const amountHighlight = highlightMatch(item.amount, [columnFilters.amount, searchQuery]);
      const dateHighlight = highlightMatch(item.date, [columnFilters.date, searchQuery]);
      const fileHighlight = highlightMatch(item.file, [columnFilters.file, searchQuery]);

      return `
        <tr data-id="${item.id}">
          <!-- Record ID -->
          <td class="record-id-cell" data-col="recordId">
            <span class="record-id-badge">${recordIdHighlight}</span>
          </td>

          <!-- Spent By -->
          <td class="filterable-cell ${isSpentByActive ? 'cell-filter-active' : ''}" data-col="spentBy" data-val="${QrewUI.escapeHtml(item.spentBy)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.spentBy)}">
            <span class="cell-text-interactive" data-action="details" data-type="Member" data-key="${QrewUI.escapeHtml(item.spentBy)}" title="Click to view details modal">
              ${spentByHighlight}
            </span>
          </td>

          <!-- Category -->
          <td class="filterable-cell ${isCategoryActive ? 'cell-filter-active' : ''}" data-col="category" data-val="${QrewUI.escapeHtml(item.category)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.category)}">
            <span class="cell-text-interactive category-badge" data-action="details" data-type="Category" data-key="${QrewUI.escapeHtml(item.category)}" title="Click to view details modal">
              ${categoryHighlight}
            </span>
          </td>

          <!-- Amount -->
          <td data-col="amount" style="font-weight:700;font-family:var(--font-mono);font-size:13.5px;color:var(--color-text-primary);">
            ${amountHighlight}
          </td>

          <!-- Date -->
          <td data-col="date" style="color:var(--color-text-muted);font-size:13px;white-space:nowrap;">
            ${dateHighlight}
          </td>

          <!-- File / Project -->
          <td class="filterable-cell ${isFileActive ? 'cell-filter-active' : ''}" data-col="file" data-val="${QrewUI.escapeHtml(item.file)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.file)}">
            <span class="cell-text-interactive file-badge" data-action="details" data-type="File" data-key="${QrewUI.escapeHtml(item.file)}" title="Click to view details modal">
              ${fileHighlight}
            </span>
          </td>

          <!-- Edit / Archive / Unarchive Actions -->
          <td data-col="actions">
            <div class="ui-table-actions">
              <button class="btn-action-pill edit-btn" data-action="edit" data-id="${item.id}" title="Edit expense record">
                ${QrewUI.getIcon('edit')}
                <span>Edit</span>
              </button>
              ${item.archived ? `
                <button class="btn-action-pill unarchive-btn" data-action="unarchive" data-id="${item.id}" title="Restore to Active records">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
                  <span>Unarchive</span>
                </button>
              ` : `
                <button class="btn-action-pill archive-btn" data-action="archive" data-id="${item.id}" title="Archive expense record">
                  ${QrewUI.getIcon('trash')}
                  <span>Archive</span>
                </button>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach Cell Click Event (Cell Area vs Text Link)
    tbody.querySelectorAll('td.filterable-cell').forEach(td => {
      td.addEventListener('click', (e) => {
        // 1. Text Click -> Details Modal
        const textTarget = e.target.closest('.cell-text-interactive');
        if (textTarget) {
          e.stopPropagation();
          const key = textTarget.getAttribute('data-key');
          const type = textTarget.getAttribute('data-type');
          openDetailsModal(key, type);
          return;
        }

        // 2. Cell Area Click (outside the text field but inside the cell) -> Multi-cell filter
        const col = td.getAttribute('data-col');
        const val = td.getAttribute('data-val');
        if (!col || !val) return;

        if (activeCellFilters[col] === val) {
          // Toggle off this filter
          activeCellFilters[col] = null;
        } else {
          // Toggle on / set this filter
          activeCellFilters[col] = val;
        }
        renderTableRows();
      });
    });

    // Attach Edit & Archive / Unarchive Handlers
    tbody.querySelectorAll('button[data-action="edit"]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        openEditModal(id);
      };
    });

    tbody.querySelectorAll('button[data-action="archive"]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        archiveRecord(id);
      };
    });

    tbody.querySelectorAll('button[data-action="unarchive"]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        unarchiveRecord(id);
      };
    });
  };

  // MS Excel Column Resizing Handler (Independent Column Resizing)
  const setupExcelColumnResizing = () => {
    const table = document.getElementById('expense-data-table');
    if (!table) return;

    const headers = Array.from(table.querySelectorAll('thead th.resizable-th'));
    if (headers.length === 0) return;

    const defaultWidths = {
      recordId: 140,
      spentBy: 220,
      category: 170,
      amount: 135,
      date: 150,
      file: 190,
      actions: 170
    };

    // Helper to lock current widths of all columns so other columns never flex or shrink
    const lockAllColumnWidths = () => {
      let totalWidth = 0;
      headers.forEach(h => {
        const col = h.getAttribute('data-col');
        if (columnVisibility[col] === false) return;
        const w = savedColumnWidths[col] || Math.round(h.getBoundingClientRect().width) || defaultWidths[col] || 150;
        h.style.width = `${w}px`;
        h.style.minWidth = `${w}px`;
        h.style.maxWidth = `${w}px`;
        totalWidth += w;
      });
      table.style.width = `${totalWidth}px`;
      table.style.minWidth = '0';
    };

    // Lock widths once layout is rendered
    requestAnimationFrame(() => {
      lockAllColumnWidths();
    });

    headers.forEach((th) => {
      const resizer = th.querySelector('.col-resizer');
      if (!resizer) return;
      const col = th.getAttribute('data-col');

      let startX = 0;
      let startWidth = 0;
      let startTableWidth = 0;

      const onMouseDown = (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Ensure all columns have their exact current pixel widths locked
        lockAllColumnWidths();

        startX = e.pageX;
        startWidth = Math.round(th.getBoundingClientRect().width);
        startTableWidth = Math.round(table.getBoundingClientRect().width);

        resizer.classList.add('resizing');
        document.body.classList.add('is-resizing-col');

        const onMouseMove = (moveEvent) => {
          const diff = moveEvent.pageX - startX;
          const newWidth = Math.max(65, startWidth + diff);
          const delta = newWidth - startWidth;

          // Update ONLY this column's width constraints
          savedColumnWidths[col] = newWidth;
          th.style.width = `${newWidth}px`;
          th.style.minWidth = `${newWidth}px`;
          th.style.maxWidth = `${newWidth}px`;

          // Adjust total table width by the exact delta so other columns never change size
          table.style.width = `${startTableWidth + delta}px`;
        };

        const onMouseUp = () => {
          resizer.classList.remove('resizing');
          document.body.classList.remove('is-resizing-col');
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      };

      resizer.addEventListener('mousedown', onMouseDown);

      // Double-click to auto reset column width (like Excel)
      resizer.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const defW = defaultWidths[col] || 150;
        const curW = Math.round(th.getBoundingClientRect().width);
        const delta = defW - curW;

        savedColumnWidths[col] = defW;
        th.style.width = `${defW}px`;
        th.style.minWidth = `${defW}px`;
        th.style.maxWidth = `${defW}px`;

        const curTableW = Math.round(table.getBoundingClientRect().width);
        table.style.width = `${curTableW + delta}px`;
      });
    });
  };

  // Edit Record Modal
  const openEditModal = (id) => {
    const item = expenses.find(e => e.id === id);
    if (!item) return;

    QrewUI.openModal({
      title: 'Edit Expense Record',
      bodyHtml: `
        <form id="edit-expense-form" style="display:flex;flex-direction:column;gap:14px;">
          <div class="form-group">
            <label class="form-label">Spent By <span class="required">*</span></label>
            <input type="text" class="form-input" id="edit-spent-by" value="${QrewUI.escapeHtml(item.spentBy)}" required>
          </div>
          <div class="form-row-2col" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div class="form-group">
              <label class="form-label">Category <span class="required">*</span></label>
              <select class="form-input" id="edit-category">
                <option value="Office" ${item.category === 'Office' ? 'selected' : ''}>Office</option>
                <option value="MMD" ${item.category === 'MMD' ? 'selected' : ''}>MMD</option>
                <option value="Levy Fund" ${item.category === 'Levy Fund' ? 'selected' : ''}>Levy Fund</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Amount <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-amount" value="${QrewUI.escapeHtml(item.amount)}" required>
            </div>
          </div>
          <div class="form-row-2col" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div class="form-group">
              <label class="form-label">Date <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-date" value="${QrewUI.escapeHtml(item.date)}" required>
            </div>
            <div class="form-group">
              <label class="form-label">File / Project <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-file" value="${QrewUI.escapeHtml(item.file)}" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description / Notes</label>
            <input type="text" class="form-input" id="edit-desc" value="${QrewUI.escapeHtml(item.description)}">
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-secondary" onclick="QrewUI.closeModal()">Cancel</button>
        <button class="btn btn-primary" id="btn-save-expense">Save Changes</button>
      `,
      onOpen: (modalEl) => {
        const saveBtn = modalEl.querySelector('#btn-save-expense');
        if (saveBtn) {
          saveBtn.onclick = () => {
            item.spentBy = modalEl.querySelector('#edit-spent-by').value.trim() || item.spentBy;
            item.category = modalEl.querySelector('#edit-category').value;
            item.amount = modalEl.querySelector('#edit-amount').value.trim() || item.amount;
            const parsedNum = parseFloat(item.amount.replace(/[^0-9.]/g, ''));
            if (!isNaN(parsedNum)) item.numericAmount = parsedNum;
            item.date = modalEl.querySelector('#edit-date').value.trim() || item.date;
            item.file = modalEl.querySelector('#edit-file').value.trim() || item.file;
            item.description = modalEl.querySelector('#edit-desc').value.trim() || '-';

            QrewUI.closeModal();
            renderTableRows();
            QrewUI.showToast(`Record updated for ${item.category} (${item.amount})`, 'success');
          };
        }
      }
    });
  };

  // Archive Record Handler
  const archiveRecord = (id) => {
    const item = expenses.find(e => e.id === id);
    if (!item) return;

    QrewUI.confirmDialog({
      title: 'Archive Record?',
      message: `Are you sure you want to archive record ${item.recordId} (${item.spentBy} - ${item.amount})?`,
      confirmText: 'Archive Record',
      danger: true,
      onConfirm: () => {
        item.archived = true;
        renderTableRows();
        QrewUI.showToast(`Record ${item.recordId} moved to Archived`, 'info');
      }
    });
  };

  // Unarchive Record Handler (Restores record to Active Records)
  const unarchiveRecord = (id) => {
    const item = expenses.find(e => e.id === id);
    if (!item) return;

    item.archived = false;
    renderTableRows();
    QrewUI.showToast(`Record ${item.recordId} restored to Active Records`, 'success');
  };

  // Register Interface
  Qrew.registerInterface({
    id: 'ui-components',
    brandHome: 'platform',

    getDomainBadge: ({ view }) => {
      const subPath = view ? `/${view}` : '';
      return {
        text: `app.qrew.com/ui-components${subPath}`,
        dotColor: 'var(--panel-accent)'
      };
    },

    getSidebarConfig: ({ view }) => {
      return {
        logoText: 'Q',
        logoBg: 'var(--panel-accent, var(--color-accent))',
        brandName: 'Qrew',
        brandBadge: 'UI Components',
        brandTitle: 'Go to Platform Landing Page (qrew.com)',
        picker: null,
        navHtml: `
          <div class="nav-section">
            <a class="nav-item ${view === 'table' || !view ? 'active' : ''}" href="#ui-components/table">
              <span class="nav-icon">${QrewUI.getIcon('table')}</span>
              <span class="nav-label">Table</span>
            </a>
          </div>
        `,
        footerHtml: ''
      };
    },

    render: (view) => {
      if (!Qrew.dom.mainContent) return;

      if (view === 'table' || !view) {
        Qrew.dom.mainContent.innerHTML = `
          <div class="ui-table-container">
            <!-- Header with Title & Segmented Control matching user uploaded image -->
            <div class="ui-table-header">
              <div class="page-title-group">
                <h1 class="ui-table-title">
                  <span>Table</span>
                </h1>
              </div>

              <!-- Segmented Control (Active Records / Archived Tabs - Matching Image) -->
              <div class="ui-segmented-control" role="tablist">
                <button class="segmented-control-btn ${currentTab === 'active' ? 'active' : ''}" data-tab="active" id="tab-btn-active" title="View Active Records">
                  <span>Active Records</span>
                  <span class="segmented-badge" id="badge-active-count">${expenses.filter(e => !e.archived).length}</span>
                </button>
                <button class="segmented-control-btn ${currentTab === 'archived' ? 'active' : ''}" data-tab="archived" id="tab-btn-archived" title="View Archived Records">
                  <span>Archived</span>
                  <span class="segmented-badge" id="badge-archived-count">${expenses.filter(e => e.archived).length}</span>
                </button>
              </div>
            </div>

            <!-- Toolbar: Search Input, Stats Badge, and View Columns Button (Right Corner) -->
            <div class="ui-table-toolbar">
              <div class="ui-toolbar-left">
                <div class="ui-search-wrap">
                  <span class="ui-search-icon">${QrewUI.getIcon('search')}</span>
                  <input
                    type="text"
                    id="expense-table-search"
                    class="ui-search-input"
                    placeholder="Search records across all fields..."
                    value="${QrewUI.escapeHtml(searchQuery)}"
                    autocomplete="off"
                  >
                </div>
                <div class="ui-table-meta-badge" id="ui-table-badge">
                  Showing ${expenses.filter(e => !e.archived).length} records
                </div>
                <button class="btn btn-secondary btn-sm" id="btn-reset-filters" style="display:none;padding:3px 10px;font-size:12px;">
                  Reset Filters ✕
                </button>
              </div>

              <!-- Top Right Corner: View Button -->
              <div class="ui-toolbar-right">
                <div class="ui-view-dropdown-wrap">
                  <button class="btn-view-toggle" id="btn-view-toggle" aria-expanded="false" title="Customize Columns">
                    <svg class="view-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="21" y1="4" x2="14" y2="4"/>
                      <line x1="10" y1="4" x2="3" y2="4"/>
                      <line x1="21" y1="12" x2="12" y2="12"/>
                      <line x1="8" y1="12" x2="3" y2="12"/>
                      <line x1="21" y1="20" x2="16" y2="20"/>
                      <line x1="12" y1="20" x2="3" y2="20"/>
                      <line x1="14" y1="1" x2="14" y2="7"/>
                      <line x1="8" y1="9" x2="8" y2="15"/>
                      <line x1="16" y1="17" x2="16" y2="23"/>
                    </svg>
                    <span>View</span>
                  </button>
                  <div class="ui-view-menu" id="ui-view-menu">
                    <!-- Column checklist rendered dynamically -->
                  </div>
                </div>
              </div>
            </div>

            <!-- Modern Data Table with Excel Column Resizing -->
            <div class="ui-data-table-wrapper">
              <table class="ui-data-table" id="expense-data-table">
                <thead>
                  <tr>
                    <!-- Record ID Column -->
                    <th class="resizable-th" data-col="recordId" style="width: 140px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Record ID</span>
                        <div class="th-search-container ${columnFilters.recordId ? 'has-active-filter' : ''}" data-col="recordId">
                          <button class="th-search-btn ${columnFilters.recordId ? 'has-filter' : ''}" data-col="recordId" title="Search Record ID">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                          </button>
                          <div class="th-search-input-wrap">
                            <input type="text" class="th-search-input" placeholder="Search ID..." data-col="recordId" value="${QrewUI.escapeHtml(columnFilters.recordId)}" autocomplete="off">
                            <button class="th-search-clear-btn" data-col="recordId" title="Clear">✕</button>
                          </div>
                        </div>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <!-- Spent By Column -->
                    <th class="resizable-th" data-col="spentBy" style="width: 220px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Spent By</span>
                        <div class="th-search-container ${columnFilters.spentBy ? 'has-active-filter' : ''}" data-col="spentBy">
                          <button class="th-search-btn ${columnFilters.spentBy ? 'has-filter' : ''}" data-col="spentBy" title="Search Spent By">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                          </button>
                          <div class="th-search-input-wrap">
                            <input type="text" class="th-search-input" placeholder="Search..." data-col="spentBy" value="${QrewUI.escapeHtml(columnFilters.spentBy)}" autocomplete="off">
                            <button class="th-search-clear-btn" data-col="spentBy" title="Clear">✕</button>
                          </div>
                        </div>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <!-- Category Column -->
                    <th class="resizable-th" data-col="category" style="width: 170px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Category</span>
                        <div class="th-search-container ${columnFilters.category ? 'has-active-filter' : ''}" data-col="category">
                          <button class="th-search-btn ${columnFilters.category ? 'has-filter' : ''}" data-col="category" title="Search Category">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                          </button>
                          <div class="th-search-input-wrap">
                            <input type="text" class="th-search-input" placeholder="Search..." data-col="category" value="${QrewUI.escapeHtml(columnFilters.category)}" autocomplete="off">
                            <button class="th-search-clear-btn" data-col="category" title="Clear">✕</button>
                          </div>
                        </div>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <!-- Amount Column -->
                    <th class="resizable-th" data-col="amount" style="width: 135px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Amount</span>
                        <div class="th-search-container ${columnFilters.amount ? 'has-active-filter' : ''}" data-col="amount">
                          <button class="th-search-btn ${columnFilters.amount ? 'has-filter' : ''}" data-col="amount" title="Search Amount">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                          </button>
                          <div class="th-search-input-wrap">
                            <input type="text" class="th-search-input" placeholder="Search..." data-col="amount" value="${QrewUI.escapeHtml(columnFilters.amount)}" autocomplete="off">
                            <button class="th-search-clear-btn" data-col="amount" title="Clear">✕</button>
                          </div>
                        </div>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <!-- Date Column -->
                    <th class="resizable-th" data-col="date" style="width: 150px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Date</span>
                        <div class="th-search-container ${columnFilters.date ? 'has-active-filter' : ''}" data-col="date">
                          <button class="th-search-btn ${columnFilters.date ? 'has-filter' : ''}" data-col="date" title="Search Date">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                          </button>
                          <div class="th-search-input-wrap">
                            <input type="text" class="th-search-input" placeholder="Search..." data-col="date" value="${QrewUI.escapeHtml(columnFilters.date)}" autocomplete="off">
                            <button class="th-search-clear-btn" data-col="date" title="Clear">✕</button>
                          </div>
                        </div>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <!-- File / Project Column -->
                    <th class="resizable-th" data-col="file" style="width: 190px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">File / Project</span>
                        <div class="th-search-container ${columnFilters.file ? 'has-active-filter' : ''}" data-col="file">
                          <button class="th-search-btn ${columnFilters.file ? 'has-filter' : ''}" data-col="file" title="Search File">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                          </button>
                          <div class="th-search-input-wrap">
                            <input type="text" class="th-search-input" placeholder="Search..." data-col="file" value="${QrewUI.escapeHtml(columnFilters.file)}" autocomplete="off">
                            <button class="th-search-clear-btn" data-col="file" title="Clear">✕</button>
                          </div>
                        </div>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <!-- Actions Column -->
                    <th class="resizable-th" data-col="actions" style="width: 170px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Action</span>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>
                  </tr>
                </thead>
                <tbody id="expense-table-body">
                  <!-- Rendered dynamically -->
                </tbody>
              </table>
            </div>
          </div>
        `;

        // Search Input Event
        const searchInput = document.getElementById('expense-table-search');
        if (searchInput) {
          searchInput.oninput = (e) => {
            searchQuery = e.target.value;
            renderTableRows();
          };
        }

        // Tab Switching Events
        const activeTabBtn = document.getElementById('tab-btn-active');
        const archivedTabBtn = document.getElementById('tab-btn-archived');
        if (activeTabBtn) activeTabBtn.onclick = () => switchTab('active');
        if (archivedTabBtn) archivedTabBtn.onclick = () => switchTab('archived');

        renderTableRows();
        setupExcelColumnResizing();
        setupHeaderSearch();
        setupViewDropdown();
        applyColumnVisibility();
      } else {
        Qrew.renderBlankTitledPage(view);
      }
    }
  });
})();
