const pageUrls = {
  about:   '?about',
  contact: '?contact',
  gallery: '?gallery'
};

// Globalna funkcja onload dla explicit reCAPTCHA
function onRecaptchaLoad() {
  // Można tu coś zrobić po załadowaniu skryptu, ale nie jest wymagane
  console.log('reCAPTCHA załadowany');
}

function init() {
  renderFromUrl();

  // Theme toggle – delegacja zdarzeń
  document.addEventListener('click', e => {
    if (e.target.id === 'theme-toggle') {
      document.body.classList.toggle('dark-mode');
    }
  });
}

function renderFromUrl() {
  const query = window.location.search;

  if      (query === pageUrls.contact) renderContact();
  else if (query === pageUrls.gallery) renderGallery();
  else                                 renderAbout();
}

// Linki nawigacyjne
document.querySelector('#about-link').addEventListener('click', e => {
  e.preventDefault();
  history.pushState({}, 'O mnie', pageUrls.about);
  document.title = 'O mnie';
  renderAbout();
});

document.querySelector('#contact-link').addEventListener('click', e => {
  e.preventDefault();
  history.pushState({}, 'Kontakt', pageUrls.contact);
  document.title = 'Kontakt';
  renderContact();
});

document.querySelector('#gallery-link').addEventListener('click', e => {
  e.preventDefault();
  history.pushState({}, 'Galeria', pageUrls.gallery);
  document.title = 'Galeria';
  renderGallery();
});

function renderAbout() {
  document.querySelector('main').innerHTML = `
    <h1 class="title">O mnie</h1>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
    <p>Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
  `;
}

function renderContact() {
  document.querySelector('main').innerHTML = `
    <h1 class="title">Kontakt</h1>
    <form id="contact-form">
      <label for="name">Imię i nazwisko</label>
      <input type="text" id="name" name="name" required>
      <div class="error" id="name-error"></div>

      <label for="email">Email</label>
      <input type="email" id="email" name="email" required>
      <div class="error" id="email-error"></div>

      <label for="message">Wiadomość</label>
      <textarea id="message" name="message" required rows="5"></textarea>
      <div class="error" id="message-error"></div>

      <!-- Miejsce na reCAPTCHA -->
      <div id="recaptcha-container"></div>
      <div class="error" id="recaptcha-error"></div>

      <button type="submit">Wyślij</button>
    </form>
  `;

  // Ręczne renderowanie reCAPTCHA po wstawieniu HTML
  if (typeof grecaptcha !== 'undefined' && grecaptcha.render) {
    grecaptcha.render('recaptcha-container', {
      'sitekey': '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI', // testowy klucz
      'theme': document.body.classList.contains('dark-mode') ? 'dark' : 'light'
    });
  } else {
    console.warn('grecaptcha nie jest jeszcze załadowany');
  }

  // Listener submit – po renderze formularza
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const captchaResponse = grecaptcha ? grecaptcha.getResponse() : '';

      if (validateContactForm(captchaResponse)) {
        alert('Wiadomość wysłana pomyślnie! (test – nie ma backendu)');
        form.reset();
        if (grecaptcha && grecaptcha.reset) grecaptcha.reset();
      }
    });
  }
}

function validateContactForm(captchaResponse) {
  let valid = true;

  const name    = document.getElementById('name')?.value.trim()    || '';
  const email   = document.getElementById('email')?.value.trim()   || '';
  const message = document.getElementById('message')?.value.trim() || '';

  document.querySelectorAll('#contact-form .error').forEach(el => el.textContent = '');

  if (name.length < 2) {
    document.getElementById('name-error').textContent = 'Minimum 2 znaki';
    valid = false;
  }
  if (!email.includes('@') || email.length < 5) {
    document.getElementById('email-error').textContent = 'Nieprawidłowy email';
    valid = false;
  }
  if (message.length < 10) {
    document.getElementById('message-error').textContent = 'Minimum 10 znaków';
    valid = false;
  }
  if (!captchaResponse) {
    document.getElementById('recaptcha-error').textContent = 'Zaznacz reCAPTCHA';
    valid = false;
  }

  return valid;
}

function renderGallery() {
  // ←←← Twoje zdjęcia – zmień nazwy jeśli inne
  const galleryImages = [
    'images/01.jpg',
    'images/02.jpg',
    'images/03.jpg',
    'images/04.jpg',
    'images/05.jpg',
    'images/06.jpg',
    'images/07.jpg',
    'images/08.jpg',
    'images/09.jpg'
  ];

  let html = `
    <h1 class="title">Galeria</h1>
    <div class="gallery">
  `;

  galleryImages.forEach((src, i) => {
    html += `
      <img 
        src="${src}" 
        alt="Zdjęcie ${i+1}" 
        loading="lazy"
        data-full="${src}"
        onclick="openModal(this)"
      >
    `;
  });

  html += `
    </div>

    <div id="modal" class="modal" onclick="closeModal(event)">
      <span class="close" onclick="closeModal(event)">×</span>
      <img id="modal-img" src="" alt="Powiększone zdjęcie">
    </div>
  `;

  document.querySelector('main').innerHTML = html;
}

function openModal(img) {
  document.getElementById('modal').style.display = 'flex';
  document.getElementById('modal-img').src = img.dataset.full;
}

function closeModal(e) {
  if (e.target.classList.contains('modal') || e.target.classList.contains('close')) {
    document.getElementById('modal').style.display = 'none';
  }
}

window.onpopstate = renderFromUrl;

window.addEventListener('DOMContentLoaded', init);