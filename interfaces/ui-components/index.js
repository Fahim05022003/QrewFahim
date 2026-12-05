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
    },
    {
      id: 'exp_09',
      recordId: 'REC-009',
      spentBy: 'Sakib',
      category: '-',
      amount: '$95.00',
      numericAmount: 95.00,
      date: 'Nov 15, 2026',
      file: '-',
      description: 'pending invoice',
      archived: false
    },
    {
      id: 'exp_10',
      recordId: 'REC-010',
      spentBy: '-',
      category: 'Office',
      amount: '$60.00',
      numericAmount: 60.00,
      date: 'Nov 14, 2026',
      file: 'file1',
      description: 'miscellaneous',
      archived: false
    }
  ];

  let searchQuery = '';
  // Multi-cell Compound Filter State (filters records matching ALL active cell values)
  // Multi-cell Compound Filter State
  let activeCellFilters = {
    recordId: null,
    spentBy: null,
    category: null,
    amount: null,
    date: null,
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

  // Empty Data Filters (true = filter to show ONLY empty/blank/- records in this column)
  let emptyFilters = {
    recordId: false,
    spentBy: false,
    category: false,
    amount: false,
    date: false,
    file: false
  };

  let openHeaderSearch = {
    recordId: false,
    spentBy: false,
    category: false,
    amount: false,
    date: false,
    file: false
  };

  const isEmptyValue = (val) => {
    if (val === null || val === undefined) return true;
    const str = String(val).trim();
    return str === '' || str === '-' || str === '—' || str === 'N/A' || str === 'None';
  };

  // Compact 1-Row-Per-Column Sort Options
  const SORT_ROW_GROUPS = [
    {
      col: 'date',
      label: 'Date',
      buttons: [
        { id: 'date-desc', col: 'date', dir: 'desc', btnLabel: 'Newest', fullLabel: 'Date (Newest)' },
        { id: 'date-asc', col: 'date', dir: 'asc', btnLabel: 'Oldest', fullLabel: 'Date (Oldest)' }
      ]
    },
    {
      col: 'spentBy',
      label: 'Spent By',
      buttons: [
        { id: 'spentBy-asc', col: 'spentBy', dir: 'asc', btnLabel: 'A-Z', fullLabel: 'Spent By (A-Z)' },
        { id: 'spentBy-desc', col: 'spentBy', dir: 'desc', btnLabel: 'Z-A', fullLabel: 'Spent By (Z-A)' }
      ]
    },
    {
      col: 'category',
      label: 'Category',
      buttons: [
        { id: 'category-asc', col: 'category', dir: 'asc', btnLabel: 'A-Z', fullLabel: 'Category (A-Z)' },
        { id: 'category-desc', col: 'category', dir: 'desc', btnLabel: 'Z-A', fullLabel: 'Category (Z-A)' }
      ]
    },
    {
      col: 'amount',
      label: 'Amount',
      buttons: [
        { id: 'amount-asc', col: 'amount', dir: 'asc', btnLabel: 'Lowest', fullLabel: 'Amount (Lowest)' },
        { id: 'amount-desc', col: 'amount', dir: 'desc', btnLabel: 'Highest', fullLabel: 'Amount (Highest)' }
      ]
    },
    {
      col: 'file',
      label: 'File / Project',
      buttons: [
        { id: 'file-asc', col: 'file', dir: 'asc', btnLabel: 'A-Z', fullLabel: 'File / Project (A-Z)' },
        { id: 'file-desc', col: 'file', dir: 'desc', btnLabel: 'Z-A', fullLabel: 'File / Project (Z-A)' }
      ]
    },
    {
      col: 'recordId',
      label: 'File ID',
      buttons: [
        { id: 'recordId-asc', col: 'recordId', dir: 'asc', btnLabel: 'Asc (default)', fullLabel: 'File ID (Asc) (default)' },
        { id: 'recordId-desc', col: 'recordId', dir: 'desc', btnLabel: 'Desc', fullLabel: 'File ID (Desc)' }
      ]
    }
  ];

  const SEARCH_MENU_COLS = new Set(['spentBy', 'category', 'file']);

  let sortConfig = { id: 'recordId-asc', col: 'recordId', dir: 'asc', label: 'File ID (Asc) (default)' };
  let currentTab = 'active'; // 'active' | 'archived'

  // Column definitions for the Table View
  const TABLE_COLUMNS = [
    { id: 'recordId', label: 'File ID' },
    { id: 'spentBy', label: 'Spent By' },
    { id: 'category', label: 'Category' },
    { id: 'amount', label: 'Amount' },
    { id: 'date', label: 'Date' },
    { id: 'file', label: 'File / Project' },
    { id: 'actions', label: 'Action' }
  ];

  let columnOrder = TABLE_COLUMNS.map(c => c.id);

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

  // Generate HTML for each column header's tools (Search, Empty filter, Sort)
  const renderThTools = (colKey, colName) => {
    const isSearchActive = Boolean(columnFilters[colKey]);
    const isOpenSearch = Boolean(openHeaderSearch[colKey] || isSearchActive);
    const isEmptyActive = Boolean(emptyFilters[colKey]);
    const isSortActive = Boolean(sortConfig && sortConfig.col === colKey);

    return `
      <div class="th-tools-group ${isOpenSearch ? 'has-open-search' : ''}">
        <!-- Search Tool -->
        <div class="th-search-container ${isSearchActive ? 'has-active-filter ' : ''}${isOpenSearch ? 'is-open' : ''}" data-col="${colKey}">
          <button class="th-tool-btn th-search-btn ${isSearchActive ? 'has-filter' : ''}" data-col="${colKey}" title="Search ${colName}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
          <div class="th-search-input-wrap">
            <input type="text" class="th-search-input" placeholder="Search..." data-col="${colKey}" value="${QrewUI.escapeHtml(columnFilters[colKey] || '')}" autocomplete="off">
            <button class="th-search-clear-btn" data-col="${colKey}" title="Clear">✕</button>
          </div>
        </div>

        <!-- Empty Filter Tool -->
        <button class="th-tool-btn th-empty-btn ${isEmptyActive ? 'is-active has-filter' : ''}" data-col="${colKey}" title="Filter empty records in ${colName}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
          </svg>
        </button>

        <!-- Sort Tool -->
        <button class="th-tool-btn th-sort-btn ${isSortActive ? 'is-active has-filter' : ''}" data-col="${colKey}" title="Sort by ${colName}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 16 4 4 4-4"/>
            <path d="M7 20V4"/>
            <path d="m21 8-4-4-4 4"/>
            <path d="M17 4v16"/>
          </svg>
        </button>
      </div>
    `;
  };

  // Open Floating Sort Menu
  let sortMenuAnchor = null;
  let colFilterMenuCol = null;

  const closeColFilterMenu = () => {
    const menu = document.getElementById('ui-col-filter-menu');
    if (menu) {
      menu.classList.remove('is-open');
    }
    colFilterMenuCol = null;
  };

  const getColFilterOptions = (colKey) => {
    if (!colKey) return [];
    const seen = new Set();
    expenses.forEach(item => {
      if (currentTab === 'active' && item.archived) return;
      if (currentTab === 'archived' && !item.archived) return;
      const val = String(item[colKey] || '').trim();
      if (!val || val === '-') return;
      seen.add(val);
    });
    const rawQuery = (columnFilters[colKey] || '').trim();
    const isExactActive = activeCellFilters[colKey] && rawQuery === activeCellFilters[colKey];
    const filterQ = isExactActive ? '' : rawQuery.toLowerCase();
    return Array.from(seen)
      .filter(v => !filterQ || v.toLowerCase().includes(filterQ))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  };

  const renderColFilterMenuItems = (colKey) => {
    const menu = document.getElementById('ui-col-filter-menu');
    if (!menu || !colKey) return;
    const colDef = TABLE_COLUMNS.find(c => c.id === colKey);
    const items = getColFilterOptions(colKey);
    const currentSelected = activeCellFilters[colKey] || (columnFilters[colKey] || '').trim();

    let html = `<div class="col-filter-menu-header">Filter ${QrewUI.escapeHtml(colDef ? colDef.label : colKey)}</div>`;
    if (items.length === 0) {
      html += `<div class="col-filter-menu-empty">No matching items</div>`;
    } else {
      html += items.map(val => {
        const isSelected = currentSelected && currentSelected.toLowerCase() === val.toLowerCase();
        return `
          <div class="sort-menu-item ${isSelected ? 'is-active' : ''}" data-val="${QrewUI.escapeHtml(val)}">
            <span class="sort-item-label">${QrewUI.escapeHtml(val)}</span>
            <span class="sort-item-check">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </span>
          </div>
        `;
      }).join('');
    }
    menu.innerHTML = html;

    menu.querySelectorAll('.sort-menu-item').forEach(item => {
      item.onclick = (e) => {
        e.stopPropagation();
        const val = item.getAttribute('data-val');
        if (!val) return;
        const thSearchContainer = document.querySelector(`.th-search-container[data-col="${colKey}"]`);
        const input = thSearchContainer ? thSearchContainer.querySelector('.th-search-input') : null;
        const btn = thSearchContainer ? thSearchContainer.querySelector('.th-search-btn') : null;
        const group = thSearchContainer ? thSearchContainer.closest('.th-tools-group') : null;

        if (activeCellFilters[colKey] === val || columnFilters[colKey] === val) {
          activeCellFilters[colKey] = null;
          columnFilters[colKey] = '';
          openHeaderSearch[colKey] = false;
          if (input) input.value = '';
          if (thSearchContainer) thSearchContainer.classList.remove('is-open', 'has-active-filter');
          if (btn) btn.classList.remove('has-filter');
          if (group) group.classList.remove('has-open-search');
        } else {
          activeCellFilters[colKey] = val;
          columnFilters[colKey] = val;
          openHeaderSearch[colKey] = true;
          if (input) input.value = val;
          if (thSearchContainer) thSearchContainer.classList.add('is-open', 'has-active-filter');
          if (btn) btn.classList.add('has-filter');
          if (group) group.classList.add('has-open-search');
        }
        closeColFilterMenu();
        renderTableRows();
      };
    });
  };

  const closeViewMenu = () => {
    const viewMenu = document.getElementById('ui-view-menu');
    const viewBtn = document.getElementById('btn-view-toggle');
    if (viewMenu) viewMenu.classList.remove('is-open');
    if (viewBtn) {
      viewBtn.classList.remove('is-active');
      viewBtn.setAttribute('aria-expanded', 'false');
    }
  };

  const openColFilterMenu = (colKey, anchorEl) => {
    closeSortMenu();
    closeViewMenu();

    let menu = document.getElementById('ui-col-filter-menu');
    if (!menu) {
      menu = document.createElement('div');
      menu.id = 'ui-col-filter-menu';
      menu.className = 'ui-sort-menu ui-col-filter-menu';
      document.body.appendChild(menu);
    } else if (menu.parentElement !== document.body) {
      document.body.appendChild(menu);
    }

    colFilterMenuCol = colKey;
    renderColFilterMenuItems(colKey);

    menu.classList.add('is-open');
    const thEl = (anchorEl && anchorEl.closest('th')) || anchorEl;
    const rect = thEl.getBoundingClientRect();
    const menuWidth = Math.max(195, Math.min(240, Math.round(rect.width) + 20));
    const spaceBelow = window.innerHeight - rect.bottom;

    menu.style.position = 'fixed';
    menu.style.zIndex = '999999';
    menu.style.minWidth = `${menuWidth}px`;

    if (spaceBelow < 240 && rect.top > spaceBelow) {
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 6)}px`;
    } else {
      menu.style.top = `${rect.bottom + 6}px`;
      menu.style.bottom = 'auto';
    }

    if (rect.left + menuWidth > window.innerWidth - 12) {
      menu.style.left = 'auto';
      menu.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
    } else {
      menu.style.left = `${Math.max(12, rect.left)}px`;
      menu.style.right = 'auto';
    }
  };

  const openSortMenu = (anchorEl, focusCol) => {
    closeColFilterMenu();
    closeViewMenu();
    let menu = document.getElementById('ui-sort-menu');
    if (!menu) {
      menu = document.createElement('div');
      menu.id = 'ui-sort-menu';
      menu.className = 'ui-sort-menu';
      document.body.appendChild(menu);
    } else if (menu.parentElement !== document.body) {
      document.body.appendChild(menu);
    }

    if (menu.classList.contains('is-open') && sortMenuAnchor === anchorEl) {
      closeSortMenu();
      return;
    }

    sortMenuAnchor = anchorEl;

    let groups = [...SORT_ROW_GROUPS];
    if (focusCol) {
      const colGroups = groups.filter(g => g.col === focusCol);
      const otherGroups = groups.filter(g => g.col !== focusCol);
      groups = [
        ...colGroups,
        { isDivider: true },
        ...otherGroups
      ];
    }

    menu.innerHTML = groups.map(group => {
      if (group.isDivider) {
        return `<div class="sort-menu-divider"></div>`;
      }
      const isRowActive = sortConfig && sortConfig.col === group.col;
      return `
        <div class="sort-menu-row ${isRowActive ? 'is-active' : ''}" data-col="${group.col}">
          <span class="sort-row-label">${QrewUI.escapeHtml(group.label)}</span>
          <div class="sort-row-actions">
            ${group.buttons.map(btn => {
              const isSelected = sortConfig && sortConfig.id === btn.id;
              return `
                <button type="button" class="sort-dir-btn ${isSelected ? 'is-active' : ''}" data-id="${btn.id}" data-col="${btn.col}" data-dir="${btn.dir}" data-label="${QrewUI.escapeHtml(btn.fullLabel)}">
                  ${QrewUI.escapeHtml(btn.btnLabel)}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    menu.querySelectorAll('.sort-dir-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const col = btn.getAttribute('data-col');
        const dir = btn.getAttribute('data-dir');
        const label = btn.getAttribute('data-label');

        sortConfig = { id, col, dir, label };
        updateSortUi();
        closeSortMenu();
        renderTableRows();
      };
    });

    // Precise Viewport-relative (Fixed) Positioning
    menu.classList.add('is-open');
    anchorEl.classList.add('is-active');

    const rect = anchorEl.getBoundingClientRect();
    const menuWidth = 312;
    const spaceBelow = window.innerHeight - rect.bottom;

    menu.style.position = 'fixed';
    menu.style.zIndex = '999999';

    if (spaceBelow < 240 && rect.top > spaceBelow) {
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 6)}px`;
    } else {
      menu.style.top = `${rect.bottom + 6}px`;
      menu.style.bottom = 'auto';
    }

    if (rect.left + menuWidth > window.innerWidth - 12) {
      menu.style.left = 'auto';
      menu.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
    } else {
      menu.style.left = `${Math.max(12, rect.left)}px`;
      menu.style.right = 'auto';
    }
  };

  const closeSortMenu = () => {
    const menu = document.getElementById('ui-sort-menu');
    if (menu) {
      menu.classList.remove('is-open');
    }
    if (sortMenuAnchor) {
      sortMenuAnchor.classList.remove('is-active');
      sortMenuAnchor = null;
    }
  };

  document.addEventListener('click', (e) => {
    const sortMenu = document.getElementById('ui-sort-menu');
    if (sortMenu && sortMenu.classList.contains('is-open')) {
      if (!sortMenu.contains(e.target) && (!sortMenuAnchor || !sortMenuAnchor.contains(e.target))) {
        closeSortMenu();
      }
    }
    const filterMenu = document.getElementById('ui-col-filter-menu');
    if (filterMenu && filterMenu.classList.contains('is-open')) {
      const activeSearchContainer = colFilterMenuCol
        ? document.querySelector(`.th-search-container[data-col="${colFilterMenuCol}"]`)
        : null;
      if (!filterMenu.contains(e.target) && (!activeSearchContainer || !activeSearchContainer.contains(e.target))) {
        closeColFilterMenu();
      }
    }
  });

  window.addEventListener('scroll', () => {
    const sortMenu = document.getElementById('ui-sort-menu');
    if (sortMenu && sortMenu.classList.contains('is-open')) {
      closeSortMenu();
    }
    const filterMenu = document.getElementById('ui-col-filter-menu');
    if (filterMenu && filterMenu.classList.contains('is-open')) {
      closeColFilterMenu();
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    const sortMenu = document.getElementById('ui-sort-menu');
    if (sortMenu && sortMenu.classList.contains('is-open')) {
      closeSortMenu();
    }
    const filterMenu = document.getElementById('ui-col-filter-menu');
    if (filterMenu && filterMenu.classList.contains('is-open')) {
      closeColFilterMenu();
    }
    if (typeof syncTableLayoutWidths === 'function') {
      syncTableLayoutWidths();
    }
  });

  const updateSortUi = () => {
    const labelEl = document.getElementById('current-sort-label');
    if (labelEl) {
      labelEl.textContent = sortConfig ? sortConfig.label : 'File ID (Asc) (default)';
    }

    document.querySelectorAll('.th-sort-btn').forEach(btn => {
      const col = btn.getAttribute('data-col');
      const isSorted = Boolean(sortConfig && sortConfig.col === col);
      btn.classList.toggle('is-active', isSorted);
      btn.classList.toggle('has-filter', isSorted);
      if (isSorted) {
        btn.setAttribute('title', `Sorted by ${col} (${sortConfig.dir.toUpperCase()})`);
        btn.innerHTML = sortConfig.dir === 'asc' ? `
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m6 9 6-6 6 6"/>
            <path d="M12 3v18"/>
          </svg>
        ` : `
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m6 15 6 6 6-6"/>
            <path d="M12 3v18"/>
          </svg>
        `;
      } else {
        btn.setAttribute('title', `Sort by ${col}`);
        btn.innerHTML = `
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 16 4 4 4-4"/>
            <path d="M7 20V4"/>
            <path d="m21 8-4-4-4 4"/>
            <path d="M17 4v16"/>
          </svg>
        `;
      }
    });
  };

  // Header Actions Setup (Search, Empty filter, Column Sort)
  const setupHeaderActions = () => {
    const table = document.getElementById('expense-data-table');
    if (!table) return;

    // 1. Search Inputs & Toggles
    table.querySelectorAll('.th-search-container').forEach(container => {
      const col = container.getAttribute('data-col');
      const btn = container.querySelector('.th-search-btn');
      const input = container.querySelector('.th-search-input');
      const clearBtn = container.querySelector('.th-search-clear-btn');
      const group = container.closest('.th-tools-group');

      if (!btn || !input) return;

      btn.onclick = (e) => {
        e.stopPropagation();
        const isOpen = container.classList.contains('is-open');
        if (isOpen) {
          if (!input.value.trim()) {
            openHeaderSearch[col] = false;
            container.classList.remove('is-open');
            if (group) group.classList.remove('has-open-search');
            if (colFilterMenuCol === col) closeColFilterMenu();
          } else {
            if (SEARCH_MENU_COLS.has(col)) {
              openColFilterMenu(col, btn);
            }
            input.focus();
          }
        } else {
          openHeaderSearch[col] = true;
          container.classList.add('is-open');
          if (group) group.classList.add('has-open-search');
          if (SEARCH_MENU_COLS.has(col)) {
            openColFilterMenu(col, btn);
          }
          setTimeout(() => input.focus(), 50);
        }
      };

      input.onclick = (e) => {
        e.stopPropagation();
        if (SEARCH_MENU_COLS.has(col)) {
          openColFilterMenu(col, input);
        }
      };

      input.onfocus = () => {
        if (SEARCH_MENU_COLS.has(col)) {
          openColFilterMenu(col, input);
        }
      };

      input.oninput = (e) => {
        columnFilters[col] = e.target.value;
        activeCellFilters[col] = null;
        if (e.target.value.trim()) {
          btn.classList.add('has-filter');
          container.classList.add('has-active-filter');
        } else {
          btn.classList.remove('has-filter');
          container.classList.remove('has-active-filter');
        }
        if (group) {
          group.classList.add('has-open-search');
        }
        if (SEARCH_MENU_COLS.has(col)) {
          openColFilterMenu(col, input);
        }
        renderTableRows();
      };

      input.onkeydown = (e) => {
        if (e.key === 'Escape') {
          if (!input.value.trim()) {
            openHeaderSearch[col] = false;
            container.classList.remove('is-open');
            if (group) group.classList.remove('has-open-search');
          } else {
            input.value = '';
            columnFilters[col] = '';
            activeCellFilters[col] = null;
            openHeaderSearch[col] = false;
            btn.classList.remove('has-filter');
            container.classList.remove('has-active-filter');
            container.classList.remove('is-open');
            if (group) group.classList.remove('has-open-search');
            renderTableRows();
          }
          if (colFilterMenuCol === col) closeColFilterMenu();
        }
      };

      if (clearBtn) {
        clearBtn.onclick = (e) => {
          e.stopPropagation();
          input.value = '';
          columnFilters[col] = '';
          activeCellFilters[col] = null;
          openHeaderSearch[col] = false;
          btn.classList.remove('has-filter');
          container.classList.remove('has-active-filter');
          container.classList.remove('is-open');
          if (group) group.classList.remove('has-open-search');
          if (colFilterMenuCol === col) closeColFilterMenu();
          renderTableRows();
        };
      }
    });

    // 2. Empty Filter Buttons
    table.querySelectorAll('.th-empty-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const col = btn.getAttribute('data-col');
        if (!col) return;
        emptyFilters[col] = !emptyFilters[col];
        btn.classList.toggle('is-active', emptyFilters[col]);
        btn.classList.toggle('has-filter', emptyFilters[col]);
        renderTableRows();
        QrewUI.showToast(
          emptyFilters[col]
            ? `Showing only empty/missing records for ${col}`
            : `Cleared empty filter for ${col}`,
          'info'
        );
      };
    });

    // 3. Header Sort Buttons & Title Click
    table.querySelectorAll('.th-sort-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const col = btn.getAttribute('data-col');
        if (!col) return;
        openSortMenu(btn, col);
      };
    });

    table.querySelectorAll('.resizable-th').forEach(th => {
      const col = th.getAttribute('data-col');
      if (!col || col === 'actions') return;
      const title = th.querySelector('.th-title-text');
      if (title) {
        title.style.cursor = 'pointer';
        title.setAttribute('title', `Click to sort by ${title.textContent.trim()}`);
        title.onclick = (e) => {
          e.stopPropagation();
          const btn = th.querySelector('.th-sort-btn');
          openSortMenu(btn || title, col);
        };
      }
    });

    // Close empty search inputs when clicking outside
    if (!document._uiHeaderOutsideClickBound) {
      document._uiHeaderOutsideClickBound = true;
      document.addEventListener('click', (e) => {
        const activeTable = document.getElementById('expense-data-table');
        if (!activeTable) return;
        const filterMenu = document.getElementById('ui-col-filter-menu');
        activeTable.querySelectorAll('.th-search-container.is-open').forEach(container => {
          const col = container.getAttribute('data-col');
          const insideFilterMenu = filterMenu && filterMenu.contains(e.target) && colFilterMenuCol === col;
          if (!container.contains(e.target) && !insideFilterMenu) {
            const input = container.querySelector('.th-search-input');
            if (input && !input.value.trim()) {
              openHeaderSearch[col] = false;
              container.classList.remove('is-open');
              const group = container.closest('.th-tools-group');
              if (group) group.classList.remove('has-open-search');
            }
          }
        });
      });
    }
  };

  // Setup Toolbar Sort By Dropdown
  const setupSortByDropdown = () => {
    const btn = document.getElementById('btn-sort-toggle');
    if (!btn) return;

    btn.onclick = (e) => {
      e.stopPropagation();
      openSortMenu(btn, null);
    };
  };

  // Sync Table Widths so shrinking columns expands ONLY Action column with no empty gap
  const syncTableLayoutWidths = () => {
    const table = document.getElementById('expense-data-table');
    if (!table) return;
    const wrapper = table.closest('.ui-data-table-wrapper');
    const wrapperWidth = wrapper ? wrapper.clientWidth : 0;

    let otherSum = 0;
    columnOrder.forEach(col => {
      if (col === 'actions' || columnVisibility[col] === false) return;
      otherSum += (savedColumnWidths[col] || 150);
    });

    const baseActionsW = savedColumnWidths.actions || 170;
    const effectiveActionsW = columnVisibility.actions !== false
      ? (wrapperWidth > 0 ? Math.max(baseActionsW, wrapperWidth - otherSum) : baseActionsW)
      : 0;
    const isActionsExpanded = Boolean(
      columnVisibility.actions !== false && wrapperWidth > 0 && (wrapperWidth - otherSum) > baseActionsW + 1
    );

    table.querySelectorAll('thead th.resizable-th').forEach(th => {
      const col = th.getAttribute('data-col');
      if (columnVisibility[col] === false) return;
      const w = col === 'actions' ? effectiveActionsW : (savedColumnWidths[col] || 150);
      th.style.width = `${w}px`;
      th.style.minWidth = `${w}px`;
      th.style.maxWidth = `${w}px`;
      th.classList.toggle('is-narrow-col', w < 175);
      if (col === 'actions') {
        th.classList.toggle('is-actions-expanded', isActionsExpanded);
      }
    });

    table.querySelectorAll('tbody td[data-col="actions"]').forEach(td => {
      td.classList.toggle('is-actions-expanded', isActionsExpanded);
    });

    const totalWidth = otherSum + effectiveActionsW;
    if (totalWidth > 0) {
      table.style.width = `${totalWidth}px`;
      table.style.minWidth = '0';
    }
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

    syncTableLayoutWidths();
  };

  // Smooth Pointer Drag-and-Drop Reorder & Render View Column Dropdown Items
  let justDraggedViewCol = false;

  const renderViewMenu = () => {
    const menu = document.getElementById('ui-view-menu');
    if (!menu) return;

    const orderedCols = columnOrder
      .map(id => TABLE_COLUMNS.find(c => c.id === id))
      .filter(Boolean);

    menu.innerHTML = orderedCols.map(col => {
      const isVisible = columnVisibility[col.id] !== false;
      return `
        <div class="view-menu-item ${isVisible ? '' : 'is-hidden'}" data-col="${col.id}">
          <span class="view-drag-handle" title="Drag to reorder column">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="9" cy="6" r="1.75"/>
              <circle cx="15" cy="6" r="1.75"/>
              <circle cx="9" cy="12" r="1.75"/>
              <circle cx="15" cy="12" r="1.75"/>
              <circle cx="9" cy="18" r="1.75"/>
              <circle cx="15" cy="18" r="1.75"/>
            </svg>
          </span>
          <span class="view-item-name">${QrewUI.escapeHtml(col.label)}</span>
          <span class="view-item-check">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
        </div>
      `;
    }).join('');

    const itemEls = Array.from(menu.querySelectorAll('.view-menu-item'));

    itemEls.forEach(item => {
      const colId = item.getAttribute('data-col');

      item.onmousedown = (e) => {
        if (e.button !== 0 || itemEls.length < 2) return;
        const startY = e.clientY;
        const startOrder = [...columnOrder];
        const startIndex = startOrder.indexOf(colId);
        if (startIndex === -1) return;

        const firstRect = itemEls[0].getBoundingClientRect();
        const lastRect = itemEls[itemEls.length - 1].getBoundingClientRect();
        const selfRect = item.getBoundingClientRect();
        const step = itemEls.length > 1 ? (itemEls[1].getBoundingClientRect().top - firstRect.top) : selfRect.height;
        const minDelta = firstRect.top - selfRect.top;
        const maxDelta = lastRect.bottom - selfRect.bottom;

        let active = false;
        let currentTargetIndex = startIndex;

        const onMouseMove = (moveEv) => {
          const rawDelta = moveEv.clientY - startY;
          if (!active && Math.abs(rawDelta) >= 4) {
            active = true;
            menu.classList.add('is-reordering');
            item.classList.add('is-pointer-dragging');
            document.body.classList.add('is-reordering-view-cols');
          }
          if (!active) return;

          const clampedDelta = Math.max(minDelta, Math.min(maxDelta, rawDelta));
          const nextTargetIndex = Math.max(
            0,
            Math.min(startOrder.length - 1, Math.round(startIndex + clampedDelta / (step || 1)))
          );

          item.style.transform = `translateY(${clampedDelta}px) scale(1.015)`;

          itemEls.forEach((otherEl, idx) => {
            if (otherEl === item) return;
            let shiftY = 0;
            if (startIndex < nextTargetIndex && idx > startIndex && idx <= nextTargetIndex) {
              shiftY = -step;
            } else if (startIndex > nextTargetIndex && idx >= nextTargetIndex && idx < startIndex) {
              shiftY = step;
            }
            otherEl.style.transform = shiftY ? `translateY(${shiftY}px)` : '';
          });

          if (nextTargetIndex !== currentTargetIndex) {
            currentTargetIndex = nextTargetIndex;
            const nextOrder = [...startOrder];
            nextOrder.splice(startIndex, 1);
            nextOrder.splice(nextTargetIndex, 0, colId);
            columnOrder = nextOrder;
            if (typeof rebuildTableStructure === 'function') {
              rebuildTableStructure();
            }
          }
        };

        const onMouseUp = () => {
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', onMouseUp);
          document.body.classList.remove('is-reordering-view-cols');

          if (active) {
            justDraggedViewCol = true;
            setTimeout(() => { justDraggedViewCol = false; }, 120);
            menu.classList.remove('is-reordering');
            item.classList.remove('is-pointer-dragging');
            itemEls.forEach(el => { el.style.transform = ''; });
            const finalOrder = [...startOrder];
            finalOrder.splice(startIndex, 1);
            finalOrder.splice(currentTargetIndex, 0, colId);
            columnOrder = finalOrder;
            renderViewMenu();
            if (typeof rebuildTableStructure === 'function') {
              rebuildTableStructure();
            }
          }
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      };

      item.onclick = (e) => {
        e.stopPropagation();
        if (justDraggedViewCol) return;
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
        closeViewMenu();
      } else {
        closeSortMenu();
        closeColFilterMenu();
        menu.classList.add('is-open');
        btn.classList.add('is-active');
        btn.setAttribute('aria-expanded', 'true');
      }
    };

    if (!document._uiViewOutsideClickBound) {
      document._uiViewOutsideClickBound = true;
      document.addEventListener('click', (e) => {
        if (justDraggedViewCol) return;
        const activeMenu = document.getElementById('ui-view-menu');
        const activeBtn = document.getElementById('btn-view-toggle');
        if (activeMenu && activeBtn && !activeMenu.contains(e.target) && !activeBtn.contains(e.target)) {
          activeMenu.classList.remove('is-open');
          activeBtn.classList.remove('is-active');
        }
      });
    }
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

    // 1. Multi-Cell Compound Filters (AND logic across all filterable cells)
    if (activeCellFilters.recordId) {
      list = list.filter(item => item.recordId === activeCellFilters.recordId);
    }
    if (activeCellFilters.spentBy) {
      list = list.filter(item => item.spentBy === activeCellFilters.spentBy);
    }
    if (activeCellFilters.category) {
      list = list.filter(item => item.category === activeCellFilters.category);
    }
    if (activeCellFilters.amount) {
      list = list.filter(item => item.amount === activeCellFilters.amount);
    }
    if (activeCellFilters.date) {
      list = list.filter(item => item.date === activeCellFilters.date);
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

    // 3. Empty Data Filters (Show ONLY records where this column is empty/blank/-)
    Object.keys(emptyFilters).forEach(col => {
      if (emptyFilters[col]) {
        list = list.filter(item => isEmptyValue(item[col]));
      }
    });

    // 4. Global Search Filter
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

    // 5. Sorting
    if (sortConfig && sortConfig.col) {
      list.sort((a, b) => {
        let valA = a[sortConfig.col];
        let valB = b[sortConfig.col];

        const emptyA = isEmptyValue(valA);
        const emptyB = isEmptyValue(valB);

        // Blank/missing values ('-', '', etc.) always sort to bottom
        if (emptyA && !emptyB) return 1;
        if (!emptyA && emptyB) return -1;
        if (emptyA && emptyB) return 0;

        let diff = 0;
        if (sortConfig.col === 'amount') {
          const numA = a.numericAmount != null ? a.numericAmount : parseFloat(String(valA).replace(/[^0-9.]/g, '')) || 0;
          const numB = b.numericAmount != null ? b.numericAmount : parseFloat(String(valB).replace(/[^0-9.]/g, '')) || 0;
          diff = sortConfig.dir === 'asc' ? numA - numB : numB - numA;
        } else if (sortConfig.col === 'date') {
          const timeA = new Date(valA).getTime() || 0;
          const timeB = new Date(valB).getTime() || 0;
          diff = sortConfig.dir === 'asc' ? timeA - timeB : timeB - timeA;
        } else {
          const strA = String(valA || '').trim().toLowerCase();
          const strB = String(valB || '').trim().toLowerCase();
          diff = sortConfig.dir === 'asc'
            ? strA.localeCompare(strB, undefined, { numeric: true, sensitivity: 'base' })
            : strB.localeCompare(strA, undefined, { numeric: true, sensitivity: 'base' });
        }

        // Deterministic tie-breaker
        if (diff !== 0) return diff;
        const idA = String(a.recordId || a.id);
        const idB = String(b.recordId || b.id);
        return sortConfig.dir === 'asc' ? idA.localeCompare(idB) : idB.localeCompare(idA);
      });
    }

    // Check if any filter is active
    const hasAnyFilter = Boolean(
      activeCellFilters.recordId ||
      activeCellFilters.spentBy ||
      activeCellFilters.category ||
      activeCellFilters.amount ||
      activeCellFilters.date ||
      activeCellFilters.file ||
      columnFilters.recordId ||
      columnFilters.spentBy ||
      columnFilters.category ||
      columnFilters.amount ||
      columnFilters.date ||
      columnFilters.file ||
      Object.values(emptyFilters).some(Boolean) ||
      searchQuery
    );

    if (resetFiltersBtn) {
      resetFiltersBtn.style.display = hasAnyFilter ? 'inline-flex' : 'none';
      resetFiltersBtn.onclick = () => {
        Object.keys(activeCellFilters).forEach(k => activeCellFilters[k] = null);
        Object.keys(columnFilters).forEach(k => columnFilters[k] = '');
        Object.keys(emptyFilters).forEach(k => emptyFilters[k] = false);
        Object.keys(openHeaderSearch).forEach(k => openHeaderSearch[k] = false);
        closeColFilterMenu();
        searchQuery = '';
        const searchInput = document.getElementById('expense-table-search');
        if (searchInput) searchInput.value = '';
        document.querySelectorAll('.th-search-input').forEach(inp => inp.value = '');
        document.querySelectorAll('.th-search-container').forEach(c => {
          c.classList.remove('is-open', 'has-active-filter');
        });
        document.querySelectorAll('.th-search-btn').forEach(b => b.classList.remove('has-filter'));
        document.querySelectorAll('.th-empty-btn').forEach(b => b.classList.remove('is-active', 'has-filter'));
        document.querySelectorAll('.th-tools-group').forEach(g => g.classList.remove('has-open-search'));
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
      const visibleColCount = columnOrder.filter(col => columnVisibility[col] !== false).length || 1;
      if (currentTab === 'archived' && !hasAnyFilter) {
        tbody.innerHTML = `
          <tr>
            <td colspan="${visibleColCount}" style="text-align:center;padding:48px 20px;">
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
          <td colspan="${visibleColCount}" style="text-align:center;padding:48px 20px;">
            <div style="font-size:15px;font-weight:600;color:var(--color-text-primary);margin-bottom:6px;">No matching records found</div>
            <div style="font-size:13px;color:var(--color-text-muted);margin-bottom:14px;">Try clearing cell filters or search queries</div>
            <button class="btn btn-secondary btn-sm" id="btn-clear-search-empty">Reset All Filters</button>
          </td>
        </tr>
      `;
      const clearEmptyBtn = document.getElementById('btn-clear-search-empty');
      if (clearEmptyBtn) {
        clearEmptyBtn.onclick = () => {
          Object.keys(activeCellFilters).forEach(k => activeCellFilters[k] = null);
          Object.keys(columnFilters).forEach(k => columnFilters[k] = '');
          Object.keys(emptyFilters).forEach(k => emptyFilters[k] = false);
          Object.keys(openHeaderSearch).forEach(k => openHeaderSearch[k] = false);
          closeColFilterMenu();
          searchQuery = '';
          const searchInput = document.getElementById('expense-table-search');
          if (searchInput) searchInput.value = '';
          document.querySelectorAll('.th-search-input').forEach(inp => inp.value = '');
          document.querySelectorAll('.th-search-container').forEach(c => {
            c.classList.remove('is-open', 'has-active-filter');
          });
          document.querySelectorAll('.th-search-btn').forEach(b => b.classList.remove('has-filter'));
          document.querySelectorAll('.th-empty-btn').forEach(b => b.classList.remove('is-active', 'has-filter'));
          document.querySelectorAll('.th-tools-group').forEach(g => g.classList.remove('has-open-search'));
          renderTableRows();
        };
      }
      return;
    }

    tbody.innerHTML = list.map(item => {
      const isRecordIdActive = activeCellFilters.recordId === item.recordId;
      const isSpentByActive = activeCellFilters.spentBy === item.spentBy;
      const isCategoryActive = activeCellFilters.category === item.category;
      const isAmountActive = activeCellFilters.amount === item.amount;
      const isDateActive = activeCellFilters.date === item.date;
      const isFileActive = activeCellFilters.file === item.file;

      const recordIdHighlight = highlightMatch(item.recordId || '', [columnFilters.recordId, searchQuery]);
      const spentByHighlight = highlightMatch(item.spentBy, [columnFilters.spentBy, searchQuery]);
      const categoryHighlight = highlightMatch(item.category, [columnFilters.category, searchQuery]);
      const amountHighlight = highlightMatch(item.amount, [columnFilters.amount, searchQuery]);
      const dateHighlight = highlightMatch(item.date, [columnFilters.date, searchQuery]);
      const fileHighlight = highlightMatch(item.file, [columnFilters.file, searchQuery]);

      const buildCellHtml = (colId) => {
        if (colId === 'recordId') {
          return `
            <td class="record-id-cell filterable-cell ${isRecordIdActive ? 'cell-filter-active' : ''}" data-col="recordId" data-val="${QrewUI.escapeHtml(item.recordId || '')}" title="Click to filter by ${QrewUI.escapeHtml(item.recordId || '')}">
              <span class="record-id-badge">${recordIdHighlight}</span>
            </td>
          `;
        }
        if (colId === 'spentBy') {
          return `
            <td class="filterable-cell ${isSpentByActive ? 'cell-filter-active' : ''}" data-col="spentBy" data-val="${QrewUI.escapeHtml(item.spentBy)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.spentBy)}">
              <span class="cell-text-interactive" data-action="details" data-type="Member" data-key="${QrewUI.escapeHtml(item.spentBy)}" title="Click to view details modal">${spentByHighlight}</span>
            </td>
          `;
        }
        if (colId === 'category') {
          return `
            <td class="filterable-cell ${isCategoryActive ? 'cell-filter-active' : ''}" data-col="category" data-val="${QrewUI.escapeHtml(item.category)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.category)}">
              <span class="cell-text-interactive category-badge" data-action="details" data-type="Category" data-key="${QrewUI.escapeHtml(item.category)}" title="Click to view details modal">${categoryHighlight}</span>
            </td>
          `;
        }
        if (colId === 'amount') {
          return `
            <td class="filterable-cell ${isAmountActive ? 'cell-filter-active' : ''}" data-col="amount" data-val="${QrewUI.escapeHtml(item.amount)}" style="font-weight:700;font-family:var(--font-mono);font-size:13.5px;color:var(--color-text-primary);" title="Click to filter by ${QrewUI.escapeHtml(item.amount)}">
              ${amountHighlight}
            </td>
          `;
        }
        if (colId === 'date') {
          return `
            <td class="filterable-cell ${isDateActive ? 'cell-filter-active' : ''}" data-col="date" data-val="${QrewUI.escapeHtml(item.date)}" style="color:var(--color-text-muted);font-size:13px;white-space:nowrap;" title="Click to filter by ${QrewUI.escapeHtml(item.date)}">
              ${dateHighlight}
            </td>
          `;
        }
        if (colId === 'file') {
          return `
            <td class="filterable-cell ${isFileActive ? 'cell-filter-active' : ''}" data-col="file" data-val="${QrewUI.escapeHtml(item.file)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.file)}">
              <span class="cell-text-interactive file-badge" data-action="details" data-type="File" data-key="${QrewUI.escapeHtml(item.file)}" title="Click to view details modal">${fileHighlight}</span>
            </td>
          `;
        }
        return `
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
        `;
      };

      return `
        <tr data-id="${item.id}">
          ${columnOrder.map(buildCellHtml).join('')}
        </tr>
      `;
    }).join('');

    syncTableLayoutWidths();

    // Attach Cell Click Event (Cell Area vs Text Link)
    tbody.querySelectorAll('td.filterable-cell').forEach(td => {
      td.addEventListener('click', (e) => {
        // 1. Text Click -> Details Modal
        const textTarget = e.target.closest('.cell-text-interactive');
        if (textTarget) {
          e.stopPropagation();
          const key = textTarget.getAttribute('data-key');
          const type = textTarget.getAttribute('data-type');
          if (key && key !== '-') {
            openDetailsModal(key, type);
            return;
          }
        }

        // 2. Cell Area Click -> Filter by this value and PUT TEXT IN THE COLUMN HEADING SEARCH BAR
        const col = td.getAttribute('data-col');
        const val = td.getAttribute('data-val');
        if (!col || !val || val === '-') return;

        const container = document.querySelector(`.th-search-container[data-col="${col}"]`);
        const input = container ? container.querySelector('.th-search-input') : null;
        const btn = container ? container.querySelector('.th-search-btn') : null;

        if (activeCellFilters[col] === val || columnFilters[col] === val) {
          // Toggle off this filter
          activeCellFilters[col] = null;
          columnFilters[col] = '';
          openHeaderSearch[col] = false;
          if (input) input.value = '';
          if (container) {
            container.classList.remove('is-open', 'has-active-filter');
          }
          if (btn) btn.classList.remove('has-filter');
        } else {
          // Toggle on: set filter & push text to header search bar!
          activeCellFilters[col] = val;
          columnFilters[col] = val;
          openHeaderSearch[col] = true;
          if (input) input.value = val;
          if (container) {
            container.classList.add('is-open', 'has-active-filter');
          }
          if (btn) btn.classList.add('has-filter');
        }

        const group = container ? container.closest('.th-tools-group') : null;
        if (group) {
          group.classList.toggle('has-open-search', Boolean(openHeaderSearch[col] || columnFilters[col]));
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

  // MS Excel Column Resizing Handler (Independent Column Resizing + Action Auto-Expand)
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
    const minWidths = {
      recordId: 100,
      spentBy: 95,
      category: 95,
      amount: 90,
      date: 85,
      file: 115,
      actions: 105
    };

    requestAnimationFrame(() => {
      syncTableLayoutWidths();
    });

    headers.forEach((th) => {
      const resizer = th.querySelector('.col-resizer');
      if (!resizer) return;
      const col = th.getAttribute('data-col');

      let startX = 0;
      let startWidth = 0;

      const onMouseDown = (e) => {
        e.preventDefault();
        e.stopPropagation();

        syncTableLayoutWidths();

        startX = e.pageX;
        startWidth = col === 'actions'
          ? Math.round(th.getBoundingClientRect().width)
          : (savedColumnWidths[col] || Math.round(th.getBoundingClientRect().width));

        resizer.classList.add('resizing');
        document.body.classList.add('is-resizing-col');

        const onMouseMove = (moveEvent) => {
          const diff = moveEvent.pageX - startX;
          const minW = minWidths[col] || 85;
          const newWidth = Math.max(minW, startWidth + diff);
          savedColumnWidths[col] = newWidth;
          syncTableLayoutWidths();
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
        savedColumnWidths[col] = defW;
        syncTableLayoutWidths();
      });
    });
  };

  const getNextRecordId = () => {
    let maxNum = 0;
    expenses.forEach(rec => {
      const m = /^REC-(\d+)$/i.exec(String(rec.recordId || '').trim());
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `REC-${String(maxNum + 1).padStart(3, '0')}`;
  };

  const getTodayFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    });
  };

  const normalizeExpenseAmount = (raw, fallbackAmount = '$0.00', fallbackNum = 0) => {
    const trimmed = String(raw || '').trim();
    if (!trimmed) {
      return { amount: fallbackAmount, numericAmount: fallbackNum };
    }
    const cleanNumeric = trimmed.replace(/[$,\s]/g, '');
    const parsed = parseFloat(trimmed.replace(/[^0-9.]/g, ''));
    if (!isNaN(parsed) && /^\d+(?:\.\d+)?$/.test(cleanNumeric)) {
      return { amount: `$${parsed.toFixed(2)}`, numericAmount: parsed };
    }
    return {
      amount: trimmed.startsWith('$') ? trimmed : `$${trimmed}`,
      numericAmount: !isNaN(parsed) ? parsed : fallbackNum
    };
  };

  // Shared Add / Edit Record Modal
  const openExpenseRecordModal = (item) => {
    const isEdit = Boolean(item);
    const defaultRecId = isEdit ? item.recordId : getNextRecordId();
    const initialDate = isEdit ? item.date : getTodayFormattedDate();

    QrewUI.openModal({
      title: isEdit ? 'Edit Expense Record' : 'Add New Record',
      bodyHtml: `
        <form id="expense-record-form" style="display:flex;flex-direction:column;gap:14px;">
          <div class="form-row-2col" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div class="form-group">
              <label class="form-label">File ID <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-record-id" placeholder="e.g. REC-011" value="${QrewUI.escapeHtml(defaultRecId)}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Spent By <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-spent-by" placeholder="e.g. Sakib" value="${QrewUI.escapeHtml(isEdit ? item.spentBy : '')}" required>
            </div>
          </div>
          <div class="form-row-2col" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div class="form-group">
              <label class="form-label">Category <span class="required">*</span></label>
              <select class="form-input" id="edit-category">
                <option value="Office" ${!isEdit || item.category === 'Office' ? 'selected' : ''}>Office</option>
                <option value="MMD" ${isEdit && item.category === 'MMD' ? 'selected' : ''}>MMD</option>
                <option value="Levy Fund" ${isEdit && item.category === 'Levy Fund' ? 'selected' : ''}>Levy Fund</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Amount <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-amount" placeholder="e.g. $250.00" value="${QrewUI.escapeHtml(isEdit ? item.amount : '')}" required>
            </div>
          </div>
          <div class="form-row-2col" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div class="form-group">
              <label class="form-label">Date <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-date" placeholder="e.g. Dec 05, 2026" value="${QrewUI.escapeHtml(initialDate)}" required>
            </div>
            <div class="form-group">
              <label class="form-label">File / Project <span class="required">*</span></label>
              <input type="text" class="form-input" id="edit-file" placeholder="e.g. Schumi 2" value="${QrewUI.escapeHtml(isEdit ? item.file : '')}" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description / Notes</label>
            <input type="text" class="form-input" id="edit-desc" placeholder="Optional description or notes" value="${QrewUI.escapeHtml(isEdit ? item.description : '')}">
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-secondary" onclick="QrewUI.closeModal()">Cancel</button>
        <button class="btn btn-primary" id="btn-save-expense">${isEdit ? 'Save Changes' : 'Add Record'}</button>
      `,
      onOpen: (modalEl) => {
        const formEl = modalEl.querySelector('#expense-record-form');
        const saveBtn = modalEl.querySelector('#btn-save-expense');
        const handleSave = () => {
          if (formEl && !formEl.reportValidity()) return;
          const recordIdVal = modalEl.querySelector('#edit-record-id').value.trim() || defaultRecId;
          const spentByVal = modalEl.querySelector('#edit-spent-by').value.trim() || (isEdit ? item.spentBy : '-');
          const categoryVal = modalEl.querySelector('#edit-category').value;
          const amountRaw = modalEl.querySelector('#edit-amount').value;
          const normalized = normalizeExpenseAmount(
            amountRaw,
            isEdit ? item.amount : '$0.00',
            isEdit ? item.numericAmount : 0
          );
          const dateVal = modalEl.querySelector('#edit-date').value.trim() || initialDate;
          const fileVal = modalEl.querySelector('#edit-file').value.trim() || (isEdit ? item.file : '-');
          const descVal = modalEl.querySelector('#edit-desc').value.trim() || '-';

          if (isEdit) {
            item.recordId = recordIdVal;
            item.spentBy = spentByVal;
            item.category = categoryVal;
            item.amount = normalized.amount;
            item.numericAmount = normalized.numericAmount;
            item.date = dateVal;
            item.file = fileVal;
            item.description = descVal;
            QrewUI.closeModal();
            renderTableRows();
            QrewUI.showToast(`Record updated for ${item.category} (${item.amount})`, 'success');
          } else {
            const newRecord = {
              id: `exp_${Date.now()}`,
              recordId: recordIdVal,
              spentBy: spentByVal,
              category: categoryVal,
              amount: normalized.amount,
              numericAmount: normalized.numericAmount,
              date: dateVal,
              file: fileVal,
              description: descVal,
              archived: false
            };
            expenses.push(newRecord);
            QrewUI.closeModal();
            if (currentTab === 'archived') {
              switchTab('active');
            } else {
              renderTableRows();
            }
            QrewUI.showToast(`Added record ${newRecord.recordId} (${newRecord.spentBy} - ${newRecord.amount})`, 'success');
          }
        };

        if (saveBtn) {
          saveBtn.onclick = (e) => {
            e.preventDefault();
            handleSave();
          };
        }
        if (formEl) {
          formEl.onsubmit = (e) => {
            e.preventDefault();
            handleSave();
          };
        }
      }
    });
  };

  const openAddModal = () => openExpenseRecordModal(null);

  // Edit Record Modal
  const openEditModal = (id) => {
    const item = expenses.find(e => e.id === id);
    if (!item) return;
    openExpenseRecordModal(item);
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

  // Render Overview Hub Page (Showing ONLY the Primary Interactive Component hero card requested by user)
  const renderOverviewPage = () => {
    Qrew.dom.mainContent.innerHTML = `
      <div class="ui-overview-container" style="padding-top: 32px;">
        <!-- Featured Interactive Hero: Table Component (Matching user uploaded image) -->
        <div class="overview-featured-hero" id="featured-table-card">
          <div class="featured-hero-content">
            <div class="featured-hero-tag">
              <span class="featured-dot"></span>
              <span>Primary Interactive Component</span>
            </div>
            <h2 class="featured-hero-title">Interactive Data Table</h2>
            <p class="featured-hero-desc">
              High-performance data grid with independent Excel-style column resizing, compound multi-cell click filters, in-header search with exact character highlighting, empty record filters, bidirectional sorting, and active/archive tabs.
            </p>
            <div class="featured-hero-features">
              <span class="feat-badge">${QrewUI.getIcon('check')} Independent Column Resize</span>
              <span class="feat-badge">${QrewUI.getIcon('check')} Compound Multi-Cell Filter</span>
              <span class="feat-badge">${QrewUI.getIcon('check')} In-Header Search Highlighting</span>
              <span class="feat-badge">${QrewUI.getIcon('check')} Empty Records Filter</span>
              <span class="feat-badge">${QrewUI.getIcon('check')} Column Sort by Dropdown</span>
              <span class="feat-badge">${QrewUI.getIcon('check')} Active & Archived Tabs</span>
            </div>
          </div>
          <div class="featured-hero-action">
            <a href="#ui-components/table" class="btn-launch-primary">
              <span>Open Table Interface</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </a>
          </div>
        </div>
      </div>
    `;

    const heroCard = document.getElementById('featured-table-card');
    if (heroCard) {
      heroCard.onclick = (e) => {
        if (e.target.closest('a')) return;
        window.location.hash = '#ui-components/table';
      };
    }
  };

  const buildTheadRowHtml = () => {
    return columnOrder.map(colId => {
      const colDef = TABLE_COLUMNS.find(c => c.id === colId);
      const label = colDef ? colDef.label : colId;
      const w = savedColumnWidths[colId] || 150;
      if (colId === 'actions') {
        return `
          <th class="resizable-th" data-col="actions" style="width: ${w}px;">
            <div class="th-header-inner">
              <span class="th-title-text">${QrewUI.escapeHtml(label)}</span>
            </div>
            <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
          </th>
        `;
      }
      return `
        <th class="resizable-th ${w < 175 ? 'is-narrow-col' : ''}" data-col="${colId}" style="width: ${w}px;">
          <div class="th-header-inner">
            <span class="th-title-text">${QrewUI.escapeHtml(label)}</span>
            ${renderThTools(colId, label)}
          </div>
          <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
        </th>
      `;
    }).join('');
  };

  const rebuildTableStructure = () => {
    const theadRow = document.querySelector('#expense-data-table thead tr');
    if (!theadRow) return;
    theadRow.innerHTML = buildTheadRowHtml();
    const addRecordBtn = document.getElementById('btn-add-record');
    if (addRecordBtn) addRecordBtn.onclick = () => openAddModal();

    renderTableRows();
    setupExcelColumnResizing();
    setupHeaderActions();
    updateSortUi();
    applyColumnVisibility();
  };

  const renderTablePage = () => {
    Qrew.dom.mainContent.innerHTML = `
      <div class="ui-table-container">
        <!-- Top Action Bar Above View -->
        <div class="ui-table-top-actions">
          <button type="button" class="btn-add-record" id="btn-add-record" title="Add a new expense record">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            <span>Add Record</span>
          </button>
        </div>

        <!-- Top Toolbar: Left (Active Clients / Archived Segmented Capsule, Search Input, Stats Badge), Right (Sort By, View Columns) -->
        <div class="ui-table-toolbar">
          <div class="ui-toolbar-left">
            <!-- Segmented Control -->
            <div class="ui-segmented-control" role="tablist">
              <button class="segmented-control-btn ${currentTab === 'active' ? 'active' : ''}" data-tab="active" id="tab-btn-active" title="View Active Clients">
                <span>Active Clients</span>
              </button>
              <button class="segmented-control-btn ${currentTab === 'archived' ? 'active' : ''}" data-tab="archived" id="tab-btn-archived" title="View Archived">
                <span>Archived</span>
              </button>
            </div>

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
              Showing ${expenses.filter(e => currentTab === 'active' ? !e.archived : e.archived).length} records
            </div>
            <button class="btn btn-secondary btn-sm" id="btn-reset-filters" style="display:none;padding:3px 10px;font-size:12px;">
              Reset Filters ✕
            </button>
          </div>

          <!-- Top Right Corner: Sort By and View Buttons -->
          <div class="ui-toolbar-right">
            <div class="ui-sort-dropdown-wrap">
              <span class="sort-by-label">Sort by:</span>
              <button class="btn-sort-toggle" id="btn-sort-toggle" aria-expanded="false" title="Sort records">
                <span id="current-sort-label">${sortConfig ? QrewUI.escapeHtml(sortConfig.label) : 'File ID (Asc) (default)'}</span>
                <svg class="sort-chevron-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
            </div>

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
                ${buildTheadRowHtml()}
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

    const tableWrapper = document.querySelector('.ui-data-table-wrapper');
    if (tableWrapper && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        syncTableLayoutWidths();
      });
      ro.observe(tableWrapper);
    }

    const addRecordBtn = document.getElementById('btn-add-record');
    if (addRecordBtn) addRecordBtn.onclick = () => openAddModal();

    renderTableRows();
    setupExcelColumnResizing();
    setupHeaderActions();
    setupSortByDropdown();
    setupViewDropdown();
    updateSortUi();
    applyColumnVisibility();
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
      const activeView = view === 'table' ? 'table' : 'overview';
      return {
        logoText: 'Q',
        logoBg: 'var(--panel-accent, var(--color-accent))',
        brandName: 'Qrew',
        brandBadge: 'UI Components',
        brandTitle: 'Go to Platform Landing Page (qrew.com)',
        picker: null,
        navHtml: `
          <div class="nav-section">
            <a class="nav-item ${activeView === 'overview' ? 'active' : ''}" href="#ui-components/overview">
              <span class="nav-icon">${QrewUI.getIcon('overview')}</span>
              <span class="nav-label">Overview</span>
            </a>
            <a class="nav-item ${activeView === 'table' ? 'active' : ''}" href="#ui-components/table">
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

      if (view === 'overview' || !view) {
        renderOverviewPage();
      } else if (view === 'table') {
        renderTablePage();
      } else {
        Qrew.renderBlankTitledPage(view);
      }
    }
  });
})();
