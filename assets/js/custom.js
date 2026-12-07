(() => {
  'use strict';

  const form = document.querySelector('#contact .php-email-form');
  if (!form) {
    return;
  }

  form.innerHTML = `
    <div class="row gy-4">
      <div class="col-md-6">
        <label class="form-label" for="contact-first-name">Vardas</label>
        <input id="contact-first-name" type="text" name="name" class="form-control" placeholder="Vardas" aria-describedby="contact-first-name-error" required>
        <div id="contact-first-name-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-6">
        <label class="form-label" for="contact-last-name">Pavardė</label>
        <input id="contact-last-name" type="text" name="surname" class="form-control" placeholder="Pavardė" aria-describedby="contact-last-name-error" required>
        <div id="contact-last-name-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-6">
        <label class="form-label" for="contact-email">El. paštas</label>
        <input id="contact-email" type="email" name="email" class="form-control" placeholder="El. paštas" aria-describedby="contact-email-error" required>
        <div id="contact-email-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-6">
        <label class="form-label" for="contact-phone">Telefono numeris</label>
        <input id="contact-phone" type="tel" name="phone" class="form-control" placeholder="+370 6xx xxxxx" inputmode="numeric" autocomplete="tel" maxlength="14" aria-describedby="contact-phone-error" required>
        <div id="contact-phone-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-12">
        <label class="form-label" for="contact-address">Adresas</label>
        <input id="contact-address" type="text" name="address" class="form-control" placeholder="Adresas" aria-describedby="contact-address-error" required>
        <div id="contact-address-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-12">
        <label class="form-label" for="contact-rating-quality">Kaip vertinate paslaugų kokybę?</label>
        <div class="d-flex align-items-center gap-3">
          <input id="contact-rating-quality" type="range" name="rating_quality" class="form-range" min="1" max="10" step="1" value="5" aria-describedby="contact-rating-quality-value contact-rating-quality-error">
          <output id="contact-rating-quality-value" for="contact-rating-quality">5</output>
        </div>
        <div id="contact-rating-quality-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-12">
        <label class="form-label" for="contact-rating-communication">Kaip vertinate bendravimą?</label>
        <div class="d-flex align-items-center gap-3">
          <input id="contact-rating-communication" type="range" name="rating_communication" class="form-range" min="1" max="10" step="1" value="5" aria-describedby="contact-rating-communication-value contact-rating-communication-error">
          <output id="contact-rating-communication-value" for="contact-rating-communication">5</output>
        </div>
        <div id="contact-rating-communication-error" class="field-error" aria-live="polite"></div>
      </div>
      <div class="col-md-12">
        <label class="form-label" for="contact-rating-recommendation">Kiek tikėtina, kad rekomenduotumėte mus?</label>
        <div class="d-flex align-items-center gap-3">
          <input id="contact-rating-recommendation" type="range" name="rating_recommendation" class="form-range" min="1" max="10" step="1" value="5" aria-describedby="contact-rating-recommendation-value contact-rating-recommendation-error">
          <output id="contact-rating-recommendation-value" for="contact-rating-recommendation">5</output>
        </div>
        <div id="contact-rating-recommendation-error" class="field-error" aria-live="polite"></div>
      </div>
      <input type="hidden" name="subject" value="Atsiliepimas iš kontaktų formos">
      <input type="hidden" name="message" value="">
      <div class="col-md-12 text-center">
        <div class="loading">Kraunama</div>
        <div class="error-message"></div>
        <div class="sent-message">Jūsų žinutė buvo išsiųsta. Ačiū!</div>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <button type="submit" disabled>Siųsti</button>
          <button type="button" class="clear-form-button">Išvalyti</button>
        </div>
      </div>
    </div>
  `;

  const results = document.createElement('div');
  results.className = 'contact-form-results';
  results.setAttribute('aria-live', 'polite');
  results.hidden = true;
  form.append(results);

  const submitButton = form.querySelector('button[type="submit"]');
  const clearButton = form.querySelector('.clear-form-button');
  const validationFields = Array.from(form.querySelectorAll('.form-control, .form-range'));
  const phoneField = form.elements.phone;

  const formatPhoneNumber = () => {
    let digits = phoneField.value.replace(/\D/g, '');
    if (digits.startsWith('00370')) {
      digits = digits.slice(5);
    } else if (digits.startsWith('370')) {
      digits = digits.slice(3);
    }
    if (digits.startsWith('0')) {
      digits = digits.slice(1);
    } else if (digits.startsWith('86')) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 8);

    let formattedNumber = '';
    if (digits) {
      formattedNumber = `+370 ${digits.slice(0, 3)}`;
      if (digits.length > 3) {
        formattedNumber += ` ${digits.slice(3)}`;
      }
    }
    phoneField.value = formattedNumber;
    phoneField.setSelectionRange(formattedNumber.length, formattedNumber.length);
  };
  phoneField.addEventListener('input', formatPhoneNumber);
  phoneField.addEventListener('change', formatPhoneNumber);

  const getFieldError = (field) => {
    const value = field.value.trim();
    if (!value) {
      return 'Šis laukas yra privalomas.';
    }
    if (field.name === 'phone' && !/^\+370 6\d{2} \d{5}$/.test(value)) {
      return 'Telefono numeris turi atitikti formatą +370 6xx xxxxx.';
    }
    if ((field.name === 'name' || field.name === 'surname') && !/^\p{L}+$/u.test(value)) {
      return 'Galima įvesti tik raides.';
    }
    if (field.type === 'email' && !field.validity.valid) {
      return 'Įveskite tinkamą el. pašto adresą.';
    }
    if (field.type === 'range') {
      const rating = Number(value);
      if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
        return 'Įvertinimas turi būti nuo 1 iki 10.';
      }
    }
    return '';
  };

  const validateField = (field) => {
    const error = getFieldError(field);
    const errorElement = form.querySelector(`#${field.id}-error`);
    const showError = field.dataset.touched === 'true' && Boolean(error);

    field.classList.toggle('is-invalid', showError);
    if (showError) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
    errorElement.textContent = showError ? error : '';
    return !error;
  };

  const validateForm = () => {
    const isValid = validationFields.map(validateField).every(Boolean);
    submitButton.disabled = !isValid;
    return isValid;
  };

  validationFields.forEach((field) => {
    const markTouchedAndValidate = () => {
      field.dataset.touched = 'true';
      validateForm();
    };
    field.addEventListener('input', markTouchedAndValidate);
    field.addEventListener('change', markTouchedAndValidate);
    field.addEventListener('blur', markTouchedAndValidate);
  });
  validateForm();

  clearButton.addEventListener('click', () => {
    form.reset();
    validationFields.forEach((field) => {
      delete field.dataset.touched;
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
      form.querySelector(`#${field.id}-error`).textContent = '';
    });
    form.querySelectorAll('input[type="range"]').forEach((slider) => {
      form.querySelector(`#${slider.id}-value`).value = slider.value;
    });
    form.querySelectorAll('.loading, .error-message, .sent-message').forEach((message) => {
      message.classList.remove('d-block');
    });
    results.replaceChildren();
    results.hidden = true;
    validateForm();
  });

  form.querySelectorAll('input[type="range"]').forEach((slider) => {
    const output = form.querySelector(`#${slider.id}-value`);
    slider.addEventListener('input', () => {
      output.value = slider.value;
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!validateForm()) {
      validationFields.forEach((field) => {
        field.dataset.touched = 'true';
      });
      validateForm();
      return;
    }

    const formData = {
      'Vardas': form.elements.name.value.trim(),
      'Pavardė': form.elements.surname.value.trim(),
      'El. paštas': form.elements.email.value.trim(),
      'Telefono numeris': form.elements.phone.value.trim(),
      'Adresas': form.elements.address.value.trim(),
      'Paslaugų kokybė': Number(form.elements.rating_quality.value),
      'Bendravimas': Number(form.elements.rating_communication.value),
      'Rekomendacijos tikimybė': Number(form.elements.rating_recommendation.value)
    };
    const ratings = [
      formData['Paslaugų kokybė'],
      formData['Bendravimas'],
      formData['Rekomendacijos tikimybė']
    ];
    const average = (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(2);

    const details = [
      `Pavardė: ${formData['Pavardė']}`,
      `Telefono numeris: ${formData['Telefono numeris']}`,
      `Adresas: ${formData['Adresas']}`,
      `Paslaugų kokybė: ${formData['Paslaugų kokybė']}/10`,
      `Bendravimas: ${formData['Bendravimas']}/10`,
      `Rekomendacijos tikimybė: ${formData['Rekomendacijos tikimybė']}/10`
    ];
    form.elements.message.value = details.join('\n');

    console.log(formData);
    results.replaceChildren();
    Object.entries(formData).forEach(([label, value]) => {
      const line = document.createElement('p');
      line.className = 'mb-1';
      line.textContent = `${label}: ${value}`;
      results.append(line);
    });
    const averageLine = document.createElement('p');
    averageLine.className = 'contact-form-average mb-0';
    averageLine.textContent = `${formData['Vardas']} ${formData['Pavardė']}: ${average}`;
    results.append(averageLine);
    results.hidden = false;
  }, true);
})();