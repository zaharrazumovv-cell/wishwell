
/* Wishwell MVP client: Supabase auth and published requests. No payment processing. */
const SUPABASE_URL='https://fyrrjkwkyzpgjeongzjx.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_VdYMwfqPam99TqtHX0VOkQ_W5SuCG1E';
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=s=>document.querySelector(s);
const toast=message=>{const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),4200)};
let currentUser=null,allNeeds=[],activeCategory='All',language=localStorage.getItem('wishwell-language')||'en',lastFocused=null;
const tr={
en:{skip:'Skip to content',announcement:'A more direct way to make a difference',announcement2:'Specific needs. Tangible help.',navDiscover:'Discover',navHow:'How it works',navPromise:'Our promise',login:'Log in',shareWish:'Share a wish',eyebrow:'HELP, MADE TANGIBLE',heroTitle:'Big changes start<br><em>with one real thing.</em>',heroText:'Sometimes the thing between someone and their next step is surprisingly concrete: a laptop, a tool, a repair. Wishwell helps make that need visible — and easier to meet.',exploreNeeds:'Explore needs',shareStory:'Share your story',heroFootnote:'Specific needs. Practical help. A visible purpose.',liveNeedLabel:'published needs to explore',paymentStatus:'Payments are not live yet',cityLabel:'City (optional)',cityPlaceholder:'e.g. Warsaw',countryLabel:'Country',countryPlaceholder:'e.g. Poland',previewLabel:'PRODUCT PREVIEW · ILLUSTRATIVE',previewName:'Alex · Student',previewLocation:'Education · Example profile',previewCategory:'EDUCATION',previewNeed:'Laptop for university studies',previewDescription:'A reliable laptop to complete coursework and take part in online classes.',previewTarget:'specific item cost',previewProgress:'Illustrative progress',previewPurchased:'Purchased · receipt attached',previewStatus:'Example of a completed wish',example:'EXAMPLE',visualCaption:'A clearer path from need to outcome',principle1:'A clearly defined need',principle2:'A transparent target cost',principle3:'A record of what was bought',discoverEyebrow:'DISCOVER',discoverTitle:'Support a need.<br><em>Change what comes next.</em>',discoverText:'Browse published requests and choose a specific item or service to support. Every listing shown here comes from the live Wishwell platform.',filterAll:'All needs',liveNeedLabel:'published needs to explore',paymentStatus:'Payments are not live yet',cityLabel:'City (optional)',cityPlaceholder:'e.g. Warsaw',countryLabel:'Country',countryPlaceholder:'e.g. Poland',filterEducation:'Education',filterCreative:'Creative',filterEssential:'Essentials',filterCommunity:'Community',searchLabel:'Search needs',searchPlaceholder:'Search needs or locations',loading:'Loading published needs…',emptyTitle:'No published needs yet',emptyText:'There are no live requests matching this view. Try another filter, or check back soon.',howVisual:'NEED → ACTION',chipSpecific:'Specific support',chipEvidence:'Purchase evidence',howEyebrow:'HOW WISHWELL WORKS',howTitle:'From a clear need<br>to <em>real-world help.</em>',howText:'The idea is simple: make it easier to understand what someone needs, what it costs, and whether the support reached its purpose.',step1Title:'Someone shares a need',step1Text:'A personal story, a specific item or service, and an estimated cost.',step2Title:'A supporter chooses to help',step2Text:'People can discover published needs and decide what they want to support.',step3Title:'The outcome can be documented',step3Text:'The intended model includes updates and purchase evidence. Payment processing is not live yet.',promiseEyebrow:"THE STANDARD WE'RE BUILDING TOWARD",promiseTitle:'Trust is built<br><em>into every step.</em>',promiseText:'We believe a platform for helping people must be clear about what is available today — and what is still being built.',promise1Title:'Careful review',promise1Text:'New requests are submitted for moderation before they can appear publicly.',promise2Title:'Specific costs',promise2Text:'Each request describes an item or service and its estimated target amount.',promise3Title:'Evidence, not assumptions',promise3Text:'Purchase confirmation and structured updates are part of the planned experience, not yet active.',comingSoon:'COMING SOON',promise4Title:'Dignity by default',promise4Text:'People choose what to share. Sensitive identity, medical, or financial documents should never be public.',closingEyebrow:'A SMALL ACT CAN BE A REAL TURNING POINT',closingTitle:'Make the next step<br><em>possible.</em>',closingText:'Share what you need, or explore a request that matters to you.',footerLine:'Small acts. Real change.',contact:'Contact',earlyAccess:'Early access',modalKicker:'YOUR STORY MATTERS',modalTitle:'Share your <em>wish.</em>',modalIntro:'Tell us what would help you move forward. Your request is saved and sent for moderation. It will not be public until approved. Payments are not enabled.',yourName:'Your name',namePlaceholder:'How should we call you?',locationLabel:'Country or city',locationPlaceholder:'e.g. Warsaw, Poland',categoryLabel:'Category',chooseCategory:'Choose a category',amountLabel:'Estimated cost (USD)',storyLabel:'Your story',storyPlaceholder:'What is happening, why does this matter, and what will this help you do?',titleLabel:'Short title',titlePlaceholder:'e.g. Laptop for university studies',itemLabel:'What exactly would the support pay for?',itemPlaceholder:'e.g. A refurbished laptop for university',formNote:'Do not include medical records, identity numbers, bank details, or other sensitive documents.',saveStory:'Submit for review',loginPrompt:'Please log in or create an account before sharing a wish.',loadError:'Could not load published needs.',noResults:'No needs found. Try another search or category.',statusPublished:'Published',categoryEducation:'Education',categoryCreative:'Creative',categoryEssential:'Essentials',categoryCommunity:'Community',authWelcome:'WELCOME TO WISHWELL',authLoginTitle:'Log in.',authSignupTitle:'Create your account.',authLoginIntro:'Access your account to manage your wishes.',authSignupIntro:'Create an account to submit and manage your needs.',authName:'Your name',authEmail:'Email',authPassword:'Password',authLogin:'Log in',authSignup:'Create account',authSwitchSignup:'New to Wishwell? ',authSwitchLogin:'Already registered? ',authSwitchSignupBtn:'Create an account',authSwitchLoginBtn:'Log in',authWait:'Please wait…',authConfirm:'Account created. Check your email to confirm it, then log in.',authSuccess:'Account created. You can now share your wish.',loginSuccess:'You are logged in.',logoutSuccess:'You are logged out.',submitSuccess:'Your wish was submitted for moderation. It will appear publicly after review.',submitError:'Could not submit your wish.'},
ru:{skip:'Перейти к содержимому',announcement:'Помощь, которая становится конкретным действием',announcement2:'Понятные потребности. Реальная помощь.',navDiscover:'Потребности',navHow:'Как это работает',navPromise:'Наши принципы',login:'Войти',shareWish:'Рассказать о нужде',eyebrow:'ПОМОЩЬ С ПОНЯТНОЙ ЦЕЛЬЮ',heroTitle:'Большие перемены начинаются<br><em>с одной конкретной вещи.</em>',heroText:'Иногда между человеком и следующим шагом стоит вполне конкретная вещь: ноутбук, инструмент или ремонт. Wishwell помогает рассказать о такой потребности и найти тех, кто готов её закрыть.',exploreNeeds:'Посмотреть потребности',shareStory:'Рассказать свою историю',heroFootnote:'Конкретная потребность. Практическая помощь. Понятная цель.',liveNeedLabel:'опубликованных заявок для просмотра',paymentStatus:'Приём платежей пока не запущен',cityLabel:'Город (необязательно)',cityPlaceholder:'Например, Минск',countryLabel:'Страна',countryPlaceholder:'Например, Беларусь',previewLabel:'МАКЕТ ПРОДУКТА · ПРИМЕР',previewName:'Алекс · Студент',previewLocation:'Образование · Пример профиля',previewCategory:'ОБРАЗОВАНИЕ',previewNeed:'Ноутбук для учёбы в университете',previewDescription:'Надёжный ноутбук для выполнения заданий и участия в онлайн-занятиях.',previewTarget:'стоимость конкретного товара',previewProgress:'Пример прогресса',previewPurchased:'Куплено · чек приложен',previewStatus:'Пример закрытой потребности',example:'ПРИМЕР',visualCaption:'Понятный путь от потребности к результату',principle1:'Чётко сформулированная потребность',principle2:'Прозрачная стоимость',principle3:'Подтверждение покупки',discoverEyebrow:'ПОТРЕБНОСТИ',discoverTitle:'Поддержите конкретную цель.<br><em>Помогите изменить будущее.</em>',discoverText:'Здесь отображаются опубликованные заявки из Wishwell. Можно выбрать конкретный товар или услугу, которую хочется поддержать.',filterAll:'Все',liveNeedLabel:'опубликованных заявок для просмотра',paymentStatus:'Приём платежей пока не запущен',cityLabel:'Город (необязательно)',cityPlaceholder:'Например, Минск',countryLabel:'Страна',countryPlaceholder:'Например, Беларусь',filterEducation:'Образование',filterCreative:'Творчество',filterEssential:'Необходимое',filterCommunity:'Сообщество',searchLabel:'Поиск потребностей',searchPlaceholder:'Поиск по потребности или месту',loading:'Загружаем опубликованные заявки…',emptyTitle:'Пока нет опубликованных заявок',emptyText:'Сейчас нет активных заявок для этого фильтра. Попробуйте другую категорию или загляните позже.',howVisual:'ПОТРЕБНОСТЬ → ДЕЙСТВИЕ',chipSpecific:'Адресная помощь',chipEvidence:'Подтверждение покупки',howEyebrow:'КАК РАБОТАЕТ WISHWELL',howTitle:'От понятной потребности<br>к <em>реальной помощи.</em>',howText:'Идея проста: показать, что именно нужно человеку, сколько это стоит и достигла ли помощь своей цели.',step1Title:'Человек рассказывает о потребности',step1Text:'Личная история, конкретный товар или услуга и примерная стоимость.',step2Title:'Спонсор выбирает, кому помочь',step2Text:'Можно изучить опубликованные заявки и решить, какую из них поддержать.',step3Title:'Результат можно подтвердить',step3Text:'В планируемой модели предусмотрены обновления и чеки. Приём платежей пока не запущен.',promiseEyebrow:'ПРИНЦИПЫ, КОТОРЫЕ МЫ ЗАКЛАДЫВАЕМ',promiseTitle:'Доверие —<br><em>часть каждого этапа.</em>',promiseText:'Платформа помощи должна честно показывать, что уже работает, а что ещё находится в разработке.',promise1Title:'Модерация заявок',promise1Text:'Новые заявки отправляются на проверку до публикации.',promise2Title:'Конкретная стоимость',promise2Text:'В каждой заявке указан товар или услуга и целевая сумма.',promise3Title:'Подтверждения, а не обещания',promise3Text:'Подтверждение покупки и структурированные обновления запланированы, но пока не работают.',comingSoon:'СКОРО',promise4Title:'Уважение к человеку',promise4Text:'Пользователь сам решает, чем делиться. Личные, медицинские и финансовые документы нельзя публиковать.',closingEyebrow:'НЕБОЛЬШАЯ ПОМОЩЬ МОЖЕТ МНОГО ИЗМЕНИТЬ',closingTitle:'Помогите сделать<br><em>следующий шаг.</em>',closingText:'Расскажите, что вам нужно, или найдите заявку, которую захотите поддержать.',footerLine:'Маленькие поступки. Реальные перемены.',contact:'Контакты',earlyAccess:'Ранний доступ',modalKicker:'ВАША ИСТОРИЯ ВАЖНА',modalTitle:'Расскажите о своей <em>потребности.</em>',modalIntro:'Опишите, что поможет вам двигаться дальше. Заявка сохранится и отправится на модерацию. До одобрения она не будет опубликована. Платежи пока недоступны.',yourName:'Ваше имя',namePlaceholder:'Как к вам обращаться?',locationLabel:'Страна или город',locationPlaceholder:'Например, Минск, Беларусь',categoryLabel:'Категория',chooseCategory:'Выберите категорию',amountLabel:'Примерная стоимость (USD)',storyLabel:'Ваша история',storyPlaceholder:'Что произошло, почему это важно и как помощь изменит ситуацию?',titleLabel:'Краткое название заявки',titlePlaceholder:'Например, ноутбук для учёбы',itemLabel:'На что именно пойдут средства?',itemPlaceholder:'Например, ноутбук для учёбы',formNote:'Не прикладывайте медицинские документы, номера удостоверений личности, банковские данные и другую конфиденциальную информацию.',saveStory:'Отправить на проверку',loginPrompt:'Войдите или создайте аккаунт, чтобы рассказать о потребности.',loadError:'Не удалось загрузить заявки.',noResults:'Ничего не найдено. Измените поиск или категорию.',statusPublished:'Опубликовано',categoryEducation:'Образование',categoryCreative:'Творчество',categoryEssential:'Необходимое',categoryCommunity:'Сообщество',authWelcome:'ДОБРО ПОЖАЛОВАТЬ В WISHWELL',authLoginTitle:'Вход.',authSignupTitle:'Создать аккаунт.',authLoginIntro:'Войдите, чтобы управлять своими заявками.',authSignupIntro:'Создайте аккаунт, чтобы отправлять заявки и управлять ими.',authName:'Ваше имя',authEmail:'Электронная почта',authPassword:'Пароль',authLogin:'Войти',authSignup:'Создать аккаунт',authSwitchSignup:'Впервые в Wishwell? ',authSwitchLogin:'Уже зарегистрированы? ',authSwitchSignupBtn:'Создать аккаунт',authSwitchLoginBtn:'Войти',authWait:'Подождите…',authConfirm:'Аккаунт создан. Подтвердите адрес электронной почты, затем войдите.',authSuccess:'Аккаунт создан. Теперь можно отправить заявку.',loginSuccess:'Вы вошли в аккаунт.',logoutSuccess:'Вы вышли из аккаунта.',submitSuccess:'Заявка отправлена на модерацию. После проверки она появится публично.',submitError:'Не удалось отправить заявку.'},
be:{skip:'Перайсці да змесціва',announcement:'Дапамога, якая становіцца канкрэтным дзеяннем',announcement2:'Зразумелыя патрэбы. Рэальная дапамога.',navDiscover:'Патрэбы',navHow:'Як гэта працуе',navPromise:'Нашы прынцыпы',login:'Увайсці',shareWish:'Расказаць пра патрэбу',eyebrow:'ДАПАМОГА З ЯСНАЙ МЭТАЙ',heroTitle:'Вялікія змены пачынаюцца<br><em>з адной канкрэтнай рэчы.</em>',heroText:'Часам паміж чалавекам і наступным крокам стаіць цалкам канкрэтная рэч: ноўтбук, інструмент або рамонт. Wishwell дапамагае расказаць пра такую патрэбу і знайсці тых, хто гатовы яе закрыць.',exploreNeeds:'Паглядзець патрэбы',shareStory:'Расказаць сваю гісторыю',heroFootnote:'Канкрэтная патрэба. Практычная дапамога. Зразумелая мэта.',liveNeedLabel:'апублікаваных заявак для прагляду',paymentStatus:'Прыём плацяжоў пакуль не запушчаны',cityLabel:'Горад (неабавязкова)',cityPlaceholder:'Напрыклад, Мінск',countryLabel:'Краіна',countryPlaceholder:'Напрыклад, Беларусь',previewLabel:'МАКЕТ ПРАДУКТУ · ПРЫКЛАД',previewName:'Аляксей · Студэнт',previewLocation:'Адукацыя · Прыклад профілю',previewCategory:'АДУКАЦЫЯ',previewNeed:'Ноўтбук для вучобы ва ўніверсітэце',previewDescription:'Надзейны ноўтбук для выканання заданняў і ўдзелу ў анлайн-занятках.',previewTarget:'кошт канкрэтнага тавару',previewProgress:'Прыклад прагрэсу',previewPurchased:'Набыты · чэк прыкладзены',previewStatus:'Прыклад закрытай патрэбы',example:'ПРЫКЛАД',visualCaption:'Зразумелы шлях ад патрэбы да выніку',principle1:'Дакладна сфармуляваная патрэба',principle2:'Празрысты кошт',principle3:'Пацвярджэнне пакупкі',discoverEyebrow:'ПАТРЭБЫ',discoverTitle:'Падтрымайце канкрэтную мэту.<br><em>Дапамажыце змяніць будучыню.</em>',discoverText:'Тут паказваюцца апублікаваныя заяўкі з Wishwell. Можна выбраць канкрэтны тавар або паслугу для падтрымкі.',filterAll:'Усе',liveNeedLabel:'апублікаваных заявак для прагляду',paymentStatus:'Прыём плацяжоў пакуль не запушчаны',cityLabel:'Горад (неабавязкова)',cityPlaceholder:'Напрыклад, Мінск',countryLabel:'Краіна',countryPlaceholder:'Напрыклад, Беларусь',filterEducation:'Адукацыя',filterCreative:'Творчасць',filterEssential:'Неабходнае',filterCommunity:'Супольнасць',searchLabel:'Пошук патрэб',searchPlaceholder:'Пошук па патрэбе або месцы',loading:'Загрузка апублікаваных заявак…',emptyTitle:'Пакуль няма апублікаваных заявак',emptyText:'Зараз няма актыўных заявак для гэтага фільтра. Паспрабуйце іншую катэгорыю або завітайце пазней.',howVisual:'ПАТРЭБА → ДЗЕЯННЕ',chipSpecific:'Адрасная дапамога',chipEvidence:'Пацвярджэнне пакупкі',howEyebrow:'ЯК ПРАЦУЕ WISHWELL',howTitle:'Ад зразумелай патрэбы<br>да <em>рэальнай дапамогі.</em>',howText:'Ідэя простая: паказаць, што менавіта патрэбна чалавеку, колькі гэта каштуе і ці дасягнула дапамога сваёй мэты.',step1Title:'Чалавек расказвае пра патрэбу',step1Text:'Асабістая гісторыя, канкрэтны тавар або паслуга і прыблізны кошт.',step2Title:'Спонсар выбірае, каму дапамагчы',step2Text:'Можна паглядзець апублікаваныя заяўкі і вырашыць, якую з іх падтрымаць.',step3Title:'Вынік можна пацвердзіць',step3Text:'У запланаванай мадэлі прадугледжаны абнаўленні і чэкі. Прыём плацяжоў пакуль не запушчаны.',promiseEyebrow:'ПРЫНЦЫПЫ, ЯКІЯ МЫ ЗАКЛАДВАЕМ',promiseTitle:'Давер —<br><em>частка кожнага этапу.</em>',promiseText:'Платформа дапамогі павінна сумленна паказваць, што ўжо працуе, а што яшчэ распрацоўваецца.',promise1Title:'Мадэрацыя заявак',promise1Text:'Новыя заяўкі адпраўляюцца на праверку перад публікацыяй.',promise2Title:'Канкрэтны кошт',promise2Text:'У кожнай заяўцы пазначаны тавар або паслуга і мэтавая сума.',promise3Title:'Пацвярджэнні, а не абяцанні',promise3Text:'Пацвярджэнне пакупкі і структураваныя абнаўленні запланаваныя, але пакуль не працуюць.',comingSoon:'ХУТКА',promise4Title:'Павага да чалавека',promise4Text:'Карыстальнік сам вырашае, чым дзяліцца. Асабістыя, медыцынскія і фінансавыя дакументы нельга публікаваць.',closingEyebrow:'НЕВЯЛІКАЯ ДАПАМОГА МОЖА ШМАТ ЗМЯНІЦЬ',closingTitle:'Дапамажыце зрабіць<br><em>наступны крок.</em>',closingText:'Раскажыце, што вам патрэбна, або знайдзіце заяўку, якую захочаце падтрымаць.',footerLine:'Маленькія ўчынкі. Рэальныя змены.',contact:'Кантакты',earlyAccess:'Ранні доступ',modalKicker:'ВАША ГІСТОРЫЯ ВАЖНАЯ',modalTitle:'Раскажыце пра сваю <em>патрэбу.</em>',modalIntro:'Апішыце, што дапаможа вам рухацца далей. Заяўка захаваецца і адправіцца на мадэрацыю. Да адабрэння яна не будзе апублікаваная. Плацяжы пакуль недаступныя.',yourName:'Ваша імя',namePlaceholder:'Як да вас звяртацца?',locationLabel:'Краіна або горад',locationPlaceholder:'Напрыклад, Мінск, Беларусь',categoryLabel:'Катэгорыя',chooseCategory:'Выберыце катэгорыю',amountLabel:'Прыблізны кошт (USD)',storyLabel:'Ваша гісторыя',storyPlaceholder:'Што адбылося, чаму гэта важна і як дапамога зменіць сітуацыю?',titleLabel:'Кароткая назва заяўкі',titlePlaceholder:'Напрыклад, ноўтбук для вучобы',itemLabel:'На што менавіта пойдуць сродкі?',itemPlaceholder:'Напрыклад, ноўтбук для вучобы',formNote:'Не дадавайце медыцынскія дакументы, нумары пасведчанняў асобы, банкаўскія даныя і іншую канфідэнцыйную інфармацыю.',saveStory:'Адправіць на праверку',loginPrompt:'Увайдзіце або стварыце ўліковы запіс, каб расказаць пра патрэбу.',loadError:'Не ўдалося загрузіць заяўкі.',noResults:'Нічога не знойдзена. Змяніце пошук або катэгорыю.',statusPublished:'Апублікавана',categoryEducation:'Адукацыя',categoryCreative:'Творчасць',categoryEssential:'Неабходнае',categoryCommunity:'Супольнасць',authWelcome:'Сардэчна запрашаем у WISHWELL',authLoginTitle:'Уваход.',authSignupTitle:'Стварыць уліковы запіс.',authLoginIntro:'Увайдзіце, каб кіраваць сваімі заяўкамі.',authSignupIntro:'Стварыце ўліковы запіс, каб адпраўляць заяўкі і кіраваць імі.',authName:'Ваша імя',authEmail:'Электронная пошта',authPassword:'Пароль',authLogin:'Увайсці',authSignup:'Стварыць уліковы запіс',authSwitchSignup:'Упершыню ў Wishwell? ',authSwitchLogin:'Ужо зарэгістраваныя? ',authSwitchSignupBtn:'Стварыць уліковы запіс',authSwitchLoginBtn:'Увайсці',authWait:'Пачакайце…',authConfirm:'Уліковы запіс створаны. Пацвердзіце электронную пошту, затым увайдзіце.',authSuccess:'Уліковы запіс створаны. Цяпер можна адправіць заяўку.',loginSuccess:'Вы ўвайшлі ва ўліковы запіс.',logoutSuccess:'Вы выйшлі з уліковага запісу.',submitSuccess:'Заяўка адпраўлена на мадэрацыю. Пасля праверкі яна з’явіцца публічна.',submitError:'Не ўдалося адправіць заяўку.'}
};
const t=k=>tr[language]?.[k]||tr.en[k]||k;

