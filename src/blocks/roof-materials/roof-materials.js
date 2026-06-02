import roofMaterialsData from './data.json' with { type: 'json' };

class RoofMaterials {
  selectors = {
    root: '[data-js-roof-materials]',
    list: '[data-js-roof-materials-list]',
    card: '[data-js-roof-materials-card]',
  };

  stateClasses = {
    cardSelected: 'roof-materials__card--is-selected',
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    if (!this.rootElement) return;

    this.listElement = this.rootElement.querySelector(this.selectors.list);
    if (!this.listElement) return;

    this.cardsData = roofMaterialsData;
    this.cardElements = [];
    this._lastSelected = null;

    this.renderCards();
    this.bindEvents();
    this._lastSelected = this.cardElements[0];
    this.selectCard(this.cardElements[0]);
  }

  renderCards = () => {
    const fragment = document.createDocumentFragment();

    this.cardsData.forEach((cardData, index) => {
      const listItem = document.createElement('li');
      listItem.classList.add('roof-materials__list-item');

      const article = document.createElement('article');
      article.classList.add('roof-materials__card');
      article.setAttribute('role', 'radio');
      article.setAttribute('aria-checked', 'false');
      article.setAttribute('tabindex', index === 0 ? '0' : '-1');
      article.dataset.jsRoofMaterialsCard = '';

      const img = document.createElement('img');
      img.classList.add('roof-materials__card-image');
      img.src = cardData.image;
      img.width = 280;
      img.height = 280;
      img.alt = cardData.title;

      const main = document.createElement('div');
      main.classList.add('roof-materials__card-main');

      const hgroup = document.createElement('hgroup');
      hgroup.classList.add('roof-materials__card-info');

      const title = document.createElement('h3');
      title.classList.add('roof-materials__card-title');
      title.textContent = cardData.title;

      const description = document.createElement('p');
      description.classList.add('roof-materials__card-desc');
      description.textContent = cardData.description;

      hgroup.append(title, description);

      const group = document.createElement('div');
      group.classList.add('roof-materials__card-price-group');

      const value = document.createElement('strong');
      value.classList.add('roof-materials__card-value');
      value.textContent = `От ${cardData.price_from.toLocaleString('ru-RU')} ₽/м²`;

      const material = document.createElement('span');
      material.classList.add('roof-materials__card-material');
      material.textContent = ` + материал = ${cardData.price_material.toLocaleString('ru-RU')} ₽/м²`;

      group.append(value, material);

      const meta = document.createElement('div');
      meta.classList.add('roof-materials__card-meta');

      const colorCount = document.createElement('span');
      colorCount.classList.add('roof-materials__card-color-count');
      colorCount.textContent = cardData.colors_meta;

      meta.append(colorCount);

      main.append(hgroup, group, meta);
      article.append(img, main);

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
      card.setAttribute('aria-checked', 'false');
      card.setAttribute('tabindex', '-1');
    });

    targetCard.classList.add(this.stateClasses.cardSelected);
    targetCard.setAttribute('aria-checked', 'true');
    targetCard.setAttribute('tabindex', '0');
    targetCard.focus();

    const cardIndex = this.cardElements.indexOf(targetCard);
    const selectedData = this.cardsData[cardIndex];

    this.rootElement.dispatchEvent(new CustomEvent('material-selected', {
      bubbles: true,
      detail: { material: selectedData },
    }));
  };

  onCardClick = event => {
    const targetCard = event.target.closest(this.selectors.card);
    if (targetCard) {
      this.selectCard(targetCard);
    }
  };

  onKeyDown = event => {
    const currentCard = event.target.closest(this.selectors.card);
    if (!currentCard) return;

    const currentIndex = this.cardElements.indexOf(currentCard);
    let nextIndex = currentIndex;

    switch (event.key) {
      case ' ':
      case 'Enter':
        event.preventDefault();
        this.selectCard(currentCard);
        return;
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = currentIndex + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = currentIndex - 1;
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
    this.listElement.addEventListener('keydown', this.onKeyDown);
  }
}

if (
  document.querySelector('[data-js-roof-materials]') &&
  document.querySelector('[data-js-roof-materials-list]')
) {
  new RoofMaterials();
}
