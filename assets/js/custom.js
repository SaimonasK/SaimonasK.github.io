(() => {
  'use strict';

  const skillKanban = [
    { name: 'Python', status: 'Mokomasi', xp: 60 },
    { name: 'Mašininis mokymasis', status: 'Mokomasi', xp: 50 },
    { name: 'Duomenų analizė', status: 'Atlikta', xp: 45 },
    { name: 'SQL', status: 'Mokomasi', xp: 40 },
    { name: 'JavaScript', status: 'Planuojama', xp: 35 },
    { name: 'Neuroniniai tinklai', status: 'Planuojama', xp: 40 },
    { name: 'Duomenų anotavimas', status: 'Atlikta', xp: 40 },
    { name: 'Git ir GitHub', status: 'Planuojama', xp: 30 }
  ];
  const skillLevels = [
    { level: 1, xpRange: '0–49 XP', minXp: 0, maxXp: 49, rank: 'Pradedantysis' },
    { level: 2, xpRange: '50–149 XP', minXp: 50, maxXp: 149, rank: 'Praktikantas' },
    { level: 3, xpRange: '150–299 XP', minXp: 150, maxXp: 299, rank: 'Specialistas' },
    { level: 4, xpRange: '≥300 XP', minXp: 300, maxXp: null, rank: 'Profesionalas' }
  ];
  const skillAchievements = [
    {
      id: 'skill-discoverer',
      title: 'Įgūdžių atradėjas',
      description: 'Atlikite bent 1 įgūdį.',
      isUnlocked: ({ completedCount }) => completedCount >= 1
    },
    {
      id: 'skill-master',
      title: 'Įgūdžių meistras',
      description: 'Atlikite bent 4 įgūdžius.',
      isUnlocked: ({ completedCount }) => completedCount >= 4
    },
    {
      id: 'skill-expert',
      title: 'Įgūdžių ekspertas',
      description: 'Pasiekite 4 lygį.',
      isUnlocked: ({ currentLevel }) => currentLevel.level === 4
    }
  ];
  const skillStatusStorageKey = 'saimonask.skill-kanban.statuses.v1';
  const competencyStorageKey = 'saimonask.competencies.v1';

  const initSkillKanban = () => {
    const board = document.querySelector('#skill-kanban-board');
    const total = document.querySelector('#skill-kanban-total');
    const levelOutput = document.querySelector('#skill-kanban-level');
    const rankOutput = document.querySelector('#skill-kanban-rank');
    const rankRows = document.querySelector('#skill-rank-rows');
    const progressLabel = document.querySelector('#skill-xp-progress-label');
    const progressPercent = document.querySelector('#skill-xp-progress-percent');
    const progressRange = document.querySelector('#skill-xp-progress-range');
    const progressTrack = document.querySelector('#skill-xp-progress-track');
    const progressBar = document.querySelector('#skill-xp-progress-bar');
    const totalSkillCount = document.querySelector('#skill-total-count');
    const completedSkillCount = document.querySelector('#skill-completed-count');
    const completedSkillPercent = document.querySelector('#skill-completed-percent');
    const achievementsList = document.querySelector('#skill-achievements-list');
    const levelAvatar = document.querySelector('#skill-level-avatar-image');
    const levelAvatarLabel = document.querySelector('#skill-level-avatar-label');
    if (
      !board || !total || !levelOutput || !rankOutput || !rankRows
      || !progressLabel || !progressPercent || !progressRange || !progressTrack || !progressBar
      || !totalSkillCount || !completedSkillCount || !completedSkillPercent
      || !achievementsList
      || !levelAvatar || !levelAvatarLabel
    ) {
      return;
    }

    const statuses = ['Planuojama', 'Mokomasi', 'Atlikta'];
    const restoreSkillStatuses = () => {
      let savedStatuses;
      try {
        const storedStatuses = window.localStorage.getItem(skillStatusStorageKey);
        if (storedStatuses === null) {
          return;
        }
        savedStatuses = JSON.parse(storedStatuses);
      } catch (error) {
        console.error('Nepavyko atkurti įgūdžių būsenų iš vietinės saugyklos.', error);
        return;
      }

      if (!savedStatuses || typeof savedStatuses !== 'object' || Array.isArray(savedStatuses)) {
        console.error('Vietinėje saugykloje rastas netinkamas įgūdžių būsenų formatas.');
        return;
      }

      skillKanban.forEach((skill) => {
        if (!Object.prototype.hasOwnProperty.call(savedStatuses, skill.name)) {
          return;
        }

        const savedStatus = savedStatuses[skill.name];
        if (!statuses.includes(savedStatus)) {
          console.error(`Nepavyko atkurti netinkamos įgūdžio „${skill.name}“ būsenos.`);
          return;
        }
        skill.status = savedStatus;
      });
    };

    const saveSkillStatuses = () => {
      const savedStatuses = {};
      skillKanban.forEach((skill) => {
        savedStatuses[skill.name] = skill.status;
      });

      try {
        window.localStorage.setItem(skillStatusStorageKey, JSON.stringify(savedStatuses));
      } catch (error) {
        console.error('Nepavyko išsaugoti įgūdžių būsenų vietinėje saugykloje.', error);
      }
    };

    restoreSkillStatuses();

    const updateLevelAvatar = (level, rank) => {
      let avatarPath;
      if (level === 1) {
        avatarPath = 'assets/img/1.svg';
      } else if (level === 2) {
        avatarPath = 'assets/img/2.svg';
      } else if (level === 3) {
        avatarPath = 'assets/img/3.svg';
      } else {
        avatarPath = 'assets/img/4.svg';
      }

      levelAvatar.src = avatarPath;
      levelAvatar.alt = `Personažas: ${level} lygis, ${rank}`;
      levelAvatarLabel.textContent = `${level} lygis · ${rank}`;
    };

    const tableRows = skillLevels.map((skillLevel) => {
      const row = document.createElement('tr');
      row.dataset.level = String(skillLevel.level);
      [skillLevel.level, skillLevel.xpRange, skillLevel.rank].forEach((value) => {
        const cell = document.createElement('td');
        cell.textContent = String(value);
        row.append(cell);
      });
      rankRows.append(row);
      return row;
    });

    const achievementCards = skillAchievements.map((achievement) => {
      const card = document.createElement('article');
      card.className = 'skill-achievement-card is-locked';
      card.dataset.achievementId = achievement.id;

      const icon = document.createElement('span');
      icon.className = 'skill-achievement-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '○';

      const details = document.createElement('div');
      details.className = 'skill-achievement-details';

      const title = document.createElement('h5');
      title.className = 'skill-achievement-title';
      title.textContent = achievement.title;

      const description = document.createElement('p');
      description.className = 'skill-achievement-description';
      description.textContent = achievement.description;

      const state = document.createElement('span');
      state.className = 'skill-achievement-state';
      state.textContent = 'Neatrakinta';

      details.append(title, description, state);
      card.append(icon, details);
      achievementsList.append(card);
      return { achievement, card, icon, state };
    });

    const updateAchievements = (progress) => {
      achievementCards.forEach(({ achievement, card, icon, state }) => {
        const isUnlocked = achievement.isUnlocked(progress);
        const stateLabel = isUnlocked ? 'Atrakinta' : 'Neatrakinta';
        card.classList.toggle('is-unlocked', isUnlocked);
        card.classList.toggle('is-locked', !isUnlocked);
        card.setAttribute('aria-label', `${achievement.title}. ${stateLabel}. ${achievement.description}`);
        icon.textContent = isUnlocked ? '✓' : '○';
        state.textContent = stateLabel;
      });
    };

    const renderBoard = () => {
      board.replaceChildren();
      statuses.forEach((status) => {
        const skills = skillKanban
          .map((skill, index) => ({ skill, index }))
          .filter(({ skill }) => skill.status === status);
        const column = document.createElement('div');
        column.className = 'col-lg-4';

        const panel = document.createElement('section');
        panel.className = 'skill-kanban-column';
        panel.setAttribute('aria-label', status);

        const heading = document.createElement('div');
        heading.className = 'skill-kanban-column-heading';

        const title = document.createElement('h4');
        title.textContent = status;

        const count = document.createElement('span');
        count.className = 'skill-kanban-count';
        count.textContent = String(skills.length);
        heading.append(title, count);

        const cards = document.createElement('div');
        cards.className = 'skill-kanban-cards';
        skills.forEach(({ skill, index }) => {
          const card = document.createElement('article');
          card.className = 'skill-kanban-card';

          const name = document.createElement('h5');
          name.className = 'skill-kanban-card-name';
          name.textContent = skill.name;

          const xp = document.createElement('span');
          xp.className = 'skill-kanban-xp';
          xp.textContent = `${skill.xp} XP`;

          const statusSelect = document.createElement('select');
          statusSelect.className = 'form-select skill-kanban-status';
          statusSelect.id = `skill-status-${index}`;
          statusSelect.setAttribute('aria-label', `${skill.name} būsena`);
          statuses.forEach((optionStatus) => {
            const option = document.createElement('option');
            option.value = optionStatus;
            option.textContent = optionStatus;
            option.selected = optionStatus === skill.status;
            statusSelect.append(option);
          });
          statusSelect.addEventListener('change', () => {
            skill.status = statusSelect.value;
            saveSkillStatuses();
            refreshSkillKanban(index);
          });

          card.append(name, xp, statusSelect);
          cards.append(card);
        });

        panel.append(heading, cards);
        column.append(panel);
        board.append(column);
      });
    };

    const calculateProgress = () => {
      const completedSkills = skillKanban.filter((skill) => skill.status === 'Atlikta');
      const completedXp = completedSkills.reduce((sum, skill) => sum + skill.xp, 0);
      const completedCount = completedSkills.length;
      const completedPercent = skillKanban.length
        ? Number(((completedCount / skillKanban.length) * 100).toFixed(1))
        : 0;
      const currentLevel = skillLevels.find((skillLevel) => (
        completedXp >= skillLevel.minXp && (skillLevel.maxXp === null || completedXp <= skillLevel.maxXp)
      ));
      const currentLevelIndex = skillLevels.indexOf(currentLevel);
      const isMaxLevel = currentLevelIndex === skillLevels.length - 1;
      const nextLevel = skillLevels[currentLevelIndex + 1];
      const progressStartXp = currentLevel.minXp;
      const progressEndXp = isMaxLevel ? progressStartXp : nextLevel.minXp;
      const progressXp = completedXp - progressStartXp;
      const progressXpRange = progressEndXp - progressStartXp;
      const progressValue = isMaxLevel
        ? 100
        : Math.round((progressXp / progressXpRange) * 100);

      return {
        completedXp,
        completedCount,
        completedPercent,
        currentLevel,
        nextLevel,
        isMaxLevel,
        progressXp,
        progressXpRange,
        progressStartXp,
        progressEndXp,
        progressValue
      };
    };

    const renderProgress = (progress) => {
      const {
        completedXp,
        completedCount,
        completedPercent,
        currentLevel,
        nextLevel,
        isMaxLevel,
        progressXp,
        progressXpRange,
        progressStartXp,
        progressEndXp,
        progressValue
      } = progress;

      totalSkillCount.textContent = String(skillKanban.length);
      completedSkillCount.textContent = String(completedCount);
      completedSkillPercent.textContent = `${completedPercent}%`;
      total.textContent = `Bendras patirties taškų kiekis: ${completedXp} XP (${completedCount} atlikti iš ${skillKanban.length})`;
      levelOutput.textContent = String(currentLevel.level);
      rankOutput.textContent = currentLevel.rank;
      updateLevelAvatar(currentLevel.level, currentLevel.rank);
      updateAchievements(progress);
      progressLabel.textContent = isMaxLevel
        ? 'Maksimalus lygis pasiektas'
        : `Progresas iki ${nextLevel.level} lygio`;
      progressPercent.textContent = `${progressValue}%`;
      progressRange.textContent = isMaxLevel
        ? `${skillLevels[skillLevels.length - 1].minXp}+ XP`
        : `${progressXp} / ${progressXpRange} XP (nuo ${progressStartXp} iki ${progressEndXp} XP)`;
      progressTrack.setAttribute('aria-valuenow', String(progressValue));
      progressTrack.setAttribute(
        'aria-valuetext',
        isMaxLevel
          ? '100 %, pasiektas maksimalus lygis'
          : `${progressValue} % iki ${nextLevel.level} lygio`
      );
      progressBar.style.width = `${progressValue}%`;
      tableRows.forEach((row) => {
        row.classList.toggle('is-current', row.dataset.level === String(currentLevel.level));
      });
    };

    const refreshSkillKanban = (focusIndex) => {
      renderBoard();
      renderProgress(calculateProgress());
      if (Number.isInteger(focusIndex)) {
        board.querySelector(`#skill-status-${focusIndex}`).focus();
      }
    };

    refreshSkillKanban();
  };

  initSkillKanban();

  const initCompetencyProgress = () => {
    const form = document.querySelector('#competency-form');
    if (!form) {
      return;
    }

    const nameInput = form.querySelector('#competency-name');
    const progressInput = form.querySelector('#competency-progress-input');
    const progressOutput = form.querySelector('#competency-progress-value');
    const list = document.querySelector('#competency-list');
    const status = form.querySelector('#competency-status');
    let competencies = [];
    let nextId = 0;

    const restoreCompetencies = () => {
      let storedCompetencies;
      try {
        const storedValue = window.localStorage.getItem(competencyStorageKey);
        if (storedValue === null) {
          return;
        }
        storedCompetencies = JSON.parse(storedValue);
      } catch (error) {
        console.error('Nepavyko atkurti kompetencijų iš vietinės saugyklos.', error);
        return;
      }

      if (!Array.isArray(storedCompetencies)) {
        console.error('Vietinėje saugykloje rastas netinkamas kompetencijų formatas.');
        return;
      }

      const savedIds = new Set();
      const savedNames = new Set();
      storedCompetencies.forEach((item) => {
        if (
          !item || typeof item !== 'object'
          || !Number.isSafeInteger(item.id) || item.id < 1
          || typeof item.name !== 'string' || !item.name.trim()
          || !Number.isInteger(item.progress) || item.progress < 0 || item.progress > 100
        ) {
          console.error('Vietinėje saugykloje rastas netinkamas kompetencijos įrašas.');
          return;
        }

        const name = item.name.trim();
        const normalizedName = name.toLocaleLowerCase();
        if (savedIds.has(item.id) || savedNames.has(normalizedName)) {
          console.error('Vietinėje saugykloje rastas pasikartojantis kompetencijos įrašas.');
          return;
        }

        savedIds.add(item.id);
        savedNames.add(normalizedName);
        competencies.push({ id: item.id, name, progress: item.progress });
        nextId = Math.max(nextId, item.id);
      });
    };

    const saveCompetencies = () => {
      try {
        window.localStorage.setItem(competencyStorageKey, JSON.stringify(competencies));
      } catch (error) {
        console.error('Nepavyko išsaugoti kompetencijų vietinėje saugykloje.', error);
      }
    };

    const setStatus = (message, isError = false) => {
      status.textContent = message;
      status.classList.toggle('text-danger', isError);
      status.classList.toggle('text-success', Boolean(message) && !isError);
    };

    const renderCompetencies = () => {
      list.replaceChildren();
      if (competencies.length === 0) {
        const emptyMessage = document.createElement('p');
        emptyMessage.className = 'competency-empty mb-0';
        emptyMessage.textContent = 'Kompetencijų dar nėra. Pridėkite pirmąją naudodami formą.';
        list.append(emptyMessage);
        return;
      }

      competencies.forEach((competency) => {
        const column = document.createElement('div');
        column.className = 'col-md-6';

        const card = document.createElement('article');
        card.className = 'competency-card';

        const header = document.createElement('div');
        header.className = 'competency-card-header';

        const title = document.createElement('h3');
        title.className = 'competency-card-title';
        title.textContent = competency.name;

        const removeButton = document.createElement('button');
        removeButton.className = 'competency-remove-button';
        removeButton.type = 'button';
        removeButton.textContent = 'Pašalinti';
        removeButton.setAttribute('aria-label', `Pašalinti kompetenciją ${competency.name}`);
        removeButton.addEventListener('click', () => {
          competencies = competencies.filter((item) => item.id !== competency.id);
          saveCompetencies();
          setStatus(`Kompetencija „${competency.name}“ pašalinta.`);
          renderCompetencies();
        });

        header.append(title, removeButton);

        const progressText = document.createElement('div');
        progressText.className = 'competency-progress-text';
        progressText.textContent = `${competency.progress}%`;

        const progressTrack = document.createElement('div');
        progressTrack.className = 'competency-progress-track';
        progressTrack.setAttribute('role', 'progressbar');
        progressTrack.setAttribute('aria-label', `${competency.name} pažanga`);
        progressTrack.setAttribute('aria-valuemin', '0');
        progressTrack.setAttribute('aria-valuemax', '100');
        progressTrack.setAttribute('aria-valuenow', String(competency.progress));

        const progressBar = document.createElement('div');
        progressBar.className = 'competency-progress-bar';
        progressBar.style.width = `${competency.progress}%`;
        progressTrack.append(progressBar);

        const sliderId = `competency-progress-${competency.id}`;
        const sliderLabel = document.createElement('label');
        sliderLabel.className = 'competency-slider-label';
        sliderLabel.htmlFor = sliderId;
        sliderLabel.textContent = 'Atnaujinti pažangą';

        const slider = document.createElement('input');
        slider.id = sliderId;
        slider.className = 'form-range';
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.step = '1';
        slider.value = String(competency.progress);
        slider.setAttribute('aria-label', `${competency.name} pažanga procentais`);
        slider.addEventListener('input', () => {
          competency.progress = Number(slider.value);
          progressText.textContent = `${competency.progress}%`;
          progressTrack.setAttribute('aria-valuenow', String(competency.progress));
          progressBar.style.width = `${competency.progress}%`;
          saveCompetencies();
        });

        card.append(header, progressText, progressTrack, sliderLabel, slider);
        column.append(card);
        list.append(column);
      });
    };

    progressInput.addEventListener('input', () => {
      progressOutput.value = `${progressInput.value}%`;
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      if (!name) {
        nameInput.focus();
        return;
      }
      if (competencies.some((competency) => competency.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
        setStatus('Tokia kompetencija jau pridėta.', true);
        nameInput.focus();
        return;
      }

      competencies.push({
        id: ++nextId,
        name,
        progress: Number(progressInput.value)
      });
      saveCompetencies();
      form.reset();
      progressOutput.value = `${progressInput.value}%`;
      setStatus(`Kompetencija „${name}“ pridėta.`);
      renderCompetencies();
      nameInput.focus();
    });

    restoreCompetencies();
    renderCompetencies();
  };

  initCompetencyProgress();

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