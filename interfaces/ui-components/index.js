/**
 * Interface: UI Components Design System
 */
(() => {
  const Qrew = window.Qrew;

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
        logoText: 'UI',
        logoBg: 'var(--panel-accent, var(--color-accent))',
        brandName: 'UI Components',
        brandBadge: 'Design System',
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
          <div class="page-container" style="padding: 28px 32px;">
            <div class="page-header" style="margin-bottom: 24px;">
              <div class="page-title-group">
                <h1 class="page-title" style="font-size: 24px; font-weight: 700; color: var(--color-text-primary); margin: 0 0 8px 0;">Table</h1>
              </div>
            </div>
            <div class="card" style="padding: 24px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface);">
              <div style="font-size: 15px; color: var(--color-text-primary); font-weight: 500;">here UI list table</div>
            </div>
          </div>
        `;
      } else {
        Qrew.renderBlankTitledPage(view);
      }
    }
  });
})();
