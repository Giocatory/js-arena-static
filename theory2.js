THEORY.push(
{id:'browser',track:2,title:'Браузерные API: хранилища, роутинг, наблюдатели',tasks:['jsonStorage','throttle','parseRoute'],html:`
<p><b>Хранилища:</b> <code>localStorage</code> (около 5 МБ, только строки, синхронно, живёт «вечно»), <code>sessionStorage</code> (до закрытия вкладки), cookies (уходят на сервер с каждым запросом), IndexedDB (большие структурированные данные, асинхронно). Объекты кладут через <code>JSON.stringify</code> и читают через <code>JSON.parse</code>. Чтение может вернуть <code>null</code>, а запись и разбор — бросить исключение (приватный режим, переполнение, битый JSON), поэтому оборачивай в try/catch. Пароли и токены в localStorage не храни: любая XSS их прочитает.</p>
<p><b>Роутинг без перезагрузки:</b> <code>location.hash</code> + событие <code>hashchange</code> работает на любом статическом хостинге; History API (<code>pushState</code> + <code>popstate</code>) даёт чистые адреса, но нужны настройки сервера.</p>
<p><b>Наблюдатели:</b> <code>IntersectionObserver</code> — виден ли элемент (ленивая загрузка, бесконечная лента), <code>ResizeObserver</code>, <code>MutationObserver</code>. Это эффективнее слушателя scroll.</p>
<p><b>Частота вызовов:</b> <code>throttle</code> пропускает не чаще раза в N мс (scroll, resize, mousemove); <code>debounce</code> ждёт паузы (поиск при вводе). <b>Потоки:</b> тяжёлые вычисления выноси в <code>Web Worker</code>: он не блокирует интерфейс и общается через <code>postMessage</code>.</p>`},
{id:'security',track:2,title:'Безопасность: XSS, pollution, ссылки',tasks:['escapeHtml','sanitizeUrl','safeMerge'],html:`
<p><b>XSS</b> — выполнение чужого скрипта на вашей странице. Источники: <code>innerHTML</code>, <code>document.write</code>, <code>eval</code>, ссылки вида <code>javascript:...</code>, подстановка данных в HTML-строки. Защита: <code>textContent</code> вместо innerHTML; экранирование символов <code>&amp; &lt; &gt; &quot; &#39;</code>; проверка схем URL (только http, https, mailto); заголовок CSP; санитайзер (DOMPurify), если HTML действительно нужен.</p>
<pre>el.textContent = userInput;   // безопасно
el.innerHTML = userInput;     // XSS
a.href = userInput;           // сначала проверь схему</pre>
<p><b>Prototype pollution:</b> небрежное рекурсивное слияние позволяет записать в <code>Object.prototype</code> через ключ <code>__proto__</code>, и поломается весь код. Пропускай ключи <code>__proto__</code>, <code>constructor</code>, <code>prototype</code> или создавай словари через <code>Object.create(null)</code>.</p>
<p><b>CSRF</b> — чужой сайт отправляет запрос от имени пользователя: нужны SameSite-cookies и токены. <b>Секреты:</b> всё, что есть в клиентском коде, публично; ключей с правами записи там быть не должно. <b>Зависимости:</b> фиксируй версии и проверяй пакеты.</p>`},
{id:'perf',track:3,title:'Производительность и память',tasks:['visibleRange','memoize','throttle'],html:`
<p>Сначала измеряй (<code>performance.now()</code>, <code>console.time</code>, вкладка Performance), потом оптимизируй. <b>Типичные причины тормозов:</b> алгоритм хуже нужного (O(n²) вместо O(n)), лишние перерисовки и раскладки DOM, тяжёлый синхронный код в главном потоке, огромные списки, лишние сетевые запросы.</p>
<p><b>Приёмы:</b> кэш и мемоизация; пакетная запись в DOM (<code>DocumentFragment</code>); <code>requestAnimationFrame</code> для анимаций; ленивая загрузка (<code>IntersectionObserver</code>, динамический <code>import()</code>); Web Workers; разбивка долгой работы на куски с возвратом управления браузеру.</p>
<p><b>Виртуализация списков:</b> в DOM лежат только видимые строки плюс запас. Первая видимая: <code>floor(scrollTop / itemH)</code>, последняя: <code>ceil((scrollTop + viewH) / itemH)</code>.</p>
<p><b>Память:</b> утечки дают забытые слушатели и таймеры, замыкания на большие данные, глобальные кэши без лимита. Снимай слушатели, ограничивай кэши (LRU), используй <code>WeakMap</code> для данных, привязанных к объектам.</p>`},
{id:'patterns',track:3,title:'Паттерны: middleware, store, автомат',tasks:['middleware','fsm','reduxStore','emitter'],html:`
<p>Паттерн — проверенное решение типовой задачи; применяй, когда проблема уже есть. <b>Pub/Sub:</b> <code>on / emit / off</code> развязывает отправителя и получателей. <b>Middleware:</b> цепочка функций <code>(ctx, next)</code>; каждая делает что-то до и после <code>await next()</code> (так устроены Express и Koa).</p>
<p><b>Store (Redux):</b> единое состояние меняется только через <code>dispatch(action)</code> и чистую функцию <code>reducer(state, action) → newState</code>; подписчики получают уведомления после изменения. Редьюсер не мутирует состояние и не делает запросов.</p>
<pre>function reducer(s = { n: 0 }, a) {
  return a.type === 'inc' ? { ...s, n: s.n + 1 } : s;
}</pre>
<p><b>Конечный автомат (FSM):</b> явная таблица состояний и разрешённых переходов вместо набора флагов <code>isLoading / isError / isDone</code>: невозможные комбинации становятся невозможными. <b>Strategy:</b> поведение передаётся функцией. <b>Factory:</b> функция создаёт объекты по параметрам. <b>Модуль:</b> замыкание или ES-модуль прячет детали реализации.</p>`}
);
THEORY.find(c=>c.id=='es6').tasks.push('flattenObj');
THEORY.find(c=>c.id=='arrays').tasks.push('rotate');
