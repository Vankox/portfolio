(() => {
  'use strict';

  const header = document.querySelector('header');
  const nav = document.getElementById('primary-nav');
  const menuToggle = document.getElementById('menu-toggle');

  // Мобильное меню
  if (nav && menuToggle) {
    const setMenuOpen = (isOpen) => {
      nav.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    // На десктопе меню всегда видно — сбрасываем мобильное состояние
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
      if (event.matches) setMenuOpen(false);
    });
  }

  // Подсветка активного пункта меню при прокрутке
  const navLinks = nav ? Array.from(nav.querySelectorAll('.nav-link')) : [];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Учитываем и высоту шапки, и scroll-padding-top, чтобы активный пункт
  // совпадал с секцией, к которой привёл якорь
  const getScrollOffset = () => {
    const headerHeight = header ? header.offsetHeight : 0;
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return Math.max(headerHeight, scrollPadding) + 1;
  };

  const setActiveLink = () => {
    if (!sections.length) return;

    const offset = getScrollOffset();
    let activeSection = null;

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      activeSection = sections[sections.length - 1];
    } else {
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= offset) {
          activeSection = section;
        }
      });
    }

    navLinks.forEach((link) => {
      if (activeSection && link.getAttribute('href') === `#${activeSection.id}`) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  let isTicking = false;
  const handleScroll = () => {
    if (isTicking) return;
    isTicking = true;
    window.requestAnimationFrame(() => {
      setActiveLink();
      isTicking = false;
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll);
  window.addEventListener('load', setActiveLink);
  setActiveLink();

  // Валидация формы контактов
  const form = document.getElementById('contact-form');

  if (form) {
    const submitButton = document.getElementById('form-submit');
    const status = document.getElementById('form-status');
    let sentTimer = null;

    const fields = [
      {
        input: form.querySelector('#name'),
        error: document.getElementById('name-error'),
        validate(value) {
          const name = value.trim();
          if (!name) return 'Укажите имя.';
          if (name.length < 2) return 'Имя должно содержать хотя бы 2 символа.';
          return '';
        },
      },
      {
        input: form.querySelector('#contact'),
        error: document.getElementById('contact-error'),
        validate(value) {
          const contact = value.trim();
          if (!contact) return 'Укажите контакт для связи.';

          const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact);
          const isPhone = /^\+?[\d\s()-]{7,}$/.test(contact) && contact.replace(/\D/g, '').length >= 7;
          const isTelegram = /^@[a-zA-Z0-9_]{4,}$/.test(contact);

          if (!isEmail && !isPhone && !isTelegram) {
            return 'Укажите почту, телефон или @username в Telegram.';
          }
          return '';
        },
      },
      {
        input: form.querySelector('#task'),
        error: document.getElementById('task-error'),
        validate(value) {
          const task = value.trim();
          if (!task) return 'Опишите задачу.';
          if (task.length < 10) return 'Добавьте детали — минимум 10 символов.';
          return '';
        },
      },
      {
        input: form.querySelector('#consent'),
        error: document.getElementById('consent-error'),
        validate(value, input) {
          if (!input.checked) return 'Подтвердите согласие на обработку персональных данных.';
          return '';
        },
      },
    ];

    const setFieldError = (field, message) => {
      const { input, error } = field;

      if (message) {
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        error.textContent = message;
      } else {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        error.textContent = '';
      }
    };

    const validateField = (field) => {
      const message = field.validate(field.input.value, field.input);
      setFieldError(field, message);
      return !message;
    };

    fields.forEach((field) => {
      const eventName = field.input.type === 'checkbox' ? 'change' : 'input';
      field.input.addEventListener(eventName, () => {
        if (field.input.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      let firstInvalid = null;

      fields.forEach((field) => {
        if (!validateField(field) && !firstInvalid) {
          firstInvalid = field.input;
        }
      });

      if (firstInvalid) {
        status.textContent = '';
        firstInvalid.focus();
        return;
      }

      // Имитация отправки: реальный запрос появится на следующем этапе
      form.reset();
      fields.forEach((field) => setFieldError(field, ''));
      status.textContent = 'Спасибо! Сообщение отправлено — я свяжусь с вами.';

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Отправлено';

        // Возвращаем кнопку в рабочее состояние, чтобы можно было отправить ещё одно сообщение
        window.clearTimeout(sentTimer);
        sentTimer = window.setTimeout(() => {
          submitButton.disabled = false;
          submitButton.textContent = 'Отправить';
        }, 3000);
      }
    });
  }

  // Фильтр работ по категориям
  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  if (filterButtons.length && workCards.length) {
    const applyFilter = (filter) => {
      workCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const isVisible = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !isVisible);
      });

      filterButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
      });
    };

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => applyFilter(button.dataset.filter));
    });
  }

  // Модальное окно работы
  const workModal = document.getElementById('work-modal');
  const worksGrid = document.getElementById('works-grid');

  if (workModal && worksGrid) {
    const modalType = document.getElementById('work-modal-type');
    const modalTitle = document.getElementById('work-modal-title');
    const modalTask = document.getElementById('work-modal-task');
    const modalSolution = document.getElementById('work-modal-solution');
    const modalResult = document.getElementById('work-modal-result');
    const modalTech = document.getElementById('work-modal-tech');
    const modalDemo = document.getElementById('work-modal-demo');
    const modalClose = document.getElementById('work-modal-close');
    let lastFocusedElement = null;

    const openWorkModal = (card) => {
      const type = card.querySelector('.work-card-type');
      const title = card.querySelector('.work-card-title');
      const trigger = card.querySelector('.work-card-button');

      lastFocusedElement = trigger;
      modalType.textContent = type ? type.textContent : '';
      modalTitle.textContent = title ? title.textContent : '';
      modalTask.textContent = card.dataset.task || '';
      modalSolution.textContent = card.dataset.solution || '';
      modalResult.textContent = card.dataset.result || '';
      modalTech.textContent = card.dataset.tech || '';
      modalDemo.href = card.dataset.demo || '#';

      workModal.showModal();
      document.body.classList.add('modal-open');
      modalClose.focus();
    };

    worksGrid.addEventListener('click', (event) => {
      const card = event.target.closest('.work-card');
      if (card) openWorkModal(card);
    });

    modalClose.addEventListener('click', () => workModal.close());

    // Клик по фону закрывает окно
    workModal.addEventListener('click', (event) => {
      if (event.target === workModal) workModal.close();
    });

    workModal.addEventListener('close', () => {
      document.body.classList.remove('modal-open');

      if (lastFocusedElement && document.contains(lastFocusedElement)) {
        lastFocusedElement.focus();
      }
      lastFocusedElement = null;
    });

    // Ссылка на демо пока заглушка — не даём странице прыгать наверх
    modalDemo.addEventListener('click', (event) => {
      if (modalDemo.getAttribute('href') === '#') event.preventDefault();
    });
  }

  // Плавное появление секций при прокрутке
  const revealSections = Array.from(document.querySelectorAll('.reveal'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (revealSections.length) {
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      revealSections.forEach((section) => section.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: '0px 0px -15% 0px' }
      );

      revealSections.forEach((section) => revealObserver.observe(section));
    }
  }
})();
