import optionsData from './data.json' with { type: 'json' };

class AdditionalOptions {
  selectors = {
    root: '[data-js-additional-options]',
    list: '[data-js-additional-options-list]',
    option: '[data-js-additional-option]',
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    if (!this.rootElement) return;

    this.listElement = this.rootElement.querySelector(this.selectors.list);
    if (!this.listElement) return;

    this.optionsData = optionsData;
    this.optionElements = [];

    this.renderOptions();
    this.bindEvents();
  }

  renderOptions = () => {
    const fragment = document.createDocumentFragment();

    this.optionsData.forEach(optionData => {
      const listItem = document.createElement('li');
      listItem.classList.add('additional-options__list-item');

      const label = document.createElement('label');
      label.classList.add('additional-options__card');

      const input = document.createElement('input');
      input.classList.add('additional-options__card-checkbox');
      input.type = 'checkbox';
      input.dataset.jsAdditionalOption = '';
      input.dataset.jsAdditionalOptionsOptionId = optionData.id;
      input.dataset.jsAdditionalOptionsOptionPrice = optionData.price_value;

      const info = document.createElement('hgroup');
      info.classList.add('additional-options__card-info');

      const title = document.createElement('h3');
      title.classList.add('additional-options__card-title');
      title.textContent = optionData.title;

      const description = document.createElement('p');
      description.classList.add('additional-options__card-desc');
      description.textContent = optionData.description;

      info.append(title, description);

      const price = document.createElement('span');
      price.classList.add('additional-options__card-price');
      const formattedPrice = optionData.price_value.toLocaleString('ru-RU');
      price.textContent = `+${formattedPrice} ${optionData.price_unit}`;

      label.append(input, info, price);
      listItem.append(label);
      fragment.append(listItem);
    });

    this.listElement.append(fragment);
    this.optionElements = Array.from(this.listElement.querySelectorAll(this.selectors.option));
  };

  getSelectedOptions() {
    return this.optionElements
      .filter(checkboxElement => checkboxElement.checked)
      .map(checkboxElement => ({
        id: checkboxElement.dataset.jsAdditionalOptionsOptionId,
        price: parseFloat(checkboxElement.dataset.jsAdditionalOptionsOptionPrice),
      }));
  }

  onChange = () => {
    this.rootElement.dispatchEvent(new CustomEvent('options-changed', {
      bubbles: true,
      detail: { options: this.getSelectedOptions() },
    }));
  };

  bindEvents() {
    this.listElement.addEventListener('change', this.onChange);
  }
}

if (
  document.querySelector('[data-js-additional-options]') &&
  document.querySelector('[data-js-additional-options-list]')
) {
  new AdditionalOptions();
}
