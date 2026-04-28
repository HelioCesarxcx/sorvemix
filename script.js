/* ============================================================
   SORVEMIX — script.js
   Funcionalidades:
   - Navbar com efeito ao scroll
   - Scroll suave
   - Inicialização do AOS
   - Máscara de telefone
   - Validação do formulário
   - Geração de link WhatsApp
   - Configuração do carrossel
============================================================ */

/* ── Número do WhatsApp (substitua pelo número real) ── */
const WHATSAPP_NUMBER = '5583999990000'; // Formato: 55 + DDD + número

/* ============================================================
   NAVBAR — efeito ao rolar
============================================================ */
(function initNavbar() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  const handleScroll = () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Verifica estado inicial
})();

/* ============================================================
   FECHAR MENU MOBILE ao clicar em link
============================================================ */
(function initMobileMenu() {
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  const navCollapse = document.getElementById('navMenu');
  if (!navCollapse) return;

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
      if (bsCollapse) bsCollapse.hide();
    });
  });
})();

/* ============================================================
   AOS — Animate On Scroll
============================================================ */
(function initAOS() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
    });
  }
})();

/* ============================================================
   MÁSCARA DE TELEFONE
   Formata: (00) 00000-0000
============================================================ */
(function initPhoneMask() {
  const phoneInput = document.getElementById('telefone');
  if (!phoneInput) return;

  phoneInput.addEventListener('input', function () {
    let val = this.value.replace(/\D/g, ''); // Remove não-dígitos
    if (val.length > 11) val = val.slice(0, 11);

    let formatted = '';
    if (val.length > 0)  formatted  = '(' + val.slice(0, 2);
    if (val.length > 2)  formatted += ') ' + val.slice(2, 7);
    if (val.length > 7)  formatted += '-' + val.slice(7, 11);
    else if (val.length > 2) formatted += val.slice(7);

    this.value = formatted;
  });
})();

/* ============================================================
   DATA MÍNIMA — impede datas passadas no agendamento
============================================================ */
(function setMinDate() {
  const dataInput = document.getElementById('data');
  if (!dataInput) return;

  const today = new Date().toISOString().split('T')[0];
  dataInput.setAttribute('min', today);
})();

/* ============================================================
   VALIDAÇÃO DO FORMULÁRIO
   Retorna { valid: bool, errors: string[] }
============================================================ */
function validateForm(fields) {
  const errors = [];

  if (!fields.nome || fields.nome.trim().length < 3) {
    errors.push('Por favor, informe seu nome completo.');
  }

  const phoneDigits = fields.telefone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    errors.push('Telefone inválido. Use o formato (00) 00000-0000.');
  }

  if (!fields.data) {
    errors.push('Por favor, selecione a data do pedido.');
  }

  if (!fields.hora) {
    errors.push('Por favor, informe o horário desejado.');
  }

  if (!fields.tipo) {
    errors.push('Por favor, selecione o tipo de pedido.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/* ============================================================
   EXIBIR ALERTA NO FORMULÁRIO
============================================================ */
function showAlert(message, type = 'error') {
  const alertEl = document.getElementById('formAlert');
  if (!alertEl) return;

  alertEl.className = `form-alert ${type}`;
  alertEl.textContent = message;
  alertEl.classList.remove('d-none');

  // Esconde após 6 segundos
  setTimeout(() => alertEl.classList.add('d-none'), 6000);
}

/* ============================================================
   FORMATAR DATA para exibição humana (DD/MM/AAAA)
============================================================ */
function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

/* ============================================================
   FORMATAR HORA (HH:MM)
============================================================ */
function formatTime(timeStr) {
  return timeStr || '';
}

/* ============================================================
   GERAR LINK WHATSAPP
============================================================ */
function buildWhatsAppLink(fields) {
  const message =
    `Olá, gostaria de fazer um agendamento na Sorvemix!\n\n` +
    `Nome: ${fields.nome.trim()}\n` +
    `Telefone: ${fields.telefone}\n` +
    `Data: ${formatDate(fields.data)}\n` +
    `Hora: ${formatTime(fields.hora)}\n` +
    `Tipo de pedido: ${fields.tipo}\n` +
    `Observações: ${fields.obs.trim() || 'Nenhuma'}`;

  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

/* ============================================================
   EVENTO DE SUBMIT — BOTÃO AGENDAR
============================================================ */
(function initFormSubmit() {
  const btn = document.getElementById('btnAgendar');
  if (!btn) return;

  btn.addEventListener('click', function () {
    // Coleta valores do formulário
    const fields = {
      nome:      document.getElementById('nome')?.value     || '',
      telefone:  document.getElementById('telefone')?.value || '',
      data:      document.getElementById('data')?.value     || '',
      hora:      document.getElementById('hora')?.value     || '',
      tipo:      document.getElementById('tipo')?.value     || '',
      obs:       document.getElementById('obs')?.value      || '',
    };

    // Valida
    const { valid, errors } = validateForm(fields);

    if (!valid) {
      showAlert(errors[0]); // Exibe o primeiro erro
      return;
    }

    // Gera e abre link do WhatsApp em nova aba
    const link = buildWhatsAppLink(fields);
    window.open(link, '_blank', 'noopener,noreferrer');
  });
})();

/* ============================================================
   SCROLL SUAVE PARA ÂNCORAS (complemento ao CSS scroll-behavior)
   Considera a altura da navbar fixa
============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navHeight = document.getElementById('mainNav')?.offsetHeight || 70;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   EFEITO DE ENTRADA DOS NÚMEROS DO HERO (contador animado)
============================================================ */
(function initCounterAnimation() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = el.textContent;
    const isPercent = target.includes('%');
    const isPlus    = target.includes('+');
    const isK       = target.includes('k');
    let numericTarget = parseFloat(target.replace(/[^0-9.]/g, ''));

    if (isNaN(numericTarget)) return;

    let start = 0;
    const duration = 1600;
    const step = 16; // ~60fps
    const increment = numericTarget / (duration / step);

    const timer = setInterval(() => {
      start = Math.min(start + increment, numericTarget);
      let display = Math.floor(start).toString();
      if (isK)       display += 'k';
      if (isPlus)    display += '+';
      if (isPercent) display += '%';
      el.textContent = display;

      if (start >= numericTarget) {
        el.textContent = target; // Restaura texto original exato
        clearInterval(timer);
      }
    }, step);
  };

  // Usa IntersectionObserver para disparar ao entrar na viewport
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
})();

/* ============================================================
   HIGHLIGHT DO LINK DA NAVBAR conforme seção visível
============================================================ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.remove('active'));
          const activeLink = document.querySelector(
            `#navMenu .nav-link[href="#${entry.target.id}"]`
          );
          if (activeLink) activeLink.classList.add('active');
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(section => observer.observe(section));
})();
