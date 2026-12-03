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

    // Подсвечиваем не заполненные места вида [ВПИШИТЕ: ...] / [ЗАГЛУШКА: ...]
    const setModalText = (element, text) => {
      element.textContent = text;
      element.classList.toggle('stub', /\[(ВПИШИТЕ|ЗАГЛУШКА)[:\]\s]/.test(text));
    };

    const openWorkModal = (card) => {
      const type = card.querySelector('.work-card-type');
      const title = card.querySelector('.work-card-title');
      const trigger = card.querySelector('.work-card-button');

      lastFocusedElement = trigger;
      modalType.textContent = type ? type.textContent : '';
      modalTitle.textContent = title ? title.textContent : '';
      setModalText(modalTask, card.dataset.task || '');
      setModalText(modalSolution, card.dataset.solution || '');
      setModalText(modalResult, card.dataset.result || '');
      setModalText(modalTech, card.dataset.tech || '');
      modalDemo.href = card.dataset.demo || '#';
      // У карточек без data-demo кнопку демо в окне не показываем
      modalDemo.hidden = !card.dataset.demo;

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
