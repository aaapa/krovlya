import IMask from 'imask';

class InputMasks {
  selectors = {
    input: '[data-mask]',
  };

  constructor() {
    this.inputElements = document.querySelectorAll(this.selectors.input);
    this.init();
  }

  init() {
    this.inputElements.forEach(input => {
      const maskAttr = input.dataset.mask;
      const isRegExp = maskAttr.startsWith('/') && maskAttr.endsWith('/');
      const maskValue = isRegExp ? new RegExp(maskAttr.slice(1, -1)) : maskAttr;

      const maskInstance = IMask(input, { mask: maskValue, lazy: true });
      input.addEventListener('focus', () => this.onInputFocus(maskInstance));
      input.addEventListener('blur', () => this.onInputBlur(maskInstance));
      input.iMask = maskInstance;
    });
  }

  onInputFocus = mask => {
    setTimeout(() => mask.updateOptions({ lazy: false }), 1);
  };

  onInputBlur = mask => {
    if (!mask.masked.rawInputValue) mask.value = '';
    mask.updateOptions({ lazy: true });
  };

  destroy() {
    this.inputElements.forEach(input => {
      if (input.iMask) {
        input.iMask.destroy();
        delete input.iMask;
      }
    });
  }
}

if (document.querySelectorAll('[data-mask]').length > 0) {
  new InputMasks();
}