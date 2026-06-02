import Swiper from 'swiper';

class Portfolio {
  selectors = {
    root: '[data-js-portfolio]',
    slider: '[data-js-portfolio-slider]',
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    this.sliderElement = this.rootElement.querySelector(this.selectors.slider);

    this.init();
  };

  init() {
    new Swiper(this.sliderElement, {
      slidesPerView: 1.2,
      spaceBetween: 20,
      freeMode: true,
      loop: true,
      breakpoints: {
        768: {
          slidesPerView: 2.2,
        },
        1025: {
          slidesPerView: 3.2,
        },
      },
    });
  };
};

if (document.querySelector('[data-js-portfolio]') &&
    document.querySelector('[data-js-portfolio-slider]')) {
  new Portfolio();
};