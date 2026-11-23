/**
 * Interface: UI Components Design System
 * Interactive Expense Table with Live Search, Excel Column Resizing,
 * Cell-click Filtering, and Image-Matching Details Modal.
 */
(() => {
  const Qrew = window.Qrew;

  // Expense Data Store
  let expenses = [
    {
      id: 'exp_01',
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
      id: 'exp_03',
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
      id: 'exp_04',
      spentBy: 'Soral',
      category: 'Levy Fund',
      amount: '$1000.00',
      numericAmount: 1000.00,
      date: 'Nov 19, 2026',
      file: 'Schumi 2',
      description: '-',
      archived: false
    }
  ];

  let searchQuery = '';
  let cellFilter = null; // { col: 'spentBy'|'category'|'file', val: string }
  let sortConfig = null; // { col: string, dir: 'asc'|'desc' }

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

  // Header Column Search State
  const columnFilters = {
    spentBy: '',
    category: '',
    file: ''
  };

  // Header Inline Search Setup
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
        } else {
          btn.classList.remove('has-filter');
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
          if (input && !input.value.trim()) {
            container.classList.remove('is-open');
          }
        }
      });
    });
  };

  // Render Table Rows
  const renderTableRows = () => {
    const tbody = document.getElementById('expense-table-body');
    const badge = document.getElementById('ui-table-badge');
    const filterBarContainer = document.getElementById('ui-active-filter-container');
    if (!tbody) return;

    let list = expenses.filter(e => !e.archived);

    // 1. In-cell specific filter
    if (cellFilter) {
      list = list.filter(item => item[cellFilter.col] === cellFilter.val);
    }

    // 2. Column-specific header searches
    if (columnFilters.spentBy && columnFilters.spentBy.trim()) {
      const q = columnFilters.spentBy.trim().toLowerCase();
      list = list.filter(item => item.spentBy.toLowerCase().includes(q));
    }
    if (columnFilters.category && columnFilters.category.trim()) {
      const q = columnFilters.category.trim().toLowerCase();
      list = list.filter(item => item.category.toLowerCase().includes(q));
    }
    if (columnFilters.file && columnFilters.file.trim()) {
      const q = columnFilters.file.trim().toLowerCase();
      list = list.filter(item => item.file.toLowerCase().includes(q));
    }

    // 3. Global search filter
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(item =>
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

    // Update active filter banner
    if (filterBarContainer) {
      const colLabels = { spentBy: 'Spent By', category: 'Category', file: 'File / Project' };
      const activeFilters = [];

      if (cellFilter) {
        activeFilters.push({
          label: `${colLabels[cellFilter.col] || cellFilter.col} = "${cellFilter.val}"`,
          clear: () => {
            cellFilter = null;
            renderTableRows();
          }
        });
      }

      if (columnFilters.spentBy && columnFilters.spentBy.trim()) {
        activeFilters.push({
          label: `Spent By: "${columnFilters.spentBy.trim()}"`,
          clear: () => {
            columnFilters.spentBy = '';
            const inp = document.querySelector('.th-search-input[data-col="spentBy"]');
            if (inp) inp.value = '';
            const btn = document.querySelector('.th-search-btn[data-col="spentBy"]');
            if (btn) btn.classList.remove('has-filter');
            const cont = document.querySelector('.th-search-container[data-col="spentBy"]');
            if (cont) cont.classList.remove('is-open');
            renderTableRows();
          }
        });
      }

      if (columnFilters.category && columnFilters.category.trim()) {
        activeFilters.push({
          label: `Category: "${columnFilters.category.trim()}"`,
          clear: () => {
            columnFilters.category = '';
            const inp = document.querySelector('.th-search-input[data-col="category"]');
            if (inp) inp.value = '';
            const btn = document.querySelector('.th-search-btn[data-col="category"]');
            if (btn) btn.classList.remove('has-filter');
            const cont = document.querySelector('.th-search-container[data-col="category"]');
            if (cont) cont.classList.remove('is-open');
            renderTableRows();
          }
        });
      }

      if (columnFilters.file && columnFilters.file.trim()) {
        activeFilters.push({
          label: `File: "${columnFilters.file.trim()}"`,
          clear: () => {
            columnFilters.file = '';
            const inp = document.querySelector('.th-search-input[data-col="file"]');
            if (inp) inp.value = '';
            const btn = document.querySelector('.th-search-btn[data-col="file"]');
            if (btn) btn.classList.remove('has-filter');
            const cont = document.querySelector('.th-search-container[data-col="file"]');
            if (cont) cont.classList.remove('is-open');
            renderTableRows();
          }
        });
      }

      if (activeFilters.length > 0) {
        filterBarContainer.innerHTML = `
          <div class="ui-active-filter-bar">
            <span>Filtering records by:</span>
            ${activeFilters.map((f, idx) => `
              <span class="filter-badge-pill">
                ${QrewUI.escapeHtml(f.label)}
                <button class="btn-clear-filter-item" data-idx="${idx}" style="background:none;border:none;cursor:pointer;color:inherit;font-weight:700;margin-left:4px;" title="Clear filter">✕</button>
              </span>
            `).join('')}
            <span style="color:var(--color-text-muted);font-size:12px;">(${list.length} records shown)</span>
            <button class="btn-clear-filter" id="btn-clear-all-filters">Clear All ✕</button>
          </div>
        `;

        filterBarContainer.querySelectorAll('.btn-clear-filter-item').forEach(btn => {
          btn.onclick = () => {
            const idx = parseInt(btn.getAttribute('data-idx'), 10);
            if (activeFilters[idx]) activeFilters[idx].clear();
          };
        });

        const clearAllBtn = filterBarContainer.querySelector('#btn-clear-all-filters');
        if (clearAllBtn) {
          clearAllBtn.onclick = () => {
            cellFilter = null;
            columnFilters.spentBy = '';
            columnFilters.category = '';
            columnFilters.file = '';
            document.querySelectorAll('.th-search-input').forEach(inp => { inp.value = ''; });
            document.querySelectorAll('.th-search-container').forEach(c => { c.classList.remove('is-open'); });
            document.querySelectorAll('.th-search-btn').forEach(b => { b.classList.remove('has-filter'); });
            renderTableRows();
            QrewUI.showToast('All filters cleared', 'info');
          };
        }
      } else {
        filterBarContainer.innerHTML = '';
      }
    }

    if (badge) {
      const totalCount = expenses.filter(e => !e.archived).length;
      badge.textContent = `Showing ${list.length} of ${totalCount} records`;
    }

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center;padding:48px 20px;">
            <div style="font-size:15px;font-weight:600;color:var(--color-text-primary);margin-bottom:6px;">No matching records found</div>
            <div style="font-size:13px;color:var(--color-text-muted);margin-bottom:14px;">Try clearing filters or search query</div>
            <button class="btn btn-secondary btn-sm" id="btn-clear-search-empty">Reset All Filters</button>
          </td>
        </tr>
      `;
      const clearEmptyBtn = document.getElementById('btn-clear-search-empty');
      if (clearEmptyBtn) {
        clearEmptyBtn.onclick = () => {
          searchQuery = '';
          cellFilter = null;
          sortConfig = null;
          const searchInput = document.getElementById('expense-table-search');
          if (searchInput) searchInput.value = '';
          renderTableRows();
        };
      }
      return;
    }

    tbody.innerHTML = list.map(item => {
      const isSpentByActive = cellFilter && cellFilter.col === 'spentBy' && cellFilter.val === item.spentBy;
      const isCategoryActive = cellFilter && cellFilter.col === 'category' && cellFilter.val === item.category;
      const isFileActive = cellFilter && cellFilter.col === 'file' && cellFilter.val === item.file;

      return `
        <tr data-id="${item.id}">
          <!-- Spent By -->
          <td class="filterable-cell ${isSpentByActive ? 'cell-filter-active' : ''}" data-col="spentBy" data-val="${QrewUI.escapeHtml(item.spentBy)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.spentBy)}">
            <span class="cell-text-interactive" data-action="details" data-type="Member" data-key="${QrewUI.escapeHtml(item.spentBy)}" title="Click to view details modal">
              ${QrewUI.escapeHtml(item.spentBy)}
            </span>
          </td>

          <!-- Category -->
          <td class="filterable-cell ${isCategoryActive ? 'cell-filter-active' : ''}" data-col="category" data-val="${QrewUI.escapeHtml(item.category)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.category)}">
            <span class="cell-text-interactive category-badge" data-action="details" data-type="Category" data-key="${QrewUI.escapeHtml(item.category)}" title="Click to view details modal">
              ${QrewUI.escapeHtml(item.category)}
            </span>
          </td>

          <!-- Amount -->
          <td style="font-weight:700;font-family:var(--font-mono);font-size:13.5px;color:var(--color-text-primary);">
            ${QrewUI.escapeHtml(item.amount)}
          </td>

          <!-- Date -->
          <td style="color:var(--color-text-muted);font-size:13px;white-space:nowrap;">
            ${QrewUI.escapeHtml(item.date)}
          </td>

          <!-- File / Project -->
          <td class="filterable-cell ${isFileActive ? 'cell-filter-active' : ''}" data-col="file" data-val="${QrewUI.escapeHtml(item.file)}" title="Click cell to filter by ${QrewUI.escapeHtml(item.file)}">
            <span class="cell-text-interactive file-badge" data-action="details" data-type="File" data-key="${QrewUI.escapeHtml(item.file)}" title="Click to view details modal">
              ${QrewUI.escapeHtml(item.file)}
            </span>
          </td>

          <!-- Edit / Archive Actions -->
          <td>
            <div class="ui-table-actions">
              <button class="btn-action-pill edit-btn" data-action="edit" data-id="${item.id}" title="Edit expense record">
                ${QrewUI.getIcon('edit')}
                <span>Edit</span>
              </button>
              <button class="btn-action-pill archive-btn" data-action="archive" data-id="${item.id}" title="Archive expense record">
                ${QrewUI.getIcon('trash')}
                <span>Archive</span>
              </button>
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

        // 2. Cell Area Click (outside the text field but inside the cell) -> Filter by this value
        const col = td.getAttribute('data-col');
        const val = td.getAttribute('data-val');
        if (!col || !val) return;

        if (cellFilter && cellFilter.col === col && cellFilter.val === val) {
          // Toggle off
          cellFilter = null;
          renderTableRows();
          QrewUI.showToast(`Filter removed. Showing all records.`, 'info');
        } else {
          // Filter to only this record
          cellFilter = { col, val };
          renderTableRows();
          const colLabels = { spentBy: 'Spent By', category: 'Category', file: 'File / Project' };
          QrewUI.showToast(`Filtered by ${colLabels[col] || col}: "${val}" (click cell again to clear)`, 'info');
        }
      });
    });

    // Attach Edit & Archive Handlers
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
  };

  // MS Excel Column Resizing Handler
  const setupExcelColumnResizing = () => {
    const table = document.getElementById('expense-data-table');
    if (!table) return;

    const headers = table.querySelectorAll('thead th.resizable-th');

    headers.forEach((th) => {
      const resizer = th.querySelector('.col-resizer');
      if (!resizer) return;

      let startX = 0;
      let startWidth = 0;

      const onMouseDown = (e) => {
        e.preventDefault();
        e.stopPropagation();

        startX = e.pageX;
        startWidth = th.offsetWidth;

        resizer.classList.add('resizing');
        document.body.classList.add('is-resizing-col');

        const onMouseMove = (moveEvent) => {
          const diff = moveEvent.pageX - startX;
          const newWidth = Math.max(90, startWidth + diff);
          th.style.width = `${newWidth}px`;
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
        th.style.width = '';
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
      title: 'Archive Expense Record?',
      message: `Are you sure you want to archive the ${item.category} expense of ${item.amount} by ${item.spentBy}?`,
      confirmText: 'Archive Record',
      danger: true,
      onConfirm: () => {
        item.archived = true;
        renderTableRows();
        QrewUI.showToast(`Archived record ${item.file} (${item.amount})`, 'info');
      }
    });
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
            <!-- Header -->
            <div class="ui-table-header">
              <div class="page-title-group">
                <h1 class="ui-table-title">
                  <span>Table</span>
                </h1>
              </div>
            </div>

            <!-- Active Filter Banner (Dynamic) -->
            <div id="ui-active-filter-container"></div>

            <!-- Toolbar: Search Input & Stats Badge -->
            <div class="ui-table-toolbar">
              <div class="ui-search-wrap">
                <span class="ui-search-icon">${QrewUI.getIcon('search')}</span>
                <input
                  type="text"
                  id="expense-table-search"
                  class="ui-search-input"
                  placeholder="Search by spent by, category, file, amount..."
                  value="${QrewUI.escapeHtml(searchQuery)}"
                  autocomplete="off"
                >
              </div>
              <div class="ui-table-meta-badge" id="ui-table-badge">
                Showing ${expenses.filter(e => !e.archived).length} records
              </div>
            </div>

            <!-- Modern Data Table with Excel Column Resizing -->
            <div class="ui-data-table-wrapper">
              <table class="ui-data-table" id="expense-data-table">
                <thead>
                  <tr>
                    <th class="resizable-th" data-col="spentBy" style="width: 230px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Spent By</span>
                        <div class="th-search-container" data-col="spentBy">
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

                    <th class="resizable-th" data-col="category" style="width: 180px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Category</span>
                        <div class="th-search-container" data-col="category">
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

                    <th class="resizable-th" data-col="amount" style="width: 130px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Amount</span>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <th class="resizable-th" data-col="date" style="width: 150px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Date</span>
                      </div>
                      <div class="col-resizer" title="Drag to resize column (double-click to reset)"></div>
                    </th>

                    <th class="resizable-th" data-col="file" style="width: 200px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">File / Project</span>
                        <div class="th-search-container" data-col="file">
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

                    <th class="resizable-th" data-col="actions" style="width: 170px;">
                      <div class="th-header-inner">
                        <span class="th-title-text">Edit / Archive</span>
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

        renderTableRows();
        setupExcelColumnResizing();
        setupHeaderSearch();
      } else {
        Qrew.renderBlankTitledPage(view);
      }
    }
  });
})();
