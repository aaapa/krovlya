class FileUploader {
  selectors = {
    uploader: '[data-js-file-uploader]',
    upload: '[data-js-file-uploader-upload]',
    input: '[data-js-file-uploader-input]',
    hint: '[data-js-file-uploader-hint]',
    list: '[data-js-file-uploader-list]',
    image: '[data-js-file-uploader-image]',
    deleteButton: '[data-js-file-uploader-delete-file-button]',
  };

  stateClasses = {
    dragover: 'file-uploader--is-dragover',
  };

  attrs = {
    maxFiles: 'data-js-file-uploader-max-files',
    maxSizePerFile: 'data-js-file-uploader-max-size-mb-per-file',
  };

  constructor(rootElement) {
    if (!rootElement) return;

    this.uploaderElement = rootElement;
    this.inputElement = this.uploaderElement.querySelector(this.selectors.input);
    this.hintElement = this.uploaderElement.querySelector(this.selectors.hint);
    this.uploadElement = this.uploaderElement.querySelector(this.selectors.upload);
    
    this.listElement = null;
    this.errorElement = null;

    this.maxFiles = parseInt(this.uploaderElement.getAttribute(this.attrs.maxFiles), 10) || 5;
    this.maxMaxSizeMb = parseFloat(this.uploaderElement.getAttribute(this.attrs.maxSizePerFile)) || 15;
    this.maxSizeBytes = this.maxMaxSizeMb * 1024 * 1024;

    this.selectedFiles = [];

    this.init();
  };

  init() {
    this.setDynamicHint();
    this.bindEvents();
  };

  getPhotosWord = number => {
    const lastDigit = number % 10;
    const lastTwoDigits = number % 100;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'фотографий';
    if (lastDigit === 1) return 'фотографии';
    if (lastDigit >= 2 && lastDigit <= 4) return 'фотографий';
    return 'фотографий';
  };

  setDynamicHint = () => {
    if (this.hintElement) {
      const photosWord = this.getPhotosWord(this.maxFiles);
      this.hintElement.textContent = `До ${this.maxFiles} ${photosWord}, макс. ${this.maxMaxSizeMb} мб каждое`;
    };
  };

  showError = message => {
    if (!this.errorElement) {
      this.errorElement = document.createElement('span');
      this.errorElement.className = 'file-uploader__error';
      this.errorElement.setAttribute('data-js-file-uploader-error', '');
      this.uploadElement.appendChild(this.errorElement);
    };

    this.errorElement.textContent = message;
  };

  clearError = () => {
    if (this.errorElement) {
      this.errorElement.remove();
      this.errorElement = null;
    };
  };

  createListElement = () => {
    this.listElement = document.createElement('ul');
    this.listElement.className = 'file-uploader__list';
    this.listElement.setAttribute('data-js-file-uploader-list', '');
    this.listElement.addEventListener('click', this.onListClick);
    this.uploaderElement.appendChild(this.listElement);
  };

  removeListElement = () => {
    if (this.listElement) {
      this.listElement.removeEventListener('click', this.onListClick);
      this.listElement.remove();
      this.listElement = null;
    };
  };

  onDragOver = event => {
    event.preventDefault();
    this.uploaderElement.classList.add(this.stateClasses.dragover);
  };

  onDragLeave = event => {
    event.preventDefault();
    this.uploaderElement.classList.remove(this.stateClasses.dragover);
  };

  onDrop = event => {
    event.preventDefault();
    this.uploaderElement.classList.remove(this.stateClasses.dragover);

    const files = Array.from(event.dataTransfer.files);
    this.handleFiles(files);
  };

  onInputChange = () => {
    const files = Array.from(this.inputElement.files);
    this.handleFiles(files);
  };

  onListClick = event => {
    const deleteButton = event.target.closest(this.selectors.deleteButton);
    if (!deleteButton) return;

    const items = Array.from(this.listElement.querySelectorAll(this.selectors.deleteButton));
    const indexToRemove = items.indexOf(deleteButton);
    
    if (indexToRemove !== -1) {
      this.removeFile(indexToRemove);
    };
  };

  handleFiles = files => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length !== files.length) {
      this.showError('Пожалуйста, выбирайте только изображения.');
    };

    if (this.selectedFiles.length + imageFiles.length > this.maxFiles) {
      this.showError(`Нельзя загрузить более ${this.maxFiles} фото.`);
      return;
    };

    let hasLargeFiles = false;
    let hasAddedFiles = false;

    imageFiles.forEach(file => {
      if (file.size > this.maxSizeBytes) {
        hasLargeFiles = true;
        return;
      };
      this.selectedFiles.push(file);
      hasAddedFiles = true;
    });

    if (hasLargeFiles) {
      this.showError(`Некоторые файлы превышают лимит в ${this.maxMaxSizeMb} МБ.`);
    } else if (hasAddedFiles) {
      this.clearError();
    };

    this.renderPreviews();
    this.updateInputFiles();
  };

  removeFile = index => {
    this.selectedFiles.splice(index, 1);
    this.clearError();
    this.renderPreviews();
    this.updateInputFiles();
  };

  renderPreviews = () => {
    if (this.selectedFiles.length === 0) {
      this.removeListElement();
      return;
    };

    if (!this.listElement) {
      this.createListElement();
    };

    this.listElement.querySelectorAll(this.selectors.image).forEach(img => {
      URL.revokeObjectURL(img.src);
    });
    this.listElement.textContent = '';

    this.selectedFiles.forEach(file => {
      const li = document.createElement('li');
      li.className = 'file-uploader__list-item';

      const preview = document.createElement('div');
      preview.className = 'file-uploader__preview';

      const img = document.createElement('img');
      img.className = 'file-uploader__preview-image';
      img.src = URL.createObjectURL(file);
      img.width = 110;
      img.height = 110;
      img.alt = file.name;
      img.setAttribute('data-js-file-uploader-image', '');

      const button = document.createElement('button');
      button.className = 'file-uploader__delete-file-button';
      button.type = 'button';
      button.setAttribute('data-js-file-uploader-delete-file-button', '');

      const accessibleText = document.createElement('span');
      accessibleText.className = 'visually-hidden';
      accessibleText.textContent = 'Удалить файл';

      const icon = document.createElement('span');
      icon.className = 'file-uploader__delete-file-icon';

      button.appendChild(icon);
      button.appendChild(accessibleText);
      preview.appendChild(img);
      preview.appendChild(button);
      li.appendChild(preview);
      this.listElement.appendChild(li);
    });
  };

  updateInputFiles = () => {
    const dataTransfer = new DataTransfer();
    this.selectedFiles.forEach(file => dataTransfer.items.add(file));
    this.inputElement.files = dataTransfer.files;
  };

  bindEvents() {
    this.uploaderElement.addEventListener('dragenter', this.onDragOver);
    this.uploaderElement.addEventListener('dragover', this.onDragOver);
    this.uploaderElement.addEventListener('dragleave', this.onDragLeave);
    this.uploaderElement.addEventListener('drop', this.onDrop);

    this.inputElement.addEventListener('change', this.onInputChange);
  };
}

document.querySelectorAll('[data-js-file-uploader]').forEach(uploaderElement => {
  new FileUploader(uploaderElement);
});