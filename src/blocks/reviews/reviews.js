import Swiper from 'swiper';
import { Autoplay, Navigation } from 'swiper/modules';

class Reviews {
  selectors = {
    root: '[data-js-reviews]',
    slider: '[data-js-reviews-slider]',
    prevButton: '[data-js-reviews-slider-controls-prev-button]',
    nextButton: '[data-js-reviews-slider-controls-next-button]',
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root)
    this.sliderElement = this.rootElement.querySelector(this.selectors.slider);
    this.prevButtonElement = this.rootElement.querySelector(this.selectors.prevButton);
    this.nextButtonElement = this.rootElement.querySelector(this.selectors.nextButton);

    this.init();
  };

  init() {
    new Swiper(this.sliderElement, {
      modules: [Autoplay, Navigation],
      slidesPerView: 1,
      spaceBetween: 20,
      loop: true,
      autoplay: {
        delay: 4000,
        disableOnInteraction: true,
      },
      navigation: {
        prevEl: this.prevButtonElement,
        nextEl: this.nextButtonElement,
      },
      breakpoints: {
        768: {
          slidesPerView: 2,
        },
        1025: {
          slidesPerView: 3,
        },
      },
    });
  };
};

if (document.querySelector('[data-js-reviews]') &&
    document.querySelector('[data-js-reviews-slider]') &&
    document.querySelector('[data-js-reviews-slider-controls-prev-button]') &&
    document.querySelector('[data-js-reviews-slider-controls-next-button]')) {
  new Reviews();
};