/**
 * Interface: UI Components Design System
 * Interactive Expense Table with Live Search & Contextual Hover Popups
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
      date: 'Nov 19, 2026',
      file: 'Schumi 2',
      description: '-',
      archived: false
    }
  ];

  let searchQuery = '';

  // Contextual Hover Popup Details Dictionaries
  const SPENT_BY_DETAILS = {
    'Sakib': {
      avatar: 'S',
      title: 'Sakib (Shahriar Khan)',
      role: 'Platform Owner & Architect',
      email: 'sakib@qrew.io',
      dept: 'Operations & Management',
      totalSpent: '$342.00',
      approvalLimit: '$10,000 / month',
      status: 'Verified Platform Owner',
      location: 'Dhaka Central HQ'
    },
    'Fahim': {
      avatar: 'F',
      title: 'Fahim (Gazi Fahim)',
      role: 'Lead Full-Stack Engineer',
      email: 'fahim@qrew.io',
      dept: 'Software Engineering & Cloud',
      totalSpent: '$342.00',
      approvalLimit: '$8,000 / month',
      status: 'Verified Lead Engineer',
      location: 'Dhaka Tech Hub'
    },
    'Ratul': {
      avatar: 'R',
      title: 'Ratul (Ratul Hasan)',
      role: 'Marine Operations Manager',
      email: 'ratul@qrew.io',
      dept: 'Marine & Maritime Operations (MMD)',
      totalSpent: '$100.00',
      approvalLimit: '$6,500 / month',
      status: 'Certified Marine Surveyor',
      location: 'Chittagong Port Branch'
    },
    'Soral': {
      avatar: 'S',
      title: 'Soral (Soral Ahmed)',
      role: 'Finance & Accounts Specialist',
      email: 'soral@qrew.io',
      dept: 'Port Tariff & Treasury Administration',
      totalSpent: '$1,000.00',
      approvalLimit: '$15,000 / month',
      status: 'Senior Treasury Officer',
      location: 'Chittagong Port Treasury'
    }
  };

  const CATEGORY_DETAILS = {
    'Office': {
      title: 'Office Operations & Supplies',
      code: 'EXP-OFF-101',
      budget: '$4,500.00 / month',
      utilization: '42% ($1,890.00 utilized)',
      tax: 'Tax Deductible (VAT 15%)',
      glAccount: 'GL-6020-OFF',
      desc: 'Routine office supplies, stationery, equipment maintenance, and facility operational costs.'
    },
    'MMD': {
      title: 'Marine & Maritime Dept (MMD)',
      code: 'EXP-MMD-204',
      budget: '$12,000.00 / month',
      utilization: '68% ($8,160.00 utilized)',
      tax: 'Statutory Maritime Tariff',
      glAccount: 'GL-4100-MMD',
      desc: 'Mercantile marine inspections, port authority safety certification, and statutory compliance.'
    },
    'Levy Fund': {
      title: 'Port Anchorage & Levy Fund',
      code: 'FUND-LVY-009',
      budget: '$25,000.00 (Escrowed)',
      utilization: 'Pre-cleared CPA Account',
      tax: 'Government Port Tariff Exempt',
      glAccount: 'GL-7800-LEVY',
      desc: 'Government mandated anchorage surcharges, port development levies, and vessel berthing fees.'
    }
  };

  const FILE_DETAILS = {
    'file1': {
      title: 'Chittagong Staging Logistics (file1)',
      id: 'DOC-2026-0041-A',
      vessel: 'MV Meghna Express (IMO 9452812)',
      attached: 'invoice_vendor_342.pdf (1.2 MB)',
      dept: 'Terminal Logistics Desk',
      status: 'Active / Under Review',
      desc: 'Container terminal logistics staging, customs dispatch documentation, and berth voucher.'
    },
    'Schumi 2': {
      title: 'LPG Tanker Schumi 2 Port Clearance',
      id: 'DOC-2026-0089-B',
      vessel: 'LPG Schumi 2 (IMO 9182394)',
      attached: 'mmd_levy_clearance_1000.pdf (3.4 MB)',
      dept: 'Harbor Operations & Bunkering',
      status: 'Cleared & Operational',
      desc: 'Bunkering replenishment, port authority anchorage inspection, and marine levy certification.'
    }
  };

  // Popover Portal Manager
  let popoverTimer = null;

  const getOrCreatePopoverPortal = () => {
    let portal = document.getElementById('ui-table-popover-portal');
    if (!portal) {
      portal = document.createElement('div');
      portal.id = 'ui-table-popover-portal';
      portal.className = 'ui-popover-portal';
      document.body.appendChild(portal);

      portal.addEventListener('mouseenter', () => {
        if (popoverTimer) clearTimeout(popoverTimer);
      });

      portal.addEventListener('mouseleave', () => {
        hidePopover();
      });
    }
    return portal;
  };

  const showPopover = (target, type, key) => {
    if (popoverTimer) clearTimeout(popoverTimer);
    const portal = getOrCreatePopoverPortal();

    let html = '';

    if (type === 'spent-by') {
      const data = SPENT_BY_DETAILS[key] || {
        avatar: key.charAt(0).toUpperCase(),
        title: key,
        role: 'Team Member',
        email: `${key.toLowerCase().replace(/\s+/g, '.')}@qrew.io`,
        dept: 'Operations',
        totalSpent: 'N/A',
        approvalLimit: '$5,000 / month',
        status: 'Active',
        location: 'Branch Office'
      };

      html = `
        <div class="popover-header">
          <div class="popover-avatar">${QrewUI.escapeHtml(data.avatar)}</div>
          <div>
            <h4 class="popover-title">${QrewUI.escapeHtml(data.title)}</h4>
            <div class="popover-subtitle">${QrewUI.escapeHtml(data.role)}</div>
          </div>
        </div>
        <div class="popover-grid">
          <div class="popover-row">
            <span class="popover-label">Email:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.email)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Department:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.dept)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Total Spent:</span>
            <span class="popover-value" style="color:var(--color-accent);">${QrewUI.escapeHtml(data.totalSpent)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Approval Limit:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.approvalLimit)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Account Status:</span>
            <span class="popover-badge">${QrewUI.escapeHtml(data.status)}</span>
          </div>
        </div>
      `;
    } else if (type === 'category') {
      const data = CATEGORY_DETAILS[key] || {
        title: key,
        code: `EXP-${key.toUpperCase().slice(0, 3)}-100`,
        budget: '$5,000.00 / month',
        utilization: 'Standard',
        tax: 'Applicable',
        glAccount: 'GL-6000',
        desc: 'General organizational category expenditure.'
      };

      html = `
        <div class="popover-header">
          <div class="popover-icon-box">${QrewUI.getIcon('layers')}</div>
          <div>
            <h4 class="popover-title">${QrewUI.escapeHtml(data.title)}</h4>
            <div class="popover-subtitle">GL Code: ${QrewUI.escapeHtml(data.code)}</div>
          </div>
        </div>
        <div class="popover-grid">
          <div class="popover-row">
            <span class="popover-label">GL Account:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.glAccount)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Monthly Budget:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.budget)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Budget Status:</span>
            <span class="popover-value" style="color:var(--color-accent);">${QrewUI.escapeHtml(data.utilization)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Tax Category:</span>
            <span class="popover-badge">${QrewUI.escapeHtml(data.tax)}</span>
          </div>
        </div>
        <div class="popover-desc-box">${QrewUI.escapeHtml(data.desc)}</div>
      `;
    } else if (type === 'file') {
      const data = FILE_DETAILS[key] || {
        title: key,
        id: `DOC-2026-${key.slice(0, 4).toUpperCase()}`,
        vessel: 'General Maritime File',
        attached: 'attachments.pdf',
        dept: 'Operations Desk',
        status: 'Active',
        desc: 'Project documentation and operational vouchers.'
      };

      html = `
        <div class="popover-header">
          <div class="popover-icon-box">${QrewUI.getIcon('file')}</div>
          <div>
            <h4 class="popover-title">${QrewUI.escapeHtml(data.title)}</h4>
            <div class="popover-subtitle">File Reference: ${QrewUI.escapeHtml(data.id)}</div>
          </div>
        </div>
        <div class="popover-grid">
          <div class="popover-row">
            <span class="popover-label">Linked Vessel:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.vessel)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Assigned Desk:</span>
            <span class="popover-value">${QrewUI.escapeHtml(data.dept)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">Attached Files:</span>
            <span class="popover-value" style="font-size:11px;font-family:var(--font-mono);">${QrewUI.escapeHtml(data.attached)}</span>
          </div>
          <div class="popover-row">
            <span class="popover-label">File Status:</span>
            <span class="popover-badge">${QrewUI.escapeHtml(data.status)}</span>
          </div>
        </div>
        <div class="popover-desc-box">${QrewUI.escapeHtml(data.desc)}</div>
      `;
    }

    portal.innerHTML = html;

    // Smart Positioning
    const rect = target.getBoundingClientRect();
    let top = rect.bottom + 8;
    let left = rect.left;

    if (top + 280 > window.innerHeight) {
      top = Math.max(10, rect.top - 280);
    }
    if (left + 330 > window.innerWidth) {
      left = window.innerWidth - 340;
    }

    portal.style.top = `${top}px`;
    portal.style.left = `${Math.max(16, left)}px`;
    portal.classList.add('visible');
  };

  const hidePopover = () => {
    if (popoverTimer) clearTimeout(popoverTimer);
    popoverTimer = setTimeout(() => {
      const portal = document.getElementById('ui-table-popover-portal');
      if (portal) portal.classList.remove('visible');
    }, 150);
  };

  // Render Table Rows
  const renderTableRows = () => {
    const tbody = document.getElementById('expense-table-body');
    const badge = document.getElementById('ui-table-badge');
    if (!tbody) return;

    const query = searchQuery.trim().toLowerCase();
    const activeExpenses = expenses.filter(e => !e.archived);
    const filtered = activeExpenses.filter(item => {
      if (!query) return true;
      return (
        item.spentBy.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.amount.toLowerCase().includes(query) ||
        item.date.toLowerCase().includes(query) ||
        item.file.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });

    if (badge) {
      badge.textContent = `Showing ${filtered.length} of ${activeExpenses.length} records`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center;padding:48px 20px;">
            <div style="font-size:15px;font-weight:600;color:var(--color-text-primary);margin-bottom:6px;">No matching records found</div>
            <div style="font-size:13px;color:var(--color-text-muted);margin-bottom:14px;">No expense items match your query "${QrewUI.escapeHtml(searchQuery)}"</div>
            <button class="btn btn-secondary btn-sm" id="btn-clear-search">Clear Search</button>
          </td>
        </tr>
      `;
      const clearBtn = document.getElementById('btn-clear-search');
      if (clearBtn) {
        clearBtn.onclick = () => {
          searchQuery = '';
          const searchInput = document.getElementById('expense-table-search');
          if (searchInput) searchInput.value = '';
          renderTableRows();
        };
      }
      return;
    }

    tbody.innerHTML = filtered.map(item => `
      <tr data-id="${item.id}">
        <!-- Spent By -->
        <td>
          <span class="hover-target" data-popover-type="spent-by" data-popover-key="${QrewUI.escapeHtml(item.spentBy)}" title="Hover to view person details">
            ${QrewUI.escapeHtml(item.spentBy)}
          </span>
        </td>

        <!-- Category -->
        <td>
          <span class="hover-target category-pill" data-popover-type="category" data-popover-key="${QrewUI.escapeHtml(item.category)}" title="Hover to view category details">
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
        <td>
          <span class="hover-target file-pill" data-popover-type="file" data-popover-key="${QrewUI.escapeHtml(item.file)}" title="Hover to view file details">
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
    `).join('');

    // Attach Hover Listeners
    tbody.querySelectorAll('.hover-target').forEach(el => {
      el.addEventListener('mouseenter', (e) => {
        const type = el.getAttribute('data-popover-type');
        const key = el.getAttribute('data-popover-key');
        showPopover(el, type, key);
      });

      el.addEventListener('mouseleave', () => {
        hidePopover();
      });
    });

    // Attach Edit & Archive Listeners
    tbody.querySelectorAll('button[data-action="edit"]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-id');
        openEditModal(id);
      };
    });

    tbody.querySelectorAll('button[data-action="archive"]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-id');
        archiveRecord(id);
      };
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
                  <span>Expenses Table</span>
                </h1>
                <p class="ui-table-subtitle">Multi-tier maritime operational expenditures and project allocations</p>
              </div>
            </div>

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

            <!-- Data Table -->
            <div class="ui-data-table-wrapper">
              <table class="ui-data-table">
                <thead>
                  <tr>
                    <th>Spent By</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>File / Project</th>
                    <th>Edit / Archive</th>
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
      } else {
        Qrew.renderBlankTitledPage(view);
      }
    }
  });
})();