function applyLanguage(next) {
  language = tr[next] ? next : 'en';
  localStorage.setItem('wishwell-language', language);
  document.documentElement.lang = language;
  $('#languageSelect').value = language;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  $('#loginBtn').textContent = currentUser
    ? (language === 'ru' ? 'Выйти' : language === 'be' ? 'Выйсці' : 'Log out')
    : t('login');

  renderNeeds();

  const needId = new URLSearchParams(window.location.search).get('need');
  if (needId) loadNeedDetail(needId);
}

$('#languageSelect').addEventListener('change',e=>applyLanguage(e.target.value));
const modal=$('#modalBackdrop');
function openWish(){if(!currentUser){toast(t('loginPrompt'));openAuth();return}lastFocused=document.activeElement;modal.classList.remove('hidden');$('#wishForm input[name="name"]').focus()}
function closeWish(){modal.classList.add('hidden');if(lastFocused?.focus)lastFocused.focus()}
['#startBtn','#heroShare','#closingShare','#howCta','#loadMore'].forEach(sel=>$(sel).addEventListener('click',openWish));
$('#modalClose').addEventListener('click',closeWish);modal.addEventListener('click',e=>{if(e.target===modal)closeWish()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeWish();$('#authBackdrop')?.remove();$('#mobileNav').classList.add('hidden');$('#menuBtn').setAttribute('aria-expanded','false')}});
$('#menuBtn').addEventListener('click',()=>{const nav=$('#mobileNav'),open=nav.classList.toggle('hidden')===false;$('#menuBtn').setAttribute('aria-expanded',String(open))});
$('#mobileNav').addEventListener('click',e=>{if(e.target.closest('a')){$('#mobileNav').classList.add('hidden');$('#menuBtn').setAttribute('aria-expanded','false')}});
function openAuth(mode='login'){let layer=$('#authBackdrop');if(!layer){layer=document.createElement('div');layer.id='authBackdrop';layer.className='modal-backdrop';layer.innerHTML='<section class="modal" role="dialog" aria-modal="true" aria-labelledby="authTitle"><button class="modal-close" id="authClose" aria-label="Close dialog">×</button><div class="modal-kicker" id="authKicker"></div><h2 id="authTitle"></h2><p class="modal-intro" id="authIntro"></p><form class="auth-form" id="authForm"><label id="nameField"><span id="authNameLabel"></span><input name="display_name" maxlength="80" autocomplete="name"></label><label><span id="authEmailLabel"></span><input name="email" type="email" required autocomplete="email"></label><label><span id="authPasswordLabel"></span><input name="password" type="password" required minlength="8" autocomplete="current-password"></label><button class="btn btn-primary form-submit" type="submit" id="authSubmit"></button><div class="auth-switch" id="authSwitch"></div></form></section>';document.body.appendChild(layer);layer.addEventListener('click',e=>{if(e.target===layer)layer.remove()});$('#authClose').addEventListener('click',()=>layer.remove());$('#authForm').addEventListener('submit',submitAuth)}
const signup=mode==='signup';layer.dataset.mode=mode;$('#authKicker').textContent=t('authWelcome');$('#authTitle').textContent=t(signup?'authSignupTitle':'authLoginTitle');$('#authIntro').textContent=t(signup?'authSignupIntro':'authLoginIntro');$('#nameField').classList.toggle('hidden',!signup);$('#authNameLabel').textContent=t('authName');$('#authEmailLabel').textContent=t('authEmail');$('#authPasswordLabel').textContent=t('authPassword');$('#authSubmit').textContent=t(signup?'authSignup':'authLogin');$('#authSwitch').innerHTML=signup?t('authSwitchLogin')+'<button type="button" id="switchAuth">'+t('authSwitchLoginBtn')+'</button>':t('authSwitchSignup')+'<button type="button" id="switchAuth">'+t('authSwitchSignupBtn')+'</button>';$('#switchAuth').addEventListener('click',()=>openAuth(signup?'login':'signup'));layer.classList.remove('hidden')}
async function submitAuth(e){e.preventDefault();const f=new FormData(e.currentTarget),email=String(f.get('email')).trim(),password=f.get('password'),signup=$('#authBackdrop').dataset.mode==='signup',button=$('#authSubmit');button.disabled=true;button.textContent=t('authWait');try{let result;if(signup){result=await db.auth.signUp({email,password,options:{data:{display_name:String(f.get('display_name')).trim()||'Wishwell member'}}});if(result.error)throw result.error;if(!result.data.session){toast(t('authConfirm'));$('#authBackdrop').remove();return}}else{result=await db.auth.signInWithPassword({email,password});if(result.error)throw result.error}$('#authBackdrop').remove();toast(t(signup?'authSuccess':'loginSuccess'));await refreshSession()}catch(err){toast(err.message||'Authentication failed.')}finally{button.disabled=false;button.textContent=t(signup?'authSignup':'authLogin')}}
$('#loginBtn').addEventListener('click',()=>currentUser?logout():openAuth());
async function logout(){await db.auth.signOut();toast(t('logoutSuccess'));await refreshSession()}
async function refreshSession(){const {data}=await db.auth.getSession();currentUser=data.session?.user||null;const login=$('#loginBtn');login.textContent=currentUser?(language==='ru'?'Выйти':language==='be'?'Выйсці':'Log out'):t('login');$('#userPill')?.remove();if(currentUser){const pill=document.createElement('span');pill.id='userPill';pill.className='user-pill';pill.textContent=currentUser.email;login.before(pill)}}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const categoryName=c=>t(({Education:'categoryEducation',Creative:'categoryCreative',Essential:'categoryEssential',Community:'categoryCommunity'})[c]||c);
function updateLiveSignals(){const count=allNeeds.length;const total=$('#publishedNeedCount');if(total)total.textContent=count.toLocaleString(language==='ru'?'ru-RU':language==='be'?'be-BY':'en-US');document.querySelectorAll('[data-count-for]').forEach(node=>{const key=node.dataset.countFor;const value=key==='All'?count:allNeeds.filter(n=>n.category===key).length;node.textContent=String(value)});document.querySelectorAll('.filter[data-category]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.category===activeCategory)))}
function formatNeedDate(value){
  if(!value)return '';
  const date=new Date(value);if(Number.isNaN(date.getTime()))return '';
  return new Intl.DateTimeFormat(language==='ru'?'ru-RU':language==='be'?'be-BY':'en-US',{day:'numeric',month:'short',year:'numeric'}).format(date);
}
function shareNeedLink(id,title){
  const url=new URL(window.location.href);
  ['page','dashboard','person'].forEach(key=>url.searchParams.delete(key));
  url.searchParams.set('need',id);
  const copied=language==='ru'?'Ссылка на заявку скопирована':language==='be'?'Спасылка на заяўку скапіявана':'Request link copied';
  const failed=language==='ru'?'Не удалось скопировать ссылку':language==='be'?'Не атрымалася скапіяваць спасылку':'Could not copy the link';
  if(navigator.share){navigator.share({title:title||'Wishwell',text:title||'Wishwell request',url:url.toString()}).catch(()=>{});}
  else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url.toString()).then(()=>toast(copied)).catch(()=>toast(failed));}
  else toast(url.toString());
}
function renderNeeds(){
  updateLiveSignals();
  const query=$('#searchInput').value.trim().toLowerCase();
  const items=allNeeds.filter(n=>(activeCategory==='All'||n.category===activeCategory)&&[n.title,n.story,n.item_description,n.city,n.country,n.profile?.display_name||''].join(' ').toLowerCase().includes(query));
  const labels=language==='ru'?{view:'Открыть заявку',share:'Поделиться',save:'В избранное',published:'Опубликована',goal:'Цель заявки'}:language==='be'?{view:'Адкрыць заяўку',share:'Падзяліцца',save:'У абранае',published:'Апублікавана',goal:'Мэта заяўкі'}:{view:'View request',share:'Share',save:'Save',published:'Published',goal:'Requested support'};
  $('#storyGrid').innerHTML=items.map((n,index)=>{
    const name=n.profile?.display_name||'Wishwell member',initial=esc((name.trim()[0]||'W').toUpperCase()),loc=[n.city,n.country].filter(Boolean).join(', ');
    const date=formatNeedDate(n.created_at),amount=Number(n.target_amount).toLocaleString(language==='en'?'en-US':language==='ru'?'ru-RU':'be-BY')+' '+esc(n.currency.trim());
    return '<article class="story-card" style="--card-index:'+index+'" data-need-id="'+esc(n.id)+'" tabindex="0" role="link" aria-label="Open request: '+esc(n.title)+'">'+
      '<div class="story-card-top"><div class="story-initial" aria-hidden="true">'+initial+'</div><div class="story-meta"><span class="story-name">'+esc(name)+'</span><span class="story-location">'+esc(loc)+'</span></div><span class="story-category">'+esc(categoryName(n.category))+'</span></div>'+
      '<div class="story-body"><div class="story-card-date">'+(date?'<span>'+esc(date)+'</span>':'')+'<span class="story-status">'+esc(labels.published)+'</span></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.story.slice(0,170))+(n.story.length>170?'…':'')+'</p><div class="story-need"><span class="story-need-label">'+esc(labels.goal)+'</span>'+esc(n.item_description)+'</div>'+
      '<div class="story-bottom"><strong class="story-amount">'+amount+'</strong><div class="story-card-actions"><button type="button" class="need-save-btn" data-save-need="'+esc(n.id)+'" aria-pressed="false" aria-label="'+esc(labels.save)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.8L6 21V4.75Z"/></svg><span data-save-label>'+esc(labels.save)+'</span></button><button type="button" class="story-share-btn" data-share-need="'+esc(n.id)+'" aria-label="'+esc(labels.share)+'">'+esc(labels.share)+'</button><span class="story-open-link">'+esc(labels.view)+' <span aria-hidden="true">↗</span></span></div></div></div></article>';
  }).join('');
  $('#emptyState').classList.toggle('hidden',items.length>0);
  $('#emptyState h3').textContent=query||activeCategory!=='All'?t('noResults'):t('emptyTitle');
  $('#emptyState p').textContent=t('emptyText');
}
function showMainSections(show){
  document.querySelectorAll('#main > section:not(#needDetailPage):not(#productPage)')
    .forEach(section => section.classList.toggle('hidden', !show));
  $('#needDetailPage').classList.toggle('hidden', show);
}

