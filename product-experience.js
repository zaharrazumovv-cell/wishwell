/* Wishwell product experience: public person pages + personal dashboard.
   Uses existing Supabase tables only. No simulated payments or unsupported actions. */
(() => {
  const SUPABASE_URL = 'https://fyrrjkwkyzpgjeongzjx.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_VdYMwfqPam99TqtHX0VOkQ_W5SuCG1E';
  const client = db;
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const lang = () => localStorage.getItem('wishwell-language') || 'en';
  const copy = {
    en: {
      dashboard:'My Wishwell', back:'Back to discover', dashboardTitle:'Your Wishwell space',
      dashboardIntro:'Manage your requests, update your profile and save needs you want to follow.',
      myNeeds:'My needs', supportHistory:'Support history', createNeed:'Share a need',
      profile:'Your profile', account:'Signed in as', noNeeds:'You have not submitted any needs yet.', savedNeeds:'Saved needs', saveNeed:'Save', savedNeed:'Saved', noSavedNeeds:'You have not saved any needs yet.', saveLogin:'Log in to save this need.', saveFailed:'Could not update your saved needs. Please try again.', savedSuccess:'Need added to your saved list.', removedSuccess:'Need removed from your saved list.',
      noSupport:'Your support history will appear here when Wishwell enables verified support transactions.',
      paymentsOff:'Payments are not enabled. No money is collected or transferred through Wishwell yet.',
      publicProfile:'Public profile', publishedNeeds:'Published needs', noPublicNeeds:'This person has no published needs yet.',
      member:'Wishwell member', verified:'Public requests are reviewed before publication', location:'Location not provided',
      target:'Target cost', openNeed:'View full need', loading:'Loading…', failed:'Could not load this page.',
      pending_review:'Under review', draft:'Draft', published:'Published', rejected:'Not approved',
      fulfilled:'Fulfilled', archived:'Archived', needCount:'needs', profileNote:'Only published requests are shown publicly.', requestsOverview:'Request overview', totalRequests:'All requests', publishedCount:'Published', reviewCount:'In review', attentionCount:'Needs attention', reviewNote:'Review note', draftHint:'This draft is visible only to you.', pending_reviewHint:'Your request is being reviewed. It will appear publicly after approval.', publishedHint:'This request is visible in Discover and on your public profile.', rejectedHint:'This request was not approved. Review the note below.', fulfilledHint:'This request has been marked as fulfilled.', archivedHint:'This request is no longer listed publicly.',
      supporterNote:'You can support people and request help with the same account.', updatesTab:'Progress updates', updatesIntro:'Share meaningful progress on your published requests. Public updates appear on the request page.', updateNeed:'Request', updateChooseNeed:'Choose a published request', updateVisibility:'Visibility', updatePublic:'Public', updatePrivate:'Private', updatePrivateHint:'Private updates are not shown publicly.', updateBody:'What has changed?', updatePlaceholder:'Share a concrete update about the request…', updateSubmit:'Publish update', updateMin:'Write at least 5 characters.', updateFailed:'Could not save the update. Please try again.', updateSaved:'Update saved.', updateHistory:'Your updates', noUpdates:'You have not posted any updates yet.', noPublishedForUpdates:'You need a published request before you can post an update.', updateDate:'Posted', progressTitle:'Fundraising progress', progressIntro:'Update the amount collected so far. This figure is reported by the request owner and is not verified by Wishwell.', progressAmount:'Amount collected so far', progressChoose:'Choose a request', progressSave:'Save progress', progressSaved:'Fundraising progress updated.', progressFailed:'Could not update fundraising progress.', progressReported:'Reported by request owner', progressTarget:'Target', progressRaised:'Reported collected', progressEmpty:'No collection progress reported yet.',
      editProfile:'Edit profile', profileName:'Display name', profileCountry:'Country', profileBio:'Short introduction', profileSave:'Save profile', profileCancel:'Cancel', profileSaved:'Profile updated.', profileSaveFailed:'Could not update your profile. Please try again.', profileVisibility:'Your name, country and introduction are shown on your public profile.', profileNameRequired:'Enter a display name with at least 2 characters.',
      privacy:'Private account information is not shown on this page.'
    },
    ru: {
      dashboard:'Мой Wishwell', back:'Назад к заявкам', dashboardTitle:'Ваш Wishwell',
      dashboardIntro:'Управляйте заявками, обновляйте профиль и сохраняйте интересующие вас потребности.',
      myNeeds:'Мои заявки', supportHistory:'История помощи', createNeed:'Рассказать о потребности',
      profile:'Ваш профиль', account:'Вы вошли как', noNeeds:'Вы пока не отправляли заявки.', savedNeeds:'Избранное', saveNeed:'В избранное', savedNeed:'В избранном', noSavedNeeds:'Вы пока не сохраняли заявки.', saveLogin:'Войдите, чтобы сохранить заявку.', saveFailed:'Не удалось обновить избранное. Попробуйте ещё раз.', savedSuccess:'Заявка добавлена в избранное.', removedSuccess:'Заявка удалена из избранного.',
      noSupport:'История поддержки появится здесь, когда Wishwell подключит подтверждённые операции помощи.',
      paymentsOff:'Платежи пока не подключены. Wishwell ещё не принимает и не переводит деньги.',
      publicProfile:'Профиль человека', publishedNeeds:'Опубликованные заявки', noPublicNeeds:'У этого человека пока нет опубликованных заявок.',
      member:'Участник Wishwell', verified:'Публичные заявки проходят модерацию', location:'Местоположение не указано',
      target:'Ориентировочная стоимость', openNeed:'Открыть заявку', loading:'Загрузка…', failed:'Не удалось загрузить страницу.',
      pending_review:'На проверке', draft:'Черновик', published:'Опубликована', rejected:'Отклонена',
      fulfilled:'Выполнена', archived:'В архиве', needCount:'заявок', profileNote:'Публично отображаются только одобренные заявки.', requestsOverview:'Состояние заявок', totalRequests:'Всего заявок', publishedCount:'Опубликовано', reviewCount:'На проверке', attentionCount:'Требуют внимания', reviewNote:'Комментарий модерации', draftHint:'Этот черновик виден только вам.', pending_reviewHint:'Заявка проходит проверку. После одобрения она появится публично.', publishedHint:'Заявка доступна в разделе поиска и вашем публичном профиле.', rejectedHint:'Заявка не прошла модерацию. Ознакомьтесь с комментарием ниже.', fulfilledHint:'Заявка отмечена как выполненная.', archivedHint:'Заявка больше не отображается публично.',
      supporterNote:'Один аккаунт может одновременно получать помощь и поддерживать других.', updatesTab:'Обновления', updatesIntro:'Рассказывайте о ходе решения опубликованных заявок. Публичные обновления появятся на странице заявки.', updateNeed:'Заявка', updateChooseNeed:'Выберите опубликованную заявку', updateVisibility:'Видимость', updatePublic:'Публичное', updatePrivate:'Приватное', updatePrivateHint:'Приватные обновления не отображаются публично.', updateBody:'Что изменилось?', updatePlaceholder:'Расскажите о конкретном изменении по заявке…', updateSubmit:'Опубликовать обновление', updateMin:'Введите не менее 5 символов.', updateFailed:'Не удалось сохранить обновление. Попробуйте ещё раз.', updateSaved:'Обновление сохранено.', updateHistory:'Ваши обновления', noUpdates:'Вы пока не публиковали обновлений.', noPublishedForUpdates:'Чтобы публиковать обновления, нужна одобренная заявка.', updateDate:'Опубликовано', progressTitle:'Прогресс сбора', progressIntro:'Укажите, сколько уже удалось собрать. Сумма сообщается автором заявки и не проверяется Wishwell.', progressAmount:'Собрано на данный момент', progressChoose:'Выберите заявку', progressSave:'Сохранить прогресс', progressSaved:'Прогресс сбора обновлён.', progressFailed:'Не удалось обновить прогресс сбора.', progressReported:'По данным автора заявки', progressTarget:'Цель', progressRaised:'Сообщено о сборе', progressEmpty:'Автор пока не указал прогресс сбора.',
      editProfile:'Редактировать профиль', profileName:'Имя для отображения', profileCountry:'Страна', profileBio:'Кратко о себе', profileSave:'Сохранить профиль', profileCancel:'Отмена', profileSaved:'Профиль обновлён.', profileSaveFailed:'Не удалось обновить профиль. Попробуйте ещё раз.', profileVisibility:'Имя, страна и описание будут видны в вашем публичном профиле.', profileNameRequired:'Укажите имя длиной не менее 2 символов.',
      privacy:'Личная информация аккаунта не отображается на этой странице.'
    },
    be: {
      dashboard:'Мой Wishwell', back:'Назад да заявак', dashboardTitle:'Ваша прастора Wishwell',
      dashboardIntro:'Кіруйце заяўкамі, абнаўляйце профіль і захоўвайце патрэбы, за якімі хочаце сачыць.',
      myNeeds:'Мае заяўкі', supportHistory:'Гісторыя дапамогі', createNeed:'Расказаць пра патрэбу',
      profile:'Ваш профіль', account:'Вы ўвайшлі як', noNeeds:'Вы пакуль не адпраўлялі заявак.', savedNeeds:'Абранае', saveNeed:'У абранае', savedNeed:'У абраным', noSavedNeeds:'Вы пакуль не захоўвалі заяўкі.', saveLogin:'Увайдзіце, каб захаваць заяўку.', saveFailed:'Не ўдалося абнавіць абранае. Паспрабуйце яшчэ раз.', savedSuccess:'Заяўка дададзена ў абранае.', removedSuccess:'Заяўка выдалена з абранага.',
      noSupport:'Гісторыя падтрымкі з’явіцца тут пасля падключэння пацверджаных аперацый дапамогі.',
      paymentsOff:'Плацяжы пакуль не падключаныя. Wishwell яшчэ не прымае і не пераводзіць грошы.',
      publicProfile:'Профіль чалавека', publishedNeeds:'Апублікаваныя заяўкі', noPublicNeeds:'У гэтага чалавека пакуль няма апублікаваных заявак.',
      member:'Удзельнік Wishwell', verified:'Публічныя заяўкі праходзяць мадэрацыю', location:'Месцазнаходжанне не пазначана',
      target:'Арыенціровачны кошт', openNeed:'Адкрыць заяўку', loading:'Загрузка…', failed:'Не ўдалося загрузіць старонку.',
      pending_review:'На праверцы', draft:'Чарнавік', published:'Апублікавана', rejected:'Адхілена',
      fulfilled:'Выканана', archived:'У архіве', needCount:'заявак', profileNote:'Публічна паказваюцца толькі зацверджаныя заяўкі.', requestsOverview:'Стан заявак', totalRequests:'Усяго заявак', publishedCount:'Апублікавана', reviewCount:'На праверцы', attentionCount:'Патрэбна ўвага', reviewNote:'Каментар мадэрацыі', draftHint:'Гэты чарнавік бачны толькі вам.', pending_reviewHint:'Заяўка праходзіць праверку. Пасля адабрэння яна з’явіцца публічна.', publishedHint:'Заяўка даступная ў пошуку і вашым публічным профілі.', rejectedHint:'Заяўка не прайшла мадэрацыю. Азнаёмцеся з каментарыем ніжэй.', fulfilledHint:'Заяўка пазначана як выкананая.', archivedHint:'Заяўка больш не паказваецца публічна.',
      supporterNote:'Адзін уліковы запіс можа адначасова атрымліваць дапамогу і падтрымліваць іншых.', updatesTab:'Абнаўленні', updatesIntro:'Расказвайце пра ход вырашэння апублікаваных заявак. Публічныя абнаўленні з’явяцца на старонцы заяўкі.', updateNeed:'Заяўка', updateChooseNeed:'Выберыце апублікаваную заяўку', updateVisibility:'Бачнасць', updatePublic:'Публічнае', updatePrivate:'Прыватнае', updatePrivateHint:'Прыватныя абнаўленні не паказваюцца публічна.', updateBody:'Што змянілася?', updatePlaceholder:'Раскажыце пра канкрэтныя змены па заяўцы…', updateSubmit:'Апублікаваць абнаўленне', updateMin:'Увядзіце не менш за 5 сімвалаў.', updateFailed:'Не ўдалося захаваць абнаўленне. Паспрабуйце яшчэ раз.', updateSaved:'Абнаўленне захавана.', updateHistory:'Вашы абнаўленні', noUpdates:'Вы пакуль не публікавалі абнаўленняў.', noPublishedForUpdates:'Каб публікаваць абнаўленні, патрэбна зацверджаная заяўка.', updateDate:'Апублікавана', progressTitle:'Прагрэс збору', progressIntro:'Пазначце, колькі ўжо ўдалося сабраць. Суму паведамляе аўтар заяўкі, Wishwell яе не правярае.', progressAmount:'Сабрана на гэты момант', progressChoose:'Выберыце заяўку', progressSave:'Захаваць прагрэс', progressSaved:'Прагрэс збору абноўлены.', progressFailed:'Не ўдалося абнавіць прагрэс збору.', progressReported:'Паводле звестак аўтара заяўкі', progressTarget:'Мэта', progressRaised:'Паведамлена пра збор', progressEmpty:'Аўтар пакуль не пазначыў прагрэс збору.',
      editProfile:'Рэдагаваць профіль', profileName:'Імя для адлюстравання', profileCountry:'Краіна', profileBio:'Каротка пра сябе', profileSave:'Захаваць профіль', profileCancel:'Скасаваць', profileSaved:'Профіль абноўлены.', profileSaveFailed:'Не ўдалося абнавіць профіль. Паспрабуйце яшчэ раз.', profileVisibility:'Імя, краіна і апісанне будуць бачныя ў вашым публічным профілі.', profileNameRequired:'Укажыце імя даўжынёй не менш за 2 сімвалы.',
      privacy:'Асабістая інфармацыя ўліковага запісу не паказваецца на гэтай старонцы.'
    }
  };
  const t = key => (copy[lang()] || copy.en)[key] || copy.en[key] || key;
  let activeTab = 'needs';
  let savedIds = new Set();

  function mount() {
    const nav = $('.nav-actions');
    const main = $('#main');
    if (!nav || !main || $('#myWishwellBtn')) return;
    const button = document.createElement('button');
    button.id = 'myWishwellBtn';
    button.type = 'button';
    button.className = 'my-wishwell-link';
    button.textContent = t('dashboard');
    button.addEventListener('click', openDashboard);
    $('#loginBtn').after(button);
    const mobileLink = document.createElement('button');
    mobileLink.id = 'mobileMyWishwell';
    mobileLink.type = 'button';
    mobileLink.className = 'mobile-account-link';
    mobileLink.textContent = t('dashboard');
    mobileLink.addEventListener('click', () => { $('#mobileNav')?.classList.add('hidden'); $('#menuBtn')?.setAttribute('aria-expanded','false'); openDashboard(); });
    $('#mobileNav')?.append(mobileLink);

    const page = document.createElement('section');
    page.id = 'productPage';
    page.className = 'product-page hidden';
    page.innerHTML = '<div class="container product-container"><button class="product-back" id="productBack" type="button">← '+esc(t('back'))+'</button><div id="productPageContent" aria-live="polite"><div class="product-loading">'+esc(t('loading'))+'</div></div></div>';
    main.prepend(page);
    $('#productPageContent').addEventListener('click', event => {
      const edit = event.target.closest('[data-profile-edit]');
      if (edit) {
        const form = $('#productProfileEditor');
        form?.classList.remove('hidden');
        edit.hidden = true;
        form?.querySelector('[name="display_name"]')?.focus();
        return;
      }
      const cancel = event.target.closest('[data-profile-cancel]');
      if (cancel) {
        $('#productProfileEditor')?.classList.add('hidden');
        $('[data-profile-edit]')?.removeAttribute('hidden');
        return;
      }
    });
    $('#productPageContent').addEventListener('submit', async event => {
      const form = event.target.closest('#productProfileEditor');
      if (!form) return;
      event.preventDefault();
      const {data:sessionData} = await client.auth.getSession();
      const user = sessionData.session?.user;
      if (!user) { toast(t('profileSaveFailed')); return; }
      const values = new FormData(form);
      const displayName = String(values.get('display_name')||'').trim();
      const country = String(values.get('country')||'').trim();
      const bio = String(values.get('bio')||'').trim();
      if (displayName.length < 2) { toast(t('profileNameRequired')); form.querySelector('[name="display_name"]')?.focus(); return; }
      const submit = form.querySelector('[type="submit"]');
      if (submit) submit.disabled = true;
      const {data,error} = await client.from('profiles')
        .update({display_name:displayName,country:country||null,bio:bio||null})
        .eq('id',user.id).select('id').maybeSingle();
      if (submit) submit.disabled = false;
      if (error || !data) { toast(t('profileSaveFailed')); return; }
      toast(t('profileSaved'));
      await renderDashboard();
    });
    $('#productBack').addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.delete('person');
      url.searchParams.delete('dashboard');
      url.searchParams.delete('page');
      history.pushState({}, '', url);
      renderRoute();
    });

    document.addEventListener('click', handlePageNavigation);
    document.addEventListener('click', handleSaveClick, true);
    document.addEventListener('click', handlePersonClick, true);
    const grid = $('#storyGrid');
    if (grid) new MutationObserver(addPersonLinks).observe(grid, {childList:true,subtree:true});
    addPersonLinks();
    window.addEventListener('popstate', renderRoute);
    $('#languageSelect')?.addEventListener('change', () => {
      if ($('#myWishwellBtn')) $('#myWishwellBtn').textContent = t('dashboard');
      if (!$('#productPage').classList.contains('hidden')) renderRoute();
    });
    client.auth.onAuthStateChange(() => {
      Promise.resolve().then(refreshSavedIds);
      if (new URLSearchParams(location.search).has('dashboard')) renderDashboard();
    });
    refreshSavedIds();
    renderRoute();
  }


  async function refreshSavedIds() {
    const { data: userData } = await client.auth.getUser();
    const user = userData?.user;
    if (!user) { savedIds = new Set(); updateSaveButtons(); return; }
    const { data, error } = await client.from('saved_needs').select('need_id').eq('user_id', user.id);
    if (error) return;
    savedIds = new Set((data || []).map(row => row.need_id));
    updateSaveButtons();
  }

  function updateSaveButtons() {
    document.querySelectorAll('[data-save-need]').forEach(button => {
      const isSaved = savedIds.has(button.dataset.saveNeed);
      button.setAttribute('aria-pressed', String(isSaved));
      button.classList.toggle('is-saved', isSaved);
      const label = button.querySelector('[data-save-label]');
      if (label) label.textContent = isSaved ? t('savedNeed') : t('saveNeed');
      button.setAttribute('aria-label', isSaved ? t('savedNeed') : t('saveNeed'));
      button.title = isSaved ? t('savedNeed') : t('saveNeed');
    });
  }

  async function handleSaveClick(event) {
    const button = event.target.closest('[data-save-need]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (button.dataset.busy === '1') return;
    const { data: userData } = await client.auth.getUser();
    const user = userData?.user;
    if (!user) {
      toast(t('saveLogin'));
      $('#loginBtn')?.click();
      return;
    }
    const needId = button.dataset.saveNeed;
    const wasSaved = savedIds.has(needId);
    button.dataset.busy = '1';
    button.disabled = true;
    const result = wasSaved
      ? await client.from('saved_needs').delete().eq('user_id', user.id).eq('need_id', needId)
      : await client.from('saved_needs').insert({ user_id: user.id, need_id: needId });
    button.disabled = false;
    delete button.dataset.busy;
    if (result.error) {
      toast(t('saveFailed'));
      return;
    }
    await refreshSavedIds();
    toast(wasSaved ? t('removedSuccess') : t('savedSuccess'));
    if (new URLSearchParams(location.search).has('dashboard')) renderDashboard();
  }

  function addPersonLinks() {
    document.querySelectorAll('.story-card .story-name').forEach(node => {
      if (node.dataset.personLink === '1') return;
      const card = node.closest('[data-need-id]');
      if (!card) return;
      const link = document.createElement('button');
      link.type = 'button';
      link.className = node.className + ' story-person-name';
      link.textContent = node.textContent;
      link.dataset.personLink = '1';
      link.dataset.openPerson = '1';
      link.dataset.needId = card.dataset.needId;
      link.setAttribute('aria-label','Open author profile');
      node.replaceWith(link);
    });
  }

  async function handlePersonClick(event) {
    const node = event.target.closest('[data-open-person="1"]');
    if (!node) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const { data, error } = await client.from('needs').select('owner_id').eq('id', node.dataset.needId).eq('status','published').maybeSingle();
    if (error || !data?.owner_id) return;
    const url = new URL(location.href);
    url.searchParams.delete('need');
    url.searchParams.delete('dashboard');
    url.searchParams.delete('page');
    url.searchParams.set('person', data.owner_id);
    history.pushState({}, '', url);
    renderRoute();
  }

  function openDashboard() {
    client.auth.getSession().then(({data}) => {
      if (!data.session) { $('#loginBtn')?.click(); return; }
      const url = new URL(location.href);
      url.searchParams.delete('need');
      url.searchParams.delete('person');
      url.searchParams.delete('page');
      url.searchParams.set('dashboard','1');
      history.pushState({}, '', url);
      renderRoute();
    });
  }

  function showPage() {
    document.querySelectorAll('#main > *').forEach(element => {
      element.classList.toggle('hidden', element.id !== 'productPage');
    });
    $('#productPage').classList.remove('hidden');
    updateActiveNav('');
    window.scrollTo(0,0);
  }

  const pageSections = {
    home: ['home','principles-band','discover','how','impact','closing'],
    discover: ['discover'],
    how: ['how'],
    impact: ['impact']
  };

  function updateActiveNav(page) {
    document.querySelectorAll('[data-page-link]').forEach(link => {
      if (link.dataset.page) {
        if (link.dataset.page === page) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      }
    });
  }

  function showSectionPage(page) {
    const route = pageSections[page] ? page : 'home';
    const visible = pageSections[route];
    document.querySelectorAll('#main > *').forEach(element => {
      const isPrinciples = element.classList.contains('principles-band');
      const shouldShow = element.id !== 'productPage' &&
        (visible.includes(element.id) || (isPrinciples && visible.includes('principles-band')));
      element.classList.toggle('hidden', !shouldShow);
      if (shouldShow && element.id !== 'needDetailPage') {
        element.classList.remove('route-page-enter');
        void element.offsetWidth;
        element.classList.add('route-page-enter');
      }
    });
    updateActiveNav(route);
    const titles = {
      home: 'Wishwell — Small acts. Real change.',
      discover: 'Discover needs — Wishwell',
      how: 'How Wishwell works — Wishwell',
      impact: 'Our promise — Wishwell'
    };
    document.title = titles[route];
    window.scrollTo(0,0);
  }

  function handlePageNavigation(event) {
    const link = event.target.closest('a[data-page-link]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const page = pageSections[link.dataset.page] ? link.dataset.page : 'home';
    const url = new URL(location.href);
    ['need','dashboard','person','page'].forEach(key => url.searchParams.delete(key));
    if (page !== 'home') url.searchParams.set('page',page);
    history.pushState({},'',url);
    $('#mobileNav')?.classList.add('hidden');
    $('#menuBtn')?.setAttribute('aria-expanded','false');
    renderRoute();
  }

  function statusLabel(status) { return t(status) || status; }
  function statusHint(status) { return t((status || 'draft') + 'Hint'); }
  function money(amount,currency) {
    return Number(amount || 0).toLocaleString(lang()==='ru'?'ru-RU':lang()==='be'?'be-BY':'en-US')+' '+String(currency || 'USD').trim();
  }
  function needCard(n, showSave=false, ownerView=false) {
    const place = [n.city,n.country].filter(Boolean).join(', ');
    const statusClass = 'status-' + String(n.status || 'draft').replace(/[^a-z_]/g,'');
    const save = showSave ? '<button type="button" class="need-save-btn product-save-btn" data-save-need="'+esc(n.id)+'" aria-pressed="'+String(savedIds.has(n.id))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.8L6 21V4.75Z"/></svg><span data-save-label>'+esc(savedIds.has(n.id)?t('savedNeed'):t('saveNeed'))+'</span></button>' : '';
    const ownerInfo = ownerView ? '<p class="product-status-hint">'+esc(statusHint(n.status))+'</p>'+(n.rejection_reason?'<div class="product-review-note"><strong>'+esc(t('reviewNote'))+'</strong><p>'+esc(n.rejection_reason)+'</p></div>':'') : '';
    return '<article class="product-need-card '+(ownerView?'is-owner-card':'')+'"><div class="product-need-top"><span class="product-category">'+esc(n.category)+'</span><span class="product-status '+statusClass+'">'+esc(statusLabel(n.status))+'</span></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.item_description || '')+'</p>'+ownerInfo+'<div class="product-need-meta"><span>'+esc(place)+'</span><strong>'+esc(money(n.target_amount,n.currency))+'</strong></div><div class="product-need-actions">'+save+'<a class="product-need-link" href="?need='+encodeURIComponent(n.id)+'">'+esc(t('openNeed'))+' →</a></div></article>';
  }

  async function renderDashboard() {
    showPage();
    const root = $('#productPageContent');
    root.innerHTML = '<div class="product-loading">'+esc(t('loading'))+'</div>';
    const {data:sessionData} = await client.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) {
      root.innerHTML = '<div class="product-empty"><h1>'+esc(t('dashboardTitle'))+'</h1><p>'+esc(t('paymentsOff'))+'</p><button class="btn btn-primary" id="productLogin">Log in</button></div>';
      $('#productLogin').addEventListener('click',()=>$('#loginBtn')?.click());
      return;
    }
    const [profileResult, needsResult, savedResult] = await Promise.all([
      client.from('profiles').select('display_name,country,bio').eq('id',user.id).maybeSingle(),
      client.from('needs').select('id,title,item_description,category,country,city,target_amount,currency,status,rejection_reason,updated_at,created_at').eq('owner_id',user.id).order('created_at',{ascending:false}).limit(100),
      client.from('saved_needs').select('need_id,created_at').eq('user_id',user.id).order('created_at',{ascending:false})
    ]);
    if (profileResult.error || needsResult.error || savedResult.error) {
      root.innerHTML = '<div class="product-empty"><h1>'+esc(t('dashboardTitle'))+'</h1><p>'+esc(t('failed'))+'</p></div>';
      return;
    }
    const profile = profileResult.data || {};
    const needs = needsResult.data || [];
    const savedRows = savedResult.data || [];
    const savedNeedIds = savedRows.map(row=>row.need_id);
    let savedNeeds = [];
    if (savedNeedIds.length) {
      const {data:savedData,error:savedNeedsError} = await client.from('needs').select('id,title,item_description,category,country,city,target_amount,currency,status,created_at').in('id',savedNeedIds).eq('status','published');
      if (savedNeedsError) { root.innerHTML='<div class="product-empty"><p>'+esc(t('failed'))+'</p></div>'; return; }
      const savedMap = new Map((savedData||[]).map(need=>[need.id,need]));
      savedNeeds = savedNeedIds.map(id=>savedMap.get(id)).filter(Boolean);
    }
    savedIds = new Set(savedNeedIds);
    const name = profile.display_name || t('member');
    const publishedTotal = needs.filter(need=>need.status==='published').length;
    const reviewTotal = needs.filter(need=>need.status==='pending_review').length;
    const attentionTotal = needs.filter(need=>need.status==='rejected').length;
    root.innerHTML = '<div class="product-page-heading"><div class="product-eyebrow">'+esc(t('dashboard'))+'</div><h1>'+esc(t('dashboardTitle'))+'</h1><p>'+esc(t('dashboardIntro'))+'</p><button class="btn btn-primary" id="productCreateNeedTop">'+esc(t('createNeed'))+'</button></div>'+
      '<div class="product-profile-panel"><div class="product-avatar">'+esc((name[0]||'W').toUpperCase())+'</div><div class="product-profile-identity"><span class="product-muted">'+esc(t('account'))+'</span><strong>'+esc(name)+'</strong><small>'+esc(user.email||'')+'</small></div><button type="button" class="product-profile-edit-button" data-profile-edit>'+esc(t('editProfile'))+'</button></div>'+
      '<form id="productProfileEditor" class="product-profile-editor hidden"><div class="product-profile-editor-heading"><strong>'+esc(t('editProfile'))+'</strong><p>'+esc(t('profileVisibility'))+'</p></div><label>'+esc(t('profileName'))+'<input name="display_name" value="'+esc(profile.display_name||'')+'" required minlength="2" maxlength="60" autocomplete="name"></label><label>'+esc(t('profileCountry'))+'<input name="country" value="'+esc(profile.country||'')+'" maxlength="80" autocomplete="country-name"></label><label>'+esc(t('profileBio'))+'<textarea name="bio" rows="3" maxlength="300">'+esc(profile.bio||'')+'</textarea></label><div class="product-profile-editor-actions"><button type="button" class="product-profile-cancel" data-profile-cancel>'+esc(t('profileCancel'))+'</button><button type="submit" class="btn btn-primary">'+esc(t('profileSave'))+'</button></div></form>'+
      '<section class="product-dashboard-overview" aria-label="'+esc(t('requestsOverview'))+'"><div><span>'+esc(t('totalRequests'))+'</span><strong>'+needs.length+'</strong></div><div><span>'+esc(t('publishedCount'))+'</span><strong>'+publishedTotal+'</strong></div><div><span>'+esc(t('reviewCount'))+'</span><strong>'+reviewTotal+'</strong></div><div><span>'+esc(t('attentionCount'))+'</span><strong>'+attentionTotal+'</strong></div></section>'+
      '<div class="product-tabs"><button type="button" data-tab="needs" class="'+(activeTab==='needs'?'active':'')+'">'+esc(t('myNeeds'))+' <span>'+needs.length+'</span></button><button type="button" data-tab="saved" class="'+(activeTab==='saved'?'active':'')+'">'+esc(t('savedNeeds'))+' <span>'+savedNeeds.length+'</span></button><button type="button" data-tab="updates" class="'+(activeTab==='updates'?'active':'')+'">'+esc(t('updatesTab'))+'</button><button type="button" data-tab="support" class="'+(activeTab==='support'?'active':'')+'">'+esc(t('supportHistory'))+'</button></div>'+
      '<div id="productTabContent"></div>';
    $('#productCreateNeedTop')?.addEventListener('click',()=>$('#startBtn')?.click());
    $('#productPageContent').addEventListener('click', e => {
      const tab = e.target.closest('[data-tab]');
      if (!tab) return;
      activeTab = tab.dataset.tab;
      $('#productPageContent').querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===tab));
      renderDashboardTab(needs,user.id,savedNeeds);
    });
    renderDashboardTab(needs,user.id,savedNeeds);
  }

  async function renderDashboardTab(needs,userId,savedNeeds=[]) {
    const target = $('#productTabContent');
    if (!target) return;
    if (activeTab === 'saved') {
      target.innerHTML = savedNeeds.length
        ? '<div class="product-need-grid">'+savedNeeds.map(need=>needCard(need,true)).join('')+'</div>'
        : '<div class="product-empty"><div class="product-empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.8L6 21V4.75Z"/></svg></div><h2>'+esc(t('noSavedNeeds'))+'</h2></div>';
      updateSaveButtons();
      return;
    }
    if (activeTab === 'updates') { await renderUpdatesTab(needs,userId); return; }
    if (activeTab === 'support') {
      target.innerHTML = '<div class="product-empty"><div class="product-empty-icon">↗</div><h2>'+esc(t('supportHistory'))+'</h2><p>'+esc(t('noSupport'))+'</p><p class="product-note">'+esc(t('paymentsOff'))+'</p></div>';
      return;
    }
    target.innerHTML = needs.length
      ? '<div class="product-need-grid">'+needs.map(need=>needCard(need,false,true)).join('')+'</div>'
      : '<div class="product-empty"><div class="product-empty-icon">＋</div><h2>'+esc(t('noNeeds'))+'</h2><button class="btn btn-primary" id="productCreateNeed">'+esc(t('createNeed'))+'</button></div>';
    $('#productCreateNeed')?.addEventListener('click',()=>$('#startBtn')?.click());
    updateSaveButtons();
  }


  async function renderUpdatesTab(needs,userId) {
    const target = $('#productTabContent');
    if (!target) return;
    const publishedNeeds = needs.filter(need=>need.status==='published');
    const {data:updates,error} = await client.from('need_updates')
      .select('id,need_id,author_id,body,visibility,created_at')
      .eq('author_id',userId).order('created_at',{ascending:false}).limit(100);
    if (!target.isConnected) return;
    const needNames = new Map(needs.map(need=>[need.id,need.title]));
    const {data:progressRows,error:progressError}=publishedNeeds.length
      ? await client.from('need_fundraising_progress').select('need_id,owner_id,amount_reported,updated_at').in('need_id',publishedNeeds.map(need=>need.id))
      : {data:[],error:null};
    const progressMap=new Map((progressRows||[]).map(row=>[row.need_id,row]));
    const formatMoney=(value,currency)=>Number(value||0).toLocaleString(lang()==='ru'?'ru-RU':lang()==='be'?'be-BY':'en-US',{maximumFractionDigits:2})+' '+String(currency||'USD').trim();
    const progressCards=publishedNeeds.length
      ? '<div class="fundraising-progress-grid">'+publishedNeeds.map(need=>{
          const row=progressMap.get(need.id),raised=Number(row?.amount_reported||0),goal=Number(need.target_amount||0),percent=goal>0?Math.min(100,raised/goal*100):0;
          return '<article class="fundraising-progress-card"><div class="fundraising-progress-card-head"><strong>'+esc(need.title)+'</strong><span>'+esc(formatMoney(raised,need.currency))+' / '+esc(formatMoney(goal,need.currency))+'</span></div><div class="fundraising-progress-track" role="progressbar" aria-label="'+esc(t('progressTitle'))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(percent)+'"><span style="width:'+percent.toFixed(2)+'%"></span></div><div class="fundraising-progress-card-foot"><small>'+esc(row?t('progressReported'):t('progressEmpty'))+'</small><small>'+Math.round(percent)+'%</small></div></article>';
        }).join('')+'</div>'
      : '<div class="product-empty"><p>'+esc(t('noPublishedForUpdates'))+'</p></div>';
    const progressForm=publishedNeeds.length && !progressError
      ? '<form class="fundraising-progress-form" id="fundraisingProgressForm"><label><span>'+esc(t('updateNeed'))+'</span><select name="needId" required><option value="">'+esc(t('progressChoose'))+'</option>'+publishedNeeds.map(need=>'<option value="'+esc(need.id)+'">'+esc(need.title)+'</option>').join('')+'</select></label><label><span>'+esc(t('progressAmount'))+'</span><input name="amount" type="number" min="0" max="999999999999" step="0.01" inputmode="decimal" required placeholder="0.00"></label><button class="btn btn-primary" type="submit">'+esc(t('progressSave'))+'</button></form>'
      : '';
    const form = publishedNeeds.length
      ? '<form class="need-update-form" id="needUpdateForm"><label><span>'+esc(t('updateNeed'))+'</span><select name="needId" required><option value="">'+esc(t('updateChooseNeed'))+'</option>'+publishedNeeds.map(need=>'<option value="'+esc(need.id)+'">'+esc(need.title)+'</option>').join('')+'</select></label><div class="need-update-form-row"><label><span>'+esc(t('updateVisibility'))+'</span><select name="visibility"><option value="public">'+esc(t('updatePublic'))+'</option><option value="private">'+esc(t('updatePrivate'))+'</option></select></label><p class="need-update-private-hint">'+esc(t('updatePrivateHint'))+'</p></div><label><span>'+esc(t('updateBody'))+'</span><textarea name="body" rows="4" minlength="5" maxlength="1200" required placeholder="'+esc(t('updatePlaceholder'))+'"></textarea></label><button class="btn btn-primary" type="submit">'+esc(t('updateSubmit'))+'</button></form>'
      : '<div class="product-empty"><p>'+esc(t('noPublishedForUpdates'))+'</p></div>';
    const history = error
      ? '<p class="product-note">'+esc(t('failed'))+'</p>'
      : (updates||[]).length
        ? '<div class="need-update-list">'+updates.map(update=>'<article class="need-update-item"><div class="need-update-item-top"><strong>'+esc(needNames.get(update.need_id)||t('updateNeed'))+'</strong><span class="need-update-visibility '+(update.visibility==='private'?'is-private':'')+'">'+esc(update.visibility==='private'?t('updatePrivate'):t('updatePublic'))+'</span></div><p>'+esc(update.body).replace(/\n/g,'<br>')+'</p><time>'+esc(new Date(update.created_at).toLocaleString(lang()==='ru'?'ru-RU':lang()==='be'?'be-BY':'en-US',{dateStyle:'medium',timeStyle:'short'}))+'</time></article>').join('')+'</div>'
        : '<div class="product-empty"><p>'+esc(t('noUpdates'))+'</p></div>';
    target.innerHTML = '<section class="fundraising-progress-panel"><div class="fundraising-progress-intro"><div><span class="product-eyebrow">'+esc(t('progressTitle'))+'</span><p>'+esc(t('progressIntro'))+'</p></div></div>'+(progressError?'<p class="product-note">'+esc(t('progressFailed'))+'</p>':progressCards)+progressForm+'</section><section class="need-updates-dashboard"><p class="product-muted">'+esc(t('updatesIntro'))+'</p>'+form+'</section><div class="product-section-title"><h2>'+esc(t('updateHistory'))+'</h2><span>'+(updates||[]).length+'</span></div>'+history;
    const progressFormNode=$('#fundraisingProgressForm');
    progressFormNode?.addEventListener('submit',async event=>{
      event.preventDefault();
      const submit=progressFormNode.querySelector('button[type="submit"]');
      const data=new FormData(progressFormNode);
      const needId=String(data.get('needId')||'');
      const amount=Number(data.get('amount'));
      if(!publishedNeeds.some(need=>need.id===needId)||!Number.isFinite(amount)||amount<0||amount>999999999999){
        toast(t('progressFailed'));return;
      }
      submit.disabled=true;
      const existingProgress=progressMap.get(needId);
      const saveResult=existingProgress
        ? await client.from('need_fundraising_progress').update({amount_reported:amount,updated_at:new Date().toISOString()}).eq('need_id',needId).eq('owner_id',userId)
        : await client.from('need_fundraising_progress').insert({need_id:needId,owner_id:userId,amount_reported:amount});
      submit.disabled=false;
      if(saveResult.error){toast(t('progressFailed'));return;}
      toast(t('progressSaved'));
      await renderUpdatesTab(needs,userId);
    });
    const updateForm=$('#needUpdateForm');
    updateForm?.addEventListener('submit',async event=>{
      event.preventDefault();
      const submit=updateForm.querySelector('button[type="submit"]');
      const data=new FormData(updateForm);
      const needId=String(data.get('needId')||'');
      const body=String(data.get('body')||'').trim();
      const visibility=String(data.get('visibility')||'public');
      if(!needId || body.length<5 || body.length>1200 || !['public','private'].includes(visibility)){
        toast(t('updateMin')); return;
      }
      submit.disabled=true;
      const {error:insertError}=await client.from('need_updates').insert({need_id:needId,author_id:userId,body,visibility});
      submit.disabled=false;
      if(insertError){toast(t('updateFailed'));return;}
      toast(t('updateSaved'));
      await renderUpdatesTab(needs,userId);
    });
  }

  async function renderPerson(personId) {
    showPage();
    const root = $('#productPageContent');
    root.innerHTML = '<div class="product-loading">'+esc(t('loading'))+'</div>';
    const {data:profile,error} = await client.from('profiles').select('display_name,country,bio').eq('id',personId).maybeSingle();
    if (error || !profile) {
      root.innerHTML = '<div class="product-empty"><h1>'+esc(t('publicProfile'))+'</h1><p>'+esc(t('failed'))+'</p></div>';
      return;
    }
    const {data:needs,error:needsError} = await client.from('needs').select('id,title,item_description,category,country,city,target_amount,currency,status,created_at').eq('owner_id',personId).eq('status','published').order('created_at',{ascending:false}).limit(100);
    if (needsError) {
      root.innerHTML = '<div class="product-empty"><p>'+esc(t('failed'))+'</p></div>';
      return;
    }
    const name = profile.display_name || t('member');
    const loc = profile.country || (needs[0]?.country) || t('location');
    root.innerHTML = '<div class="product-page-heading"><div class="product-eyebrow">'+esc(t('publicProfile'))+'</div><div class="product-person-heading"><div class="product-avatar product-avatar-large">'+esc((name[0]||'W').toUpperCase())+'</div><div><h1>'+esc(name)+'</h1><p>'+esc(loc)+'</p></div></div>'+(profile.bio?'<p class="product-person-bio">'+esc(profile.bio)+'</p>':'')+'<span class="product-trust-label">'+esc(t('verified'))+'</span><p class="product-muted">'+esc(t('profileNote'))+'</p></div>'+
      '<div class="product-section-title"><h2>'+esc(t('publishedNeeds'))+'</h2><span>'+needs.length+' '+esc(t('needCount'))+'</span></div>'+
      (needs.length?'<div class="product-need-grid">'+needs.map(need=>needCard(need,true)).join('')+'</div>':'<div class="product-empty"><p>'+esc(t('noPublicNeeds'))+'</p></div>')+
      '<p class="product-privacy">'+esc(t('privacy'))+'</p>';
  }

  function renderRoute() {
    if (!$('#productPage')) return;
    const params = new URLSearchParams(location.search);
    if (params.has('dashboard')) renderDashboard();
    else if (params.has('person')) renderPerson(params.get('person'));
    else if (params.has('need')) {
      $('#productPage').classList.add('hidden');
      updateActiveNav('');
    } else {
      showSectionPage(params.get('page') || 'home');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();