class Range {
  selectors = {
    range: '[data-js-range]',
    track: '[data-js-range-track]',
    button: '[data-js-range-button]',
    progress: '[data-js-range-progress]',
    valueDisplay: '[data-js-range-value]',
    valueHidden: '[data-js-range-value-hidden]',
  };

  stateClasses = {
    buttonActive: 'range__button--active',
  };

  constructor(root) {
    this.root = root;
    this.track = root.querySelector(this.selectors.track);
    this.button = root.querySelector(this.selectors.button);
    this.progress = root.querySelector(this.selectors.progress);
    this.valueDisplay = root.parentElement?.querySelector(this.selectors.valueDisplay);
    this.valueHidden = root.parentElement?.querySelector(this.selectors.valueHidden);

    this.min = parseFloat(this.button.getAttribute('aria-valuemin')) || 0;
    this.max = parseFloat(this.button.getAttribute('aria-valuemax')) || 20;
    if (this.max <= this.min) this.max = this.min + 1;
    this.step = parseFloat(this.button.dataset.jsRangeStep) || 0.5;
    const initialValue = parseFloat(this.button.getAttribute('aria-valuenow'));
    this.value = isNaN(initialValue) ? (this.min + this.max) / 2 : initialValue;
    this.label = this.getLabelFromLabelledby();
    this.unit = this.getUnitFromDisplay();

    this.align = root.dataset.jsRangeAlign || '';

    this.isDragging = false;

    this.init();
  }

  getRootFontSize() {
    return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  }

  pxToRem(pixels) {
    return pixels / this.getRootFontSize();
  }

  getLabelFromLabelledby() {
    const labelledbyId = this.button.getAttribute('aria-labelledby');
    if (!labelledbyId) return '';
    const labelElement = document.getElementById(labelledbyId);
    return labelElement ? labelElement.textContent.trim() : '';
  }

  getUnitFromDisplay() {
    const text = this.valueDisplay ? this.valueDisplay.textContent : '';
    const match = text.match(/[\d\s,.]+(.+)/);
    return match ? match[1].trim() : '';
  }

  init() {
    if (this.align === 'center') {
      this.value = (this.min + this.max) / 2;
      const stepped = Math.round(this.value / this.step) * this.step;
      this.value = Math.min(this.max, Math.max(this.min, stepped));
    }
    this.setValue(this.value);
    this.bindEvents();
  }

  setValue(newValue) {
    this.value = Math.min(this.max, Math.max(this.min, newValue));
    const percent = ((this.value - this.min) / (this.max - this.min)) * 100;

    this.button.style.left = `${percent}%`;
    this.progress.style.width = `${percent}%`;

    this.button.setAttribute('aria-valuenow', this.value);

    const displayedValue = this.value % 1 === 0 ? this.value.toString() : this.value.toFixed(1);

    if (this.valueDisplay) {
      this.valueDisplay.textContent = `${displayedValue} ${this.unit}`;
    }
    if (this.valueHidden) {
      this.valueHidden.textContent = `${this.label}: ${displayedValue} ${this.unit}`;
    }

    this.root.dispatchEvent(new CustomEvent('range-change', {
      detail: { value: this.value, label: this.label },
    }));
  }

  getValueFromPointer(clientX) {
    const rect = this.track.getBoundingClientRect();
    const relativeX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = relativeX / rect.width;
    const rawValue = this.min + (this.max - this.min) * percent;
    const steppedValue = Math.round(rawValue / this.step) * this.step;
    return Math.min(this.max, Math.max(this.min, steppedValue));
  }

  onPointerDown = event => {
    event.preventDefault();
    this.isDragging = true;
    this.button.classList.add(this.stateClasses.buttonActive);
    this.setValue(this.getValueFromPointer(event.clientX));
    document.addEventListener('pointermove', this.onPointerMove);
    document.addEventListener('pointerup', this.onPointerUp);
  };

  onPointerMove = event => {
    if (!this.isDragging) return;
    this.setValue(this.getValueFromPointer(event.clientX));
  };

  onPointerUp = () => {
    this.isDragging = false;
    this.button.classList.remove(this.stateClasses.buttonActive);
    document.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('pointerup', this.onPointerUp);
  };

  onTrackClick = event => {
    if (event.target === this.button) return;
    this.setValue(this.getValueFromPointer(event.clientX));
  };

  bindEvents() {
    this.button.addEventListener('pointerdown', this.onPointerDown);
    this.track.addEventListener('click', this.onTrackClick);
  }
}

document.querySelectorAll('[data-js-range]').forEach(element => {
  if (
    element.querySelector('[data-js-range-track]') &&
    element.querySelector('[data-js-range-button]') &&
    element.querySelector('[data-js-range-progress]') &&
    element.parentElement?.querySelector('[data-js-range-value]') &&
    element.parentElement?.querySelector('[data-js-range-value-hidden]')
  ) {
    new Range(element);
  }
});