function openNeed(id){
  if(!id) return;
  const url = new URL(window.location.href);
  url.searchParams.set('need', id);
  history.pushState({}, '', url);
  loadNeedDetail(id);
}


async function loadNeedDetail(id) {
  showMainSections(false);
  const content=$('#needDetailContent');
  const copy={
    ru:{loading:'Загружаем заявку…',notFound:'Заявка не найдена или больше не опубликована.',target:'ЦЕЛЕВАЯ СТОИМОСТЬ',item:'Что именно необходимо',story:'История человека',notice:'Платежи пока не подключены. Эта страница предназначена для ознакомления с заявкой.',published:'Опубликована',share:'Поделиться заявкой',date:'Дата публикации',readMore:'Читать полную историю',readLess:'Свернуть историю',updates:'Обновления',noUpdates:'Автор пока не публиковал обновлений.',progress:'Прогресс сбора',progressRaised:'По данным автора заявки',progressTarget:'Цель',progressNotReported:'Автор пока не указал собранную сумму.',progressUnavailable:'Не удалось загрузить прогресс сбора.'},
    be:{loading:'Загружаем заяўку…',notFound:'Заяўка не знойдзена або больш не апублікаваная.',target:'МЭТАВЫ КОШТ',item:'Што менавіта неабходна',story:'Гісторыя чалавека',notice:'Плацяжы пакуль не падключаныя. Гэтая старонка прызначана для азнаямлення з заяўкай.',published:'Апублікавана',share:'Падзяліцца заяўкай',date:'Дата публікацыі',readMore:'Чытаць поўную гісторыю',readLess:'Згарнуць гісторыю',updates:'Абнаўленні',noUpdates:'Аўтар пакуль не публікаваў абнаўленняў.',progress:'Прагрэс збору',progressRaised:'Паводле звестак аўтара заяўкі',progressTarget:'Мэта',progressNotReported:'Аўтар пакуль не пазначыў сабраную суму.',progressUnavailable:'Не ўдалося загрузіць прагрэс збору.'},
    en:{loading:'Loading request…',notFound:'Request not found or no longer published.',target:'ESTIMATED TARGET COST',item:'What exactly is needed',story:'The person’s story',notice:'Payments are not enabled yet. This page is for viewing the request.',published:'Published',share:'Share request',date:'Publication date',readMore:'Read the full story',readLess:'Show less',updates:'Progress updates',noUpdates:'No updates have been shared yet.',progress:'Fundraising progress',progressRaised:'Reported by request owner',progressTarget:'Target',progressNotReported:'The request owner has not reported an amount yet.',progressUnavailable:'Fundraising progress could not be loaded.'}
  }[language]||{};
  content.innerHTML='<div class="need-detail-loading">'+esc(copy.loading||'Loading…')+'</div>';
  const {data:need,error}=await db.from('needs').select('id,owner_id,title,story,item_description,category,country,city,target_amount,currency,created_at').eq('id',id).eq('status','published').maybeSingle();
  if(error||!need){
    content.innerHTML='<div class="need-detail-error"><span aria-hidden="true">↗</span><h2>'+esc(copy.notFound||'Request not found.')+'</h2><p>'+esc(language==='ru'?'Возможно, автор снял её с публикации.':language==='be'?'Магчыма, аўтар зняў яе з публікацыі.':'The author may have unpublished it.')+'</p></div>';
    return;
  }
  const {data:profile}=await db.from('profiles').select('display_name').eq('id',need.owner_id).maybeSingle();
  const {data:publicUpdates, error:updatesError}=await db.from('need_updates').select('id,body,created_at').eq('need_id',need.id).eq('visibility','public').order('created_at',{ascending:false}).limit(20);
  const {data:fundraisingProgress,error:fundraisingProgressError}=await db.from('need_fundraising_progress').select('amount_reported,updated_at').eq('need_id',need.id).maybeSingle();
  const name=profile?.display_name||'Wishwell member',location=[need.city,need.country].filter(Boolean).join(', ');
  const locale=language==='ru'?'ru-RU':language==='be'?'be-BY':'en-US';
  const amount=Number(need.target_amount).toLocaleString(locale)+' '+need.currency.trim(),date=formatNeedDate(need.created_at);
  const authorLabel=language==='ru'?'Автор заявки':language==='be'?'Аўтар заяўкі':'Request author';
  const locationLabel=language==='ru'?'Местоположение':language==='be'?'Месцазнаходжанне':'Location';
  const costNote=language==='ru'?'Стоимость указана автором заявки':language==='be'?'Кошт пазначаны аўтарам заяўкі':'Cost estimate provided by the author';
  const story=String(need.story||'').trim();
  const previewLimit=260;
  let preview=story;
  if(story.length>previewLimit){
    preview=story.slice(0,previewLimit);
    const boundary=preview.lastIndexOf(' ');
    if(boundary>previewLimit-45)preview=preview.slice(0,boundary);
    preview+='…';
  }
  const reportedAmount=Number(fundraisingProgress?.amount_reported||0),targetAmount=Number(need.target_amount||0),progressPercent=targetAmount>0?Math.min(100,reportedAmount/targetAmount*100):0;
  const reportedMoney=reportedAmount.toLocaleString(locale,{maximumFractionDigits:2})+' '+need.currency.trim();
  const targetMoney=targetAmount.toLocaleString(locale,{maximumFractionDigits:2})+' '+need.currency.trim();
  const fundraisingMarkup='<section class="need-detail-section need-fundraising-section"><div class="need-updates-heading"><h2>'+esc(copy.progress||'Fundraising progress')+'</h2></div>'+(fundraisingProgressError?'<p class="need-updates-empty">'+esc(copy.progressUnavailable||'Progress unavailable.')+'</p>':!fundraisingProgress?'<p class="need-updates-empty">'+esc(copy.progressNotReported||'No amount reported yet.')+'</p>':'<div class="need-fundraising-card"><div class="need-fundraising-amount"><div><small>'+esc(copy.progressRaised||'Reported by request owner')+'</small><strong>'+esc(reportedMoney)+'</strong></div><div><small>'+esc(copy.progressTarget||'Target')+'</small><strong>'+esc(targetMoney)+'</strong></div></div><div class="fundraising-progress-track" role="progressbar" aria-label="'+esc(copy.progress||'Fundraising progress')+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(progressPercent)+'"><span style="width:'+progressPercent.toFixed(2)+'%"></span></div><div class="need-fundraising-footer"><span>'+Math.round(progressPercent)+'%</span><small>'+esc(copy.progressRaised||'Reported by request owner')+'</small></div></div>')+'</section>';
  const updatesMarkup='<section class="need-detail-section need-updates-section"><div class="need-updates-heading"><h2>'+esc(copy.updates||'Progress updates')+'</h2><span>'+((publicUpdates||[]).length)+'</span></div>'+(updatesError?'<p class="need-updates-empty">'+esc(language==='ru'?'Не удалось загрузить обновления.':language==='be'?'Не ўдалося загрузіць абнаўленні.':'Updates could not be loaded.')+'</p>':(publicUpdates||[]).length?'<div class="need-update-list">'+publicUpdates.map(update=>'<article class="need-update-item"><time>'+esc(new Date(update.created_at).toLocaleString(locale,{dateStyle:'medium',timeStyle:'short'}))+'</time><p>'+esc(update.body).replace(/\n/g,'<br>')+'</p></article>').join('')+'</div>':'<p class="need-updates-empty">'+esc(copy.noUpdates||'No updates yet.')+'</p>')+'</section>';
  const storyMarkup='<section class="need-detail-section need-story-section"><h2>'+esc(copy.story||'The story')+'</h2><p class="need-detail-story need-story-preview">'+esc(preview).replace(/\n/g,'<br>')+'</p>'+
    (story.length>previewLimit?'<div class="need-story-full" hidden><p class="need-detail-story">'+esc(story).replace(/\n/g,'<br>')+'</p></div><button type="button" class="need-story-toggle" aria-expanded="false">'+esc(copy.readMore||'Read the full story')+'</button>':'')+'</section>';
  content.innerHTML='<article class="need-detail-card">'+
    '<div class="need-detail-heading"><div><span class="story-category">'+esc(categoryName(need.category))+'</span><span class="need-detail-published"><i></i>'+esc(copy.published||'Published')+'</span></div><div class="need-detail-actions"><button type="button" class="need-save-btn need-detail-save" data-save-need="'+esc(need.id)+'" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.8L6 21V4.75Z"/></svg><span data-save-label>Save</span></button><button type="button" class="need-detail-share" data-share-need="'+esc(need.id)+'"><span aria-hidden="true">↗</span>'+esc(copy.share||'Share request')+'</button></div></div>'+
    '<h1>'+esc(need.title)+'</h1>'+
    '<div class="need-detail-meta"><button type="button" class="need-detail-author" data-open-person="1" data-need-id="'+esc(need.id)+'"><span class="need-detail-avatar">'+esc((name.trim()[0]||'W').toUpperCase())+'</span><span><small>'+esc(authorLabel)+'</small><strong>'+esc(name)+'</strong></span></button>'+
    (location?'<span class="need-detail-location"><small>'+esc(locationLabel)+'</small><strong>'+esc(location)+'</strong></span>':'')+
    (date?'<span class="need-detail-date"><small>'+esc(copy.date||'Publication date')+'</small><strong>'+esc(date)+'</strong></span>':'')+'</div>'+
    '<section class="need-detail-goal"><div><small>'+esc(copy.target||'TARGET AMOUNT')+'</small><strong>'+esc(amount)+'</strong></div><span>'+esc(costNote)+'</span></section>'+
    '<section class="need-detail-section"><h2>'+esc(copy.item||'What is needed')+'</h2><p class="need-detail-item">'+esc(need.item_description)+'</p></section>'+
    fundraisingMarkup+
    storyMarkup+
    updatesMarkup+
    '<div class="need-detail-notice"><span aria-hidden="true">i</span><p>'+esc(copy.notice||'Payments are not enabled yet.')+'</p></div></article>';
}


