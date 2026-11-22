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
      if (view === 'table' || !view) {
        return Qrew.renderBlankTitledPage('here UI list table');
      }
      return Qrew.renderBlankTitledPage(view);
    }
  });
})();
