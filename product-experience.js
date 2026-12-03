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
      dashboardIntro:'Manage your needs and keep track of the support you give.',
      myNeeds:'My needs', supportHistory:'Support history', createNeed:'Share a need',
      profile:'Your profile', account:'Signed in as', noNeeds:'You have not submitted any needs yet.',
      noSupport:'Your support history will appear here when Wishwell enables verified support transactions.',
      paymentsOff:'Payments are not enabled. No money is collected or transferred through Wishwell yet.',
      publicProfile:'Public profile', publishedNeeds:'Published needs', noPublicNeeds:'This person has no published needs yet.',
      member:'Wishwell member', verified:'Public requests are reviewed before publication', location:'Location not provided',
      target:'Target cost', openNeed:'View full need', loading:'Loading…', failed:'Could not load this page.',
      pending_review:'Under review', draft:'Draft', published:'Published', rejected:'Not approved',
      fulfilled:'Fulfilled', archived:'Archived', needCount:'needs', profileNote:'Only published requests are shown publicly.',
      supporterNote:'You can support people and request help with the same account.',
      privacy:'Private account information is not shown on this page.'
    },
    ru: {
      dashboard:'Мой Wishwell', back:'Назад к заявкам', dashboardTitle:'Ваш Wishwell',
      dashboardIntro:'Управляйте своими потребностями и отслеживайте оказанную помощь.',
      myNeeds:'Мои заявки', supportHistory:'История помощи', createNeed:'Рассказать о потребности',
      profile:'Ваш профиль', account:'Вы вошли как', noNeeds:'Вы пока не отправляли заявки.',
      noSupport:'История поддержки появится здесь, когда Wishwell подключит подтверждённые операции помощи.',
      paymentsOff:'Платежи пока не подключены. Wishwell ещё не принимает и не переводит деньги.',
      publicProfile:'Профиль человека', publishedNeeds:'Опубликованные заявки', noPublicNeeds:'У этого человека пока нет опубликованных заявок.',
      member:'Участник Wishwell', verified:'Публичные заявки проходят модерацию', location:'Местоположение не указано',
      target:'Ориентировочная стоимость', openNeed:'Открыть заявку', loading:'Загрузка…', failed:'Не удалось загрузить страницу.',
      pending_review:'На проверке', draft:'Черновик', published:'Опубликована', rejected:'Отклонена',
      fulfilled:'Выполнена', archived:'В архиве', needCount:'заявок', profileNote:'Публично отображаются только одобренные заявки.',
      supporterNote:'Один аккаунт может одновременно получать помощь и поддерживать других.',
      privacy:'Личная информация аккаунта не отображается на этой странице.'
    },
    be: {
      dashboard:'Мой Wishwell', back:'Назад да заявак', dashboardTitle:'Ваша прастора Wishwell',
      dashboardIntro:'Кіруйце сваімі патрэбамі і адсочвайце дапамогу, якую аказваеце.',
      myNeeds:'Мае заяўкі', supportHistory:'Гісторыя дапамогі', createNeed:'Расказаць пра патрэбу',
      profile:'Ваш профіль', account:'Вы ўвайшлі як', noNeeds:'Вы пакуль не адпраўлялі заявак.',
      noSupport:'Гісторыя падтрымкі з’явіцца тут пасля падключэння пацверджаных аперацый дапамогі.',
      paymentsOff:'Плацяжы пакуль не падключаныя. Wishwell яшчэ не прымае і не пераводзіць грошы.',
      publicProfile:'Профіль чалавека', publishedNeeds:'Апублікаваныя заяўкі', noPublicNeeds:'У гэтага чалавека пакуль няма апублікаваных заявак.',
      member:'Удзельнік Wishwell', verified:'Публічныя заяўкі праходзяць мадэрацыю', location:'Месцазнаходжанне не пазначана',
      target:'Арыенціровачны кошт', openNeed:'Адкрыць заяўку', loading:'Загрузка…', failed:'Не ўдалося загрузіць старонку.',
      pending_review:'На праверцы', draft:'Чарнавік', published:'Апублікавана', rejected:'Адхілена',
      fulfilled:'Выканана', archived:'У архіве', needCount:'заявак', profileNote:'Публічна паказваюцца толькі зацверджаныя заяўкі.',
      supporterNote:'Адзін уліковы запіс можа адначасова атрымліваць дапамогу і падтрымліваць іншых.',
      privacy:'Асабістая інфармацыя ўліковага запісу не паказваецца на гэтай старонцы.'
    }
  };
  const t = key => (copy[lang()] || copy.en)[key] || copy.en[key] || key;
  let activeTab = 'needs';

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
    $('#productBack').addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.delete('person');
      url.searchParams.delete('dashboard');
      url.searchParams.delete('page');
      history.pushState({}, '', url);
      renderRoute();
    });

    document.addEventListener('click', handlePageNavigation);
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
      if (new URLSearchParams(location.search).has('dashboard')) renderDashboard();
    });
    renderRoute();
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
  function money(amount,currency) {
    return Number(amount || 0).toLocaleString(lang()==='ru'?'ru-RU':lang()==='be'?'be-BY':'en-US')+' '+String(currency || 'USD').trim();
  }
  function needCard(n) {
    const place = [n.city,n.country].filter(Boolean).join(', ');
    return '<article class="product-need-card"><div class="product-need-top"><span class="product-category">'+esc(n.category)+'</span><span class="product-status">'+esc(statusLabel(n.status))+'</span></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.item_description || '')+'</p><div class="product-need-meta"><span>'+esc(place)+'</span><strong>'+esc(money(n.target_amount,n.currency))+'</strong></div><a class="product-need-link" href="?need='+encodeURIComponent(n.id)+'">'+esc(t('openNeed'))+' →</a></article>';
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
    const [profileResult, needsResult] = await Promise.all([
      client.from('profiles').select('display_name,country,bio').eq('id',user.id).maybeSingle(),
      client.from('needs').select('id,title,item_description,category,country,city,target_amount,currency,status,created_at').eq('owner_id',user.id).order('created_at',{ascending:false}).limit(100)
    ]);
    if (profileResult.error || needsResult.error) {
      root.innerHTML = '<div class="product-empty"><h1>'+esc(t('dashboardTitle'))+'</h1><p>'+esc(t('failed'))+'</p></div>';
      return;
    }
    const profile = profileResult.data || {};
    const needs = needsResult.data || [];
    const name = profile.display_name || t('member');
    root.innerHTML = '<div class="product-page-heading"><div class="product-eyebrow">'+esc(t('dashboard'))+'</div><h1>'+esc(t('dashboardTitle'))+'</h1><p>'+esc(t('dashboardIntro'))+'</p><button class="btn btn-primary" id="productCreateNeedTop">'+esc(t('createNeed'))+'</button></div>'+
      '<div class="product-profile-panel"><div class="product-avatar">'+esc((name[0]||'W').toUpperCase())+'</div><div><span class="product-muted">'+esc(t('account'))+'</span><strong>'+esc(name)+'</strong><small>'+esc(user.email||'')+'</small></div></div>'+
      '<div class="product-tabs"><button type="button" data-tab="needs" class="'+(activeTab==='needs'?'active':'')+'">'+esc(t('myNeeds'))+' <span>'+needs.length+'</span></button><button type="button" data-tab="support" class="'+(activeTab==='support'?'active':'')+'">'+esc(t('supportHistory'))+'</button></div>'+
      '<div id="productTabContent"></div>';
    $('#productCreateNeedTop')?.addEventListener('click',()=>$('#startBtn')?.click());
    $('#productPageContent').addEventListener('click', e => {
      const tab = e.target.closest('[data-tab]');
      if (!tab) return;
      activeTab = tab.dataset.tab;
      $('#productPageContent').querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===tab));
      renderDashboardTab(needs,user.id);
    });
    renderDashboardTab(needs,user.id);
  }

  async function renderDashboardTab(needs,userId) {
    const target = $('#productTabContent');
    if (!target) return;
    if (activeTab === 'support') {
      target.innerHTML = '<div class="product-empty"><div class="product-empty-icon">↗</div><h2>'+esc(t('supportHistory'))+'</h2><p>'+esc(t('noSupport'))+'</p><p class="product-note">'+esc(t('paymentsOff'))+'</p></div>';
      return;
    }
    target.innerHTML = needs.length
      ? '<div class="product-need-grid">'+needs.map(needCard).join('')+'</div>'
      : '<div class="product-empty"><div class="product-empty-icon">＋</div><h2>'+esc(t('noNeeds'))+'</h2><button class="btn btn-primary" id="productCreateNeed">'+esc(t('createNeed'))+'</button></div>';
    $('#productCreateNeed')?.addEventListener('click',()=>$('#startBtn')?.click());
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
    root.innerHTML = '<div class="product-page-heading"><div class="product-eyebrow">'+esc(t('publicProfile'))+'</div><div class="product-person-heading"><div class="product-avatar product-avatar-large">'+esc((name[0]||'W').toUpperCase())+'</div><div><h1>'+esc(name)+'</h1><p>'+esc(loc)+'</p></div></div>'+(profile.bio?'<p class="product-person-bio">'+esc(profile.bio)+'</p>':'')+'<span class="product-trust-label">✓ '+esc(t('verified'))+'</span><p class="product-muted">'+esc(t('profileNote'))+'</p></div>'+
      '<div class="product-section-title"><h2>'+esc(t('publishedNeeds'))+'</h2><span>'+needs.length+' '+esc(t('needCount'))+'</span></div>'+
      (needs.length?'<div class="product-need-grid">'+needs.map(needCard).join('')+'</div>':'<div class="product-empty"><p>'+esc(t('noPublicNeeds'))+'</p></div>')+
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