function syncNeedPage(){
  const id = new URLSearchParams(window.location.search).get('need');
  if(id){
    loadNeedDetail(id);
  }else{
    showMainSections(true);
    $('#needDetailContent').textContent = '';
  }
}

$('#storyGrid').addEventListener('click', e => {
  const share=e.target.closest('[data-share-need]');
  if(share){e.preventDefault();e.stopPropagation();const need=allNeeds.find(item=>item.id===share.dataset.shareNeed);shareNeedLink(share.dataset.shareNeed,need?.title);return;}
  const card=e.target.closest('[data-need-id]');
  if(card)openNeed(card.dataset.needId);
});
document.addEventListener('click',e=>{
  const share=e.target.closest('#needDetailContent [data-share-need]');
  if(share){e.preventDefault();shareNeedLink(share.dataset.shareNeed,$('#needDetailContent h1')?.textContent||'Wishwell');return;}
  const toggle=e.target.closest('#needDetailContent .need-story-toggle');
  if(toggle){
    const full=toggle.previousElementSibling;
    const expanded=toggle.getAttribute('aria-expanded')==='true';
    toggle.setAttribute('aria-expanded',String(!expanded));
    full.hidden=expanded;
    toggle.textContent=expanded
      ? (language==='ru'?'Читать полную историю':language==='be'?'Чытаць поўную гісторыю':'Read the full story')
      : (language==='ru'?'Свернуть историю':language==='be'?'Згарнуць гісторыю':'Show less');
  }
});

