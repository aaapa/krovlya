class Calc {
  totalSteps = 6;

  stepNames = [
    'Тип крыши',
    'Размеры дома',
    'Выбор материала',
    'Дополнительные опции',
    'Район',
    'Результат',
  ];

  selectors = {
    root: '[data-js-calc]',
    stepsInfo: '[data-js-calc-steps-info]',
    progressBar: '[data-js-calc-steps-progress]',
    progressFill: '[data-js-calc-steps-progress-fill]',
    stepsList: '[data-js-calc-steps-list]',
    nextButton: '[data-js-calc-next-button]',
    backButton: '[data-js-calc-back-button]',
    resultArea: '[data-js-result-area]',
    resultRoof: '[data-js-result-roof]',
    resultMaterial: '[data-js-result-material]',
    resultTotal: '[data-js-result-total]',
    resultBreakdownBody: '[data-js-result-breakdown-body]',
    houseSizesResult: '[data-js-house-sizes-result]',
    outputArea: '[data-js-output-area]',
    outputAngle: '[data-js-output-angle]',
    outputPerimeter: '[data-js-output-perimeter]',
    previewImage: '[data-js-house-sizes-preview-image]',
    previewName: '[data-js-house-sizes-preview-name]',
  };

  stateClasses = {
    stepActive: 'calc__steps-list-item--active',
    stepCompleted: 'calc__steps-list-item--completed',
    stepAppear: 'calc__steps-list-item--appear',
    sectionHidden: 'calc__section--hidden',
    buttonVisible: 'calc__actions-button--is-visible',
  };

  complexityMultiplier = {
    'Простая': 1,
    'Средняя': 1.3,
    'Сложная': 1.7,
  };

  data = {
    roof: null,
    sizes: { length: 10, width: 8, overhang: 0.5, pitch: 30, ridgeHeight: 0.5 },
    material: null,
    options: [],
  };

  currentStep = 1;

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    if (!this.rootElement) return;

    this.mainElement = this.rootElement.querySelector('[data-js-calc-main]');
    this.stepsInfo = this.rootElement.querySelector(this.selectors.stepsInfo);
    this.progressBar = this.rootElement.querySelector(this.selectors.progressBar);
    this.progressFill = this.rootElement.querySelector(this.selectors.progressFill);
    this.stepsList = this.rootElement.querySelector(this.selectors.stepsList);
    this.nextButton = this.rootElement.querySelector(this.selectors.nextButton);
    this.backButton = this.rootElement.querySelector(this.selectors.backButton);

    this.markerElements = [];

    this.renderStepMarkers();
    this.wrapSections();
    this.initHideSections();
    this.goToStep(1);
    this.bindEvents();

    this.renderHouseSizesResult();
    this.collectSizes();
    this.updateHouseSizesResult();
    this.updateHouseSizesPreview();
  }

  renderStepMarkers() {
    const fragment = document.createDocumentFragment();

    this.stepNames.forEach((name, index) => {
      const listItem = document.createElement('li');
      listItem.classList.add('calc__steps-list-item');
      listItem.style.setProperty('--step-index', index);
      listItem.dataset.jsCalcStep = index + 1;

      const stepWrapper = document.createElement('span');
      stepWrapper.classList.add('calc__steps-step');

      const stepNumber = document.createElement('span');
      stepNumber.classList.add('calc__steps-step-number');
      stepNumber.setAttribute('aria-hidden', 'true');
      stepNumber.textContent = index + 1;

      const stepLabel = document.createElement('span');
      stepLabel.classList.add('calc__steps-step-name');
      stepLabel.textContent = name;

      stepWrapper.append(stepNumber, stepLabel);
      listItem.append(stepWrapper);
      fragment.append(listItem);
    });

    this.stepsList.append(fragment);
    this.markerElements = Array.from(this.stepsList.children);
  }

  wrapSections() {
    const sections = this.mainElement.children;
    Array.from(sections).forEach(element => {
      element.classList.add('calc__section');
      element.setAttribute('data-js-calc-section', '');
    });
  }

  initHideSections() {
    const sections = this.mainElement.querySelectorAll('[data-js-calc-section]');
    sections.forEach(element => {
      element.classList.add(this.stateClasses.sectionHidden);
      element.inert = true;
    });
  }

  goToStep(step) {
    this.currentStep = Math.max(1, Math.min(this.totalSteps, step));

    this.updateProgressBar();
    this.updateStepMarkers();
    this.showCurrentSection();
    this.updateButtons();
    this.updateAriaInfo();

    if (this.currentStep === this.totalSteps) {
      this.calculate();
    }

    if (this.currentStep === 2) {
      this.collectSizes();
      this.updateHouseSizesResult();
      this.updateHouseSizesPreview();
    }
  }

  updateProgressBar() {
    const percent = ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
    this.progressFill.style.width = `${percent}%`;
    this.progressBar.setAttribute('aria-valuenow', this.currentStep);
  }

  updateStepMarkers() {
    this.markerElements.forEach((marker, index) => {
      const stepNumber = index + 1;
      marker.classList.remove(this.stateClasses.stepActive, this.stateClasses.stepCompleted);

      if (stepNumber === this.currentStep) {
        marker.classList.add(this.stateClasses.stepActive, this.stateClasses.stepAppear);
      } else if (stepNumber < this.currentStep) {
        marker.classList.add(this.stateClasses.stepCompleted, this.stateClasses.stepAppear);
      }
    });
  }

  naturalHeights = new Map();

  showCurrentSection() {
    const sections = this.mainElement.querySelectorAll('[data-js-calc-section]');

    sections.forEach((element, index) => {
      const stepNumber = index + 1;
      if (stepNumber === this.currentStep) {
        element.classList.remove(this.stateClasses.sectionHidden);
        element.inert = false;
      } else {
        element.classList.add(this.stateClasses.sectionHidden);
        element.inert = true;
      }
    });

    if (this.sectionObserver) {
      this.sectionObserver.disconnect();
    }

    const current = sections[this.currentStep - 1];
    if (current) {
      this.mainElement.style.minHeight = '';
      this.naturalHeights.set(current, current.offsetHeight);
      this.updateCurrentSectionMinHeight();
      this.sectionObserver = new ResizeObserver(() => this.updateCurrentSectionMinHeight());
      this.sectionObserver.observe(current);
    }
  }

  updateCurrentSectionMinHeight() {
    const sections = this.mainElement.querySelectorAll('[data-js-calc-section]');
    const current = sections[this.currentStep - 1];
    if (!current) return;
    if (!this.naturalHeights.has(current)) return;

    const fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const minHeightRem = `${this.naturalHeights.get(current) / fontSize}rem`;

    if (this.mainElement.style.minHeight === minHeightRem) return;

    this.mainElement.style.minHeight = minHeightRem;
  }

  updateButtons() {
    if (this.nextButton) {
      this.nextButton.classList.toggle(this.stateClasses.buttonVisible, this.currentStep !== this.totalSteps);
    }
    if (this.backButton) {
      this.backButton.classList.toggle(this.stateClasses.buttonVisible, this.currentStep > 1);
    }
  }

  updateAriaInfo() {
    if (this.stepsInfo) {
      this.stepsInfo.textContent = `Текущий шаг: ${this.currentStep} из ${this.totalSteps}. ${this.stepNames[this.currentStep - 1]}`;
    }
  }

  onNextClick = () => {
    if (this.currentStep === 2) {
      this.collectSizes();
    }
    this.goToStep(this.currentStep + 1);
  };

  onBackClick = () => {
    this.goToStep(this.currentStep - 1);
  };

  onRoofSelected = event => {
    this.data.roof = event.detail.roof;
    this.updateHouseSizesPreview();
    if (this.currentStep === this.totalSteps) this.calculate();
  };

  onMaterialSelected = event => {
    this.data.material = event.detail.material;
    if (this.currentStep === this.totalSteps) this.calculate();
  };

  onOptionsChanged = event => {
    this.data.options = event.detail.options;
    if (this.currentStep === this.totalSteps) this.calculate();
  };

  collectSizes() {
    const rangeElements = document.querySelectorAll('[data-js-range]');
    rangeElements.forEach(element => {
      const button = element.querySelector('[data-js-range-button]');
      if (!button) return;

      const labelledbyId = button.getAttribute('aria-labelledby');
      const labelElement = labelledbyId ? document.getElementById(labelledbyId) : null;
      const label = labelElement ? labelElement.textContent.trim() : '';
      const value = parseFloat(button.getAttribute('aria-valuenow'));

      if (label.startsWith('Длина дома')) {
        this.data.sizes.length = value;
      } else if (label.startsWith('Ширина дома')) {
        this.data.sizes.width = value;
      } else if (label.startsWith('Высота конька')) {
        this.data.sizes.ridgeHeight = value;
      } else if (label.startsWith('Длина свеса')) {
        this.data.sizes.overhang = value / 100;
      }
    });

    const halfWidthWithOverhang = (this.data.sizes.width + 2 * this.data.sizes.overhang) / 2;
    if (halfWidthWithOverhang > 0 && this.data.sizes.ridgeHeight > 0) {
      this.data.sizes.pitch = Math.atan(this.data.sizes.ridgeHeight / halfWidthWithOverhang) * 180 / Math.PI;
    }
  }

  calculate() {
    const sizes = this.data.sizes;
    const roof = this.data.roof;
    const material = this.data.material;
    const options = this.data.options || [];

    const overhang = sizes.overhang || 0.5;

    const effectiveLength = sizes.length + 2 * overhang;
    const effectiveWidth = sizes.width + 2 * overhang;
    const pitchRad = (sizes.pitch || 30) * Math.PI / 180;
    const cosPitch = Math.cos(pitchRad);

    let roofArea = 0;

    switch (roof?.id) {
      case 'single-pitched':
        roofArea = (effectiveLength * effectiveWidth) / cosPitch;
        break;
      case 'gable':
        roofArea = 2 * (effectiveLength * (effectiveWidth / 2)) / cosPitch;
        break;
      case 'flat':
        roofArea = effectiveLength * effectiveWidth;
        break;
      case 'hip':
        const halfWidth = effectiveWidth / 2;
        const hipSlope = Math.sqrt(halfWidth * halfWidth + (halfWidth / cosPitch) * (halfWidth / cosPitch));
        roofArea = 2 * (effectiveLength * hipSlope) / 2 + 2 * (effectiveWidth * hipSlope) / 2;
        roofArea *= 1.1;
        break;
      case 'tent':
        const base = effectiveLength;
        const slant = base / (2 * cosPitch);
        roofArea = 4 * (0.5 * base * slant);
        break;
      case 'attic':
        roofArea = 2 * (effectiveLength * effectiveWidth) / cosPitch;
        roofArea *= 1.15;
        break;
      case 'multi-gable':
        roofArea = 2.5 * (effectiveLength * effectiveWidth) / cosPitch;
        break;
      default:
        roofArea = (effectiveLength * effectiveWidth) / cosPitch;
        break;
    }

    roofArea = Math.round(roofArea * 100) / 100;

    const materialPrice = material ? material.pricePerSqm : 0;
    const complexity = roof?.complexity || 'Простая';
    const complexityMultiplier = this.complexityMultiplier[complexity] || 1;

    const materialCost = roofArea * materialPrice;
    const laborCost = roofArea * 1200 * complexityMultiplier;
    const totalMaterialCost = materialCost;
    const totalLaborCost = laborCost;

    let optionsCost = 0;
    options.forEach(option => {
      optionsCost += option.price || 0;
    });

    const total = Math.round(totalMaterialCost + totalLaborCost + optionsCost);

    this.displayResult({
      roofArea: roofArea.toFixed(1),
      roofName: roof?.name || '—',
      materialName: material?.name || '—',
      materialCost: Math.round(totalMaterialCost),
      laborCost: Math.round(totalLaborCost),
      optionsCost: Math.round(optionsCost),
      total,
      complexity,
      options,
    });
  }

  displayResult(data) {
    const areaElement = this.rootElement.querySelector(this.selectors.resultArea);
    const roofElement = this.rootElement.querySelector(this.selectors.resultRoof);
    const materialElement = this.rootElement.querySelector(this.selectors.resultMaterial);
    const totalElement = this.rootElement.querySelector(this.selectors.resultTotal);
    const breakdownBody = this.rootElement.querySelector(this.selectors.resultBreakdownBody);

    if (areaElement) areaElement.textContent = `${data.roofArea} м²`;
    if (roofElement) roofElement.textContent = data.roofName;
    if (materialElement) materialElement.textContent = data.materialName;
    if (totalElement) totalElement.textContent = `${data.total.toLocaleString('ru-RU')} ₽`;

    if (breakdownBody) {
      breakdownBody.textContent = '';

      const materialRow = document.createElement('tr');
      const materialNameCell = document.createElement('td');
      materialNameCell.textContent = `Материал (${data.roofArea} м²)`;
      const materialCostCell = document.createElement('td');
      materialCostCell.textContent = `${data.materialCost.toLocaleString('ru-RU')} ₽`;
      materialRow.append(materialNameCell, materialCostCell);
      breakdownBody.append(materialRow);

      const laborRow = document.createElement('tr');
      const laborNameCell = document.createElement('td');
      laborNameCell.textContent = `Монтажные работы (${data.complexity.toLowerCase()})`;
      const laborCostCell = document.createElement('td');
      laborCostCell.textContent = `${data.laborCost.toLocaleString('ru-RU')} ₽`;
      laborRow.append(laborNameCell, laborCostCell);
      breakdownBody.append(laborRow);

      const labelMap = {
        insulation: 'Утепление кровли',
        gutter: 'Водосточная система',
        'snow-guard': 'Снегозадержатели',
        window: 'Мансардное окно',
        ventilation: 'Кровельная вентиляция',
      };

      data.options.forEach(option => {
        const rowElement = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = labelMap[option.id] || option.id;

        const priceCell = document.createElement('td');
        priceCell.textContent = `${option.price.toLocaleString('ru-RU')} ₽`;

        rowElement.append(nameCell, priceCell);
        breakdownBody.append(rowElement);
      });
    }
  }

  renderHouseSizesResult() {
    const container = this.rootElement.querySelector('.house-sizes__main');
    if (!container) return;
    if (container.querySelector(this.selectors.houseSizesResult)) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'house-sizes__result';
    wrapper.setAttribute('data-js-house-sizes-result', '');

    wrapper.innerHTML = `
      <div class="house-sizes__result-params">
        <div class="house-sizes__result-param">
          <h3 class="house-sizes__result-param-name">Площадь кровли</h3>
          <span class="house-sizes__result-param-value">
            <output class="house-sizes__output-area" data-js-output-area aria-live="polite">—</output> м²
          </span>
        </div>
        <div class="house-sizes__result-param">
          <h3 class="house-sizes__result-param-name">Угол наклона</h3>
          <span class="house-sizes__result-param-value">
            <output class="house-sizes__output-angle" data-js-output-angle aria-live="polite">—</output>°
          </span>
        </div>
        <div class="house-sizes__result-param">
          <h3 class="house-sizes__result-param-name">Периметр свесов</h3>
          <span class="house-sizes__result-param-value">
            <output class="house-sizes__output-perimeter" data-js-output-perimeter aria-live="polite">—</output> пог.м
          </span>
        </div>
      </div>
      <hr class="house-sizes__result-separator">
      <div class="house-sizes__result-preview">
        <img class="house-sizes__result-image" src="" width="215" height="108" alt="" data-js-house-sizes-preview-image>
        <span class="house-sizes__result-preview-name" data-js-house-sizes-preview-name></span>
      </div>
    `;

    container.append(wrapper);
  }

  updateHouseSizesResult() {
    const resultElement = this.rootElement.querySelector(this.selectors.houseSizesResult);
    if (!resultElement) return;

    const sizes = this.data.sizes;
    const overhang = sizes.overhang || 0.5;
    const effectiveLength = sizes.length + 2 * overhang;
    const effectiveWidth = sizes.width + 2 * overhang;
    const pitchRad = (sizes.pitch || 30) * Math.PI / 180;
    const cosPitch = Math.cos(pitchRad);
    const area = cosPitch > 0 ? (effectiveLength * effectiveWidth) / cosPitch : effectiveLength * effectiveWidth;
    const perimeter = 2 * (effectiveLength + effectiveWidth);

    const areaElement = resultElement.querySelector(this.selectors.outputArea);
    const angleElement = resultElement.querySelector(this.selectors.outputAngle);
    const perimeterElement = resultElement.querySelector(this.selectors.outputPerimeter);

    if (areaElement) areaElement.textContent = Math.round(area);
    if (angleElement) angleElement.textContent = Math.round(sizes.pitch || 30);
    if (perimeterElement) perimeterElement.textContent = perimeter.toFixed(1);
  }

  updateHouseSizesPreview() {
    const resultElement = this.rootElement.querySelector(this.selectors.houseSizesResult);
    if (!resultElement || !this.data.roof) return;

    const imageElement = resultElement.querySelector(this.selectors.previewImage);
    const nameElement = resultElement.querySelector(this.selectors.previewName);

    if (imageElement) imageElement.src = `imgs/type-roof/${this.data.roof.image}`;
    if (nameElement) nameElement.textContent = this.data.roof.name;
  }

  onKeyDown = event => {
    if (event.key !== 'Enter') return;
    if (this.currentStep !== 1) return;
    if (!this.data.roof) return;

    const target = event.target;
    const tag = target?.tagName;
    if (tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || target?.isContentEditable) return;

    event.preventDefault();
    this.onNextClick();
  };

  onSizesChange = () => {
    this.collectSizes();
    this.updateHouseSizesResult();
    if (this.currentStep === this.totalSteps) this.calculate();
  };

  bindEvents() {
    if (this.nextButton) {
      this.nextButton.addEventListener('click', this.onNextClick);
    }
    if (this.backButton) {
      this.backButton.addEventListener('click', this.onBackClick);
    }

    this.rootElement.addEventListener('roof-selected', this.onRoofSelected);
    this.rootElement.addEventListener('material-selected', this.onMaterialSelected);
    this.rootElement.addEventListener('options-changed', this.onOptionsChanged);

    document.addEventListener('range-change', this.onSizesChange);

    document.addEventListener('keydown', this.onKeyDown);

    window.addEventListener('resize', () => this.updateCurrentSectionMinHeight());
  }
}

if (
  document.querySelector('[data-js-calc]') &&
  document.querySelector('[data-js-calc-main]') &&
  document.querySelector('[data-js-calc-steps-info]') &&
  document.querySelector('[data-js-calc-steps-progress]') &&
  document.querySelector('[data-js-calc-steps-progress-fill]') &&
  document.querySelector('[data-js-calc-steps-list]') &&
  document.querySelector('[data-js-calc-next-button]') &&
  document.querySelector('[data-js-calc-back-button]')
) {
  new Calc();
}
