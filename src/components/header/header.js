class Header {
  selectors = {
    header: '[data-js-header]',
    menu: '[data-js-header-menu]',
    menuButton: '[data-js-header-menu-button]',
    menuIcon: '[data-js-header-menu-icon]',
    menuButtonText: '[data-js-header-menu-button-text]',
  };

  stateClasses = {
    menuOpen: 'header__menu--is-open',
    buttonOpen: 'menu-button--is-open',
    scroll: 'header--is-scrolled',
    scrollLock: 'scroll-lock',
  };

  attrs = {
    expanded: 'aria-expanded',
    inert: 'inert',
  };

  media = {
    tablet: 64.0613,
  };

  constructor() {
    this.rootElement = document.documentElement;
    this.headerElement = document.querySelector(this.selectors.header);
    this.menuElement = this.headerElement.querySelector(this.selectors.menu);
    this.menuButtonElement = this.headerElement.querySelector(this.selectors.menuButton);
    this.menuIconElement = this.headerElement.querySelector(this.selectors.menuIcon);
    this.menuButtonTextElement = this.headerElement.querySelector(this.selectors.menuButtonText);
    this.navLinkElements = this.headerElement.querySelectorAll(this.selectors.navLink);

    this.tabletMediaQuery = window.matchMedia(`(width <= ${this.media.tablet}rem)`);

    this.menuIsExpanded = false;

    this.setActivePage();
    this.bindEvents();
    this.adaptiveMenu();
  }

  adaptiveMenu = () => {
    if (this.tabletMediaQuery.matches) {
      if (this.menuElement.classList.contains(this.stateClasses.menuOpen)) {
        this.menuElement.removeAttribute(this.attrs.inert);
      } else {
        this.menuElement.setAttribute(this.attrs.inert, '');
      }
    } else {
      this.menuElement.removeAttribute(this.attrs.inert);
      if (this.menuElement.classList.contains(this.stateClasses.menuOpen)) {
        this.closeMenu();
      }
    }
  };

  menuToggleAttr = () => {
    if (this.menuIsExpanded) {
      this.menuButtonElement.setAttribute(this.attrs.expanded, 'false');
      this.menuIsExpanded = false;
    } else {
      this.menuButtonElement.setAttribute(this.attrs.expanded, 'true');
      this.menuIsExpanded = true;
    }
  };

  openMenu = () => {
    this.rootElement.classList.add(this.stateClasses.scrollLock);
    this.menuElement.classList.add(this.stateClasses.menuOpen);
    this.menuButtonElement.classList.add(this.stateClasses.buttonOpen);
    this.menuElement.removeAttribute(this.attrs.inert);
    this.menuButtonTextElement.textContent = 'Закрыть меню';
  };

  closeMenu = () => {
    this.rootElement.classList.remove(this.stateClasses.scrollLock);
    this.menuElement.classList.remove(this.stateClasses.menuOpen);
    this.menuButtonElement.classList.remove(this.stateClasses.buttonOpen);
    this.menuButtonTextElement.textContent = 'Открыть меню';
    if (this.tabletMediaQuery.matches) {
      this.menuElement.setAttribute(this.attrs.inert, '');
    }
  };

  onMenuButtonClick = () => {
    if (!this.tabletMediaQuery.matches) return;
    this.menuElement.classList.contains(this.stateClasses.menuOpen) ?
      this.closeMenu() :
      this.openMenu();
  };

  onMenuClick = event => {
    if (this.tabletMediaQuery.matches) {
      const target = event.target.closest('a, button');

      if (target) {
        this.closeMenu();
        this.menuToggleAttr();
      }
    }
  };

  fixedHeader = () => {
    this.headerElement.classList.toggle(this.stateClasses.scroll, window.scrollY > 10);
  };

  setActivePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    this.navLinkElements.forEach(link => {
      if (link.getAttribute('href') === currentPage) {
        link.classList.add(this.stateClasses.menuOpen);
      }
    });
  }

  bindEvents() {
    this.menuButtonElement.addEventListener('click', this.onMenuButtonClick);
    this.menuButtonElement.addEventListener('click', this.menuToggleAttr);
    this.menuElement.addEventListener('click', this.onMenuClick);
    this.tabletMediaQuery.addEventListener('change', this.adaptiveMenu);
    window.addEventListener('scroll', () => this.fixedHeader());
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.menuElement.classList.contains(this.stateClasses.menuOpen)) {
        this.closeMenu();
      }
    });
  }
}

if (
  document.querySelector('[data-js-header]') &&
  document.querySelector('[data-js-header-menu]') &&
  document.querySelector('[data-js-header-menu-button]') &&
  document.querySelector('[data-js-header-menu-icon]') &&
  document.querySelector('[data-js-header-menu-button-text]')
) {
  new Header();
}