$('#storyGrid').addEventListener('keydown', e => {
  if(e.key !== 'Enter' && e.key !== ' ') return;
  if(e.target.closest('button,a,input,select,textarea,[data-open-person]')) return;
  const card = e.target.closest('[data-need-id]');
  if(card){
    e.preventDefault();
    openNeed(card.dataset.needId);
  }
});

$('#backToNeeds').addEventListener('click', () => {
  const url = new URL(window.location.href);
  url.searchParams.delete('need');
  history.pushState({}, '', url);
  syncNeedPage();
});

window.addEventListener('popstate', syncNeedPage);async function loadNeeds(){const grid=$('#storyGrid');grid.innerHTML='<div class="loading-state">'+t('loading')+'</div>';const {data,error}=await db.from('needs').select('id,owner_id,title,story,item_description,category,country,city,target_amount,currency,created_at').eq('status','published').order('created_at',{ascending:false}).limit(60);if(error){grid.innerHTML='';$('#emptyState').classList.remove('hidden');$('#emptyState h3').textContent=t('loadError');$('#emptyState p').textContent=error.message;return}const ids=[...new Set((data||[]).map(n=>n.owner_id))];let profiles={};if(ids.length){const p=await db.from('profiles').select('id,display_name').in('id',ids);if(!p.error)(p.data||[]).forEach(row=>profiles[row.id]=row)}allNeeds=(data||[]).map(n=>({...n,profile:profiles[n.owner_id]}));renderNeeds()}
$('#filters').addEventListener('click',e=>{const btn=e.target.closest('[data-category]');if(!btn)return;activeCategory=btn.dataset.category;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===btn));renderNeeds()});$('#searchInput').addEventListener('input',renderNeeds);


