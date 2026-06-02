import roofCardsData from './data.json' with { type: 'json' };

class TypeRoof {
  selectors = {
    root: '[data-js-type-roof]',
    list: '[data-js-type-roof-list]',
    card: '[data-js-type-roof-card]',
  };

  stateClasses = {
    cardSelected: 'type-roof__card--is-selected',
  };

  attrs = {
    checked: 'aria-checked',
    tabindex: 'tabindex',
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    if (!this.rootElement) return;

    this.listElement = this.rootElement.querySelector(this.selectors.list);
    if (!this.listElement) return;
    
    this.cardsData = roofCardsData;
    this.cardElements = [];
    this._lastSelected = null;

    this.renderCards();
    this.bindEvents();
    this._lastSelected = this.cardElements[0];
    this.selectCard(this.cardElements[0]);
  }

  renderCards = () => {
    const fragment = document.createDocumentFragment();

    this.cardsData.forEach((card, index) => {
      const listItem = document.createElement('li');
      listItem.classList.add('type-roof__list-item');

      const article = document.createElement('article');
      article.classList.add('type-roof__card');
      article.setAttribute('role', 'radio');
      article.setAttribute(this.attrs.checked, 'false');
      article.setAttribute(this.attrs.tabindex, '0');
      
      article.dataset.jsTypeRoofCard = '';

      const imageElement = document.createElement('img');
      imageElement.classList.add('type-roof__card-image');
      imageElement.src = `imgs/type-roof/${card.image}`;
      imageElement.width = 120;
      imageElement.height = 50;
      imageElement.alt = '';

      const title = document.createElement('h3');
      title.classList.add('type-roof__card-title');
      title.textContent = card.name;

      const complexity = document.createElement('p');
      complexity.classList.add('type-roof__card-complexity');
      complexity.textContent = card.complexity;

      article.append(imageElement, title, complexity);
      listItem.append(article);
      fragment.append(listItem);
    });

    this.listElement.append(fragment);
    this.cardElements = Array.from(this.listElement.querySelectorAll(this.selectors.card));
  };

  selectCard = targetCard => {
    if (!targetCard) return;

    this.cardElements.forEach(card => {
      card.classList.remove(this.stateClasses.cardSelected);
      card.setAttribute(this.attrs.checked, 'false');
    });

    targetCard.classList.add(this.stateClasses.cardSelected);
    targetCard.setAttribute(this.attrs.checked, 'true');
    targetCard.focus();

    const cardIndex = this.cardElements.indexOf(targetCard);
    const selectedCardData = this.cardsData[cardIndex];

    this.rootElement.dispatchEvent(new CustomEvent('roof-selected', {
      bubbles: true,
      detail: { roof: selectedCardData }
    }));
  };

  onCardFocus = event => {
    const targetCard = event.target.closest(this.selectors.card);
    if (targetCard && targetCard !== this._lastSelected) {
      this._lastSelected = targetCard;
      this.selectCard(targetCard);
    }
  };

  onCardClick = event => {
    const targetCard = event.target.closest(this.selectors.card);
    if (targetCard) {
      this.selectCard(targetCard);
    }
  };

  getGridColumnsCount = () => {
    const columnsStr = window.getComputedStyle(this.listElement)
      .getPropertyValue('grid-template-columns');
    
    if (!columnsStr) return 1;
    
    const columns = columnsStr.split(' ').filter(value => value.trim() !== '');
    return columns.length || 1;
  };

  onKeyDown = event => {
    const isVisible = this.listElement.offsetParent !== null;
    if (!isVisible) return;

    const currentCard = document.activeElement?.closest(this.selectors.card);

    if (!currentCard) {
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', ' ', 'Enter'].includes(event.key)) {
        event.preventDefault();
        this.selectCard(this.cardElements[0]);
        return;
      }
      return;
    }

    const currentIndex = this.cardElements.indexOf(currentCard);
    const columns = this.getGridColumnsCount();
    let nextIndex = currentIndex;

    switch (event.key) {
      case ' ':
      case 'Enter':
        event.preventDefault();
        this.selectCard(currentCard);
        return;
      case 'ArrowRight':
        nextIndex = currentIndex + 1;
        break;
      case 'ArrowLeft':
        nextIndex = currentIndex - 1;
        break;
      case 'ArrowDown':
        nextIndex = currentIndex + columns;
        break;
      case 'ArrowUp':
        nextIndex = currentIndex - columns;
        break;
      default:
        return;
    }

    if (nextIndex >= 0 && nextIndex < this.cardElements.length) {
      event.preventDefault();
      this.selectCard(this.cardElements[nextIndex]);
    }
  };

  bindEvents() {
    this.listElement.addEventListener('click', this.onCardClick);
    this.listElement.addEventListener('focusin', this.onCardFocus);
    document.addEventListener('keydown', this.onKeyDown);
  }
}

if (
  document.querySelector('[data-js-type-roof]') &&
  document.querySelector('[data-js-type-roof-list]')
) {
  new TypeRoof();
}