$('#wishForm').addEventListener('submit', async e => {
  e.preventDefault();

  const form = e.currentTarget;

  if (!currentUser) {
    toast(t('loginPrompt'));
    return;
  }

  const f = new FormData(form);
  const name = String(f.get('name') || '').trim();
  const city = String(f.get('city') || '').trim();
  const country = String(f.get('country') || '').trim();
  const item = String(f.get('item') || '').trim();
  const title = String(f.get('title') || '').trim();
  const story = String(f.get('story') || '').trim();
  const category = String(f.get('category') || '');
  const amount = Number(f.get('amount'));


if (name.length < 1 || name.length > 60) {
  toast('Name must contain 1–60 characters.');
  return;
}

if (title.length < 10 || title.length > 140) {
  toast('Title must contain 10–140 characters.');
  return;
}

if (item.length < 5 || item.length > 240) {
  toast('Item description must contain 5–240 characters.');
  return;
}

if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
  toast('Enter an amount between 1 and 100000 USD.');
  return;
}

if (country.length < 2 || country.length > 80 || city.length > 80 || story.length < 30 || story.length > 3000) {
  toast('Add a country and check your story (30–3000 characters).');
  return;
}

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = t('authWait');

  try {
    const { error: profileError } = await db
      .from('profiles')
      .update({ display_name: name })
      .eq('id', currentUser.id);

    if (profileError) throw profileError;

    const payload = {
      owner_id: currentUser.id,
      title,
      story,
      item_description: item,
      category,
      country,
      city: city || null,
      target_amount: amount,
      currency: 'USD',
      status: 'pending_review'
    };

    const { error } = await db.from('needs').insert(payload);

    if (error) throw error;

    closeWish();
    form.reset();
    toast(t('submitSuccess'));
    await loadNeeds();
  } catch (err) {
    toast(err.message || t('submitError'));
  } finally {
    button.disabled = false;
    button.innerHTML =
      '<span data-i18n="saveStory">' + t('saveStory') +
      '</span><svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M7 17 17 7M7 7h10v10"/></svg>';
  }
});

function revealOnScroll(){const els=document.querySelectorAll('.reveal');if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(el=>el.classList.add('is-visible'));return}const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}}),{threshold:.12});els.forEach(el=>io.observe(el))}
(async()=>{
  applyLanguage(language);
  revealOnScroll();
  await refreshSession();
  await loadNeeds();
  syncNeedPage();
  db.auth.onAuthStateChange((_event,session)=>{
    currentUser=session?.user||null;
    refreshSession();
  });
})();
