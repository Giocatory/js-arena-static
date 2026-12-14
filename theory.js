const THEORY=(()=>{const C=(id,track,title,tasks,html)=>({id,track,title,tasks,html});return[
C('values',0,'Значения, типы, операторы',['typeName','clamp','isEven','sum','fizzBuzz','bugSum','bugFloat'],`
<p>В JS 7 примитивов: <code>string number bigint boolean undefined null symbol</code>. Всё остальное — объекты (массивы, функции, даты). Примитивы копируются <b>по значению</b>, объекты — <b>по ссылке</b>: <code>const b = a</code> для объекта даёт второе имя того же объекта.</p>
<pre>typeof null      // 'object' — историческая ошибка
typeof []        // 'object' → используй Array.isArray(x)
0.1 + 0.2        // 0.30000000000000004 (двоичная арифметика IEEE 754)
'5' * 2  // 10      '5' + 2  // '52'</pre>
<p><b>Равенство:</b> всегда <code>===</code>. У <code>==</code> запутанные правила приведения (<code>'' == 0</code>, <code>null == undefined</code>). <code>NaN !== NaN</code> — проверяй через <code>Number.isNaN</code>.</p>
<p><b>Falsy:</b> <code>false 0 '' null undefined NaN 0n</code>. Всё остальное truthy, включая <code>'0'</code> и <code>[]</code>.</p>
<p><b>Операторы:</b> <code>a ?? b</code> подставляет b только для null/undefined (<code>0 ?? 5</code> → 0), а <code>a || b</code> — для любого falsy. <code>user?.address?.city</code> не падает на undefined. Деньги считай в копейках или округляй.</p>`),
C('functions',1,'Функции, область видимости, замыкания',['counter','once','memoize','compose','curry','bugVar','debounce'],`
<p><b>Область видимости:</b> <code>let/const</code> — блочная, <code>var</code> — функциональная и «всплывает» со значением undefined. Обращение к let/const до объявления — ReferenceError (TDZ). Объявление <code>function f(){}</code> всплывает целиком.</p>
<p><b>Замыкание</b> — функция плюс ссылка на окружение, в котором она создана. Окружение живёт, пока на него есть ссылки.</p>
<pre>function counter() { let n = 0; return () => ++n; }
const a = counter(); a(); a();   // 2 — n недоступна снаружи
for (var i = 0; i &lt; 3; i++) setTimeout(() => console.log(i));  // 3 3 3
for (let j = 0; j &lt; 3; j++) setTimeout(() => console.log(j));  // 0 1 2</pre>
<p>Замыкания дают приватное состояние, фабрики, мемоизацию, <code>once</code>, <code>debounce</code>. Функции — значения: их передают и возвращают (higher-order: <code>map, filter, reduce</code>). <b>Композиция:</b> <code>compose(f,g)(x) = f(g(x))</code>. <b>Карринг:</b> <code>f(a)(b)</code>. Параметры: по умолчанию <code>(a = 1)</code>, остаточные <code>(...args)</code>. У стрелочных функций нет своих <code>this</code> и <code>arguments</code>.</p>`),
C('this',2,'this, прототипы, классы',['myBind','inherit','bugThis','emitter','lru','reactive'],`
<p><code>this</code> определяется <b>в момент вызова</b>: <code>obj.f()</code> → obj; <code>f()</code> → undefined (strict) или window; <code>new F()</code> → новый объект; <code>f.call(ctx)</code>, <code>apply</code>, <code>bind</code> задают явно. Стрелка берёт this из места создания. Вынутый метод теряет контекст: <code>const g = obj.f; g()</code>.</p>
<p><b>Прототипы:</b> у объекта есть скрытая ссылка <code>[[Prototype]]</code>; поиск свойства идёт вверх по цепочке до <code>null</code>. <code>Object.create(proto)</code> создаёт объект с заданным прототипом; <code>F.prototype</code> становится прототипом объектов <code>new F()</code>.</p>
<pre>class A { #secret = 1; hi() { return 'hi'; } static make() { return new A(); } }
class B extends A { hi() { return super.hi() + '!'; } }
new B().hi()   // 'hi!'</pre>
<p><code>class</code> — синтаксис над прототипами. <code>#x</code> — действительно приватные поля. <code>get x(){}</code> / <code>set x(v){}</code> — аксессоры. Наследование связывает классы жёстко; часто лучше композиция (объект содержит другой объект).</p>`),
C('arrays',1,'Массивы: методы и приёмы',['maxOf','unique','groupBy','chunk','range','flatten','sumBy','partition','zip','longest','bugSort','bugMutation'],`
<p>Не мутируют: <code>map filter reduce slice concat flat flatMap find some every includes toSorted toReversed</code>. Мутируют: <code>push pop shift unshift splice sort reverse fill</code>.</p>
<pre>[1,2,3].map(x => x * 2)              // [2,4,6]
[1,2,3,4].filter(x => x % 2)         // [1,3]
[1,2,3].reduce((s, x) => s + x, 0)   // 6 — всегда задавай начальное значение
[10,9,1].sort()                      // [1,10,9] — сравнение как строк!
[10,9,1].sort((a, b) => a - b)       // [1,9,10]</pre>
<p><b>Приёмы:</b> уникальные <code>[...new Set(a)]</code>; частоты и группировка через объект/Map и <code>reduce</code>; копия <code>[...a]</code> (поверхностная!); <code>Array.from({length: n}, (_, i) => i)</code>. <b>Сложность:</b> <code>includes/indexOf</code> — O(n), <code>Set.has</code> и <code>Map.get</code> — O(1), <code>shift</code> — O(n). Не меняй входные данные функции — возвращай новые.</p>`),
C('strings',1,'Строки и регулярные выражения',['reverseStr','capitalize','countVowels','isPalindrome','wordCount','parseQuery','camelCase','truncate','isAnagram'],`
<p>Строки неизменяемы. Методы: <code>slice split trim padStart includes startsWith replaceAll at localeCompare</code>. <code>length</code> считает UTF-16 единицы (эмодзи = 2); символы — через <code>[...s]</code>.</p>
<p><b>Регулярки:</b> <code>/шаблон/флаги</code>. Флаги: <code>g</code> все, <code>i</code> регистр, <code>u</code> юникод. Классы: <code>\\d \\w \\s .</code>, наборы <code>[a-z]</code>, кванторы <code>* + ? {2,5}</code>, группы <code>(...)</code>, именованные <code>(?&lt;y&gt;\\d{4})</code>, границы <code>^ $ \\b</code>.</p>
<pre>'a1b22'.match(/\\d+/g)    // ['1','22']
'x-y_z'.replace(/[-_](\\w)/g, (_, c) => c.toUpperCase())   // 'xYZ'
/^\\S+@\\S+$/.test(email)</pre>
<p><code>match</code> без <code>g</code> возвращает группы, с <code>g</code> — только совпадения (группы с <code>g</code> даёт <code>matchAll</code>). Жадные кванторы берут максимум, <code>*?</code> — минимум. Сложные регулярки с вложенными кванторами могут «зависать» (катастрофический backtracking).</p>`),
C('async',2,'Асинхронность и event loop',['predictOrder','retry','pool','myAll','timeout','pipeAsync','bugAsync','bugRace'],`
<p><b>Event loop:</b> один поток. Порядок: синхронный код → <b>все микротаски</b> (Promise.then, await, queueMicrotask) → одна макротаска (setTimeout, события, I/O) → микротаски → отрисовка.</p>
<pre>console.log(1); setTimeout(() => console.log(2));
Promise.resolve().then(() => console.log(3)); console.log(4);   // 1 4 3 2</pre>
<p><b>Promise:</b> pending → fulfilled или rejected, дальше не меняется. <code>then</code> возвращает новый промис. Комбинаторы: <code>all</code> (падает при первой ошибке), <code>allSettled</code>, <code>race</code>, <code>any</code>. <code>async</code>-функция всегда возвращает промис, <code>await</code> приостанавливает только её.</p>
<pre>const [a, b] = await Promise.all([load(1), load(2)]);   // параллельно, а не по очереди</pre>
<p><b>Ошибки:</b> <code>try/catch</code> вокруг await или <code>.catch</code> в цепочке; необработанный reject — баг. <code>forEach</code> не ждёт async-колбэки: <code>for...of</code> или <code>Promise.all(arr.map(...))</code>. Таймаут и отмена: <code>Promise.race</code>, <code>AbortController</code>.</p>`),
C('es6',1,'ES6+: деструктуризация, spread, коллекции, модули',['pick','omit','defaults','deepClone'],`
<pre>const { a, b = 2, ...rest } = obj;      // деструктуризация объекта
const [x, , z = 0] = arr;               // массива
[a, b] = [b, a];                        // обмен значений
const copy = { ...obj, c: 3 };          // spread (поверхностная копия)
const s = \`Привет, \${name}!\`;           // шаблонная строка
const o = { a, [key]: 1, method() {} }; // короткие свойства, вычисляемые ключи
function f({ name = 'друг' } = {}) {}   // значения по умолчанию в параметрах</pre>
<p><b>Map/Set</b> — любые ключи, порядок вставки, O(1). <b>WeakMap/WeakSet</b> — ключи-объекты не мешают сборке мусора. <b>Итераторы:</b> объект итерируем, если есть <code>[Symbol.iterator]</code>; генератор <code>function*</code> + <code>yield</code> пишет их проще и ленивее. <b>Модули:</b> <code>export</code> / <code>import</code>, у каждого модуля своя область видимости, выполняется один раз. <b>Полезное:</b> <code>Object.entries/fromEntries</code>, <code>structuredClone</code>, <code>Array.prototype.at</code>, <code>?.</code>, <code>??</code>, <code>**</code>.</p>`),
C('net',2,'fetch, JSON, обработка ошибок',['getJson','safeParse','parseDates','fetchRetry'],`
<pre>const res = await fetch('/api/items', { method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'x' }) });
if (!res.ok) throw new Error('HTTP ' + res.status);
const data = await res.json();</pre>
<p><b>Главная ловушка:</b> <code>fetch</code> отклоняется только при сетевой ошибке. Ответы 404/500 — <i>успешный</i> промис, проверяй <code>res.ok</code>. Тело читается один раз (<code>json() text() blob()</code>).</p>
<p><b>JSON:</b> <code>stringify</code> теряет <code>undefined</code> и функции, превращает <code>Date</code> в строку, падает на циклических ссылках. <code>parse</code> кидает SyntaxError — оборачивай в try/catch. Второй аргумент parse (reviver) возвращает нужные типы.</p>
<p><b>Надёжность:</b> таймаут через <code>AbortController</code>; ретраи — для сетевых ошибок и 5xx (с растущей паузой), а не для 4xx; данные сервера проверяй на форму. <b>CORS</b> — правило браузера, настраивается заголовками сервера. Свои ошибки наследуй от <code>Error</code>, причину передавай в <code>cause</code>. Для тестов принимай <code>fetcher</code> параметром — так код проверяется без сети.</p>`),
C('urldate',2,'URL и даты',['buildUrl','daysBetween','formatDate'],`
<p><code>new URL('/a?q=1', 'https://x.io')</code> разбирает адрес: <code>.pathname .searchParams .hash</code>. <code>URLSearchParams</code> сам кодирует значения — не склеивай строки руками.</p>
<pre>const u = new URL('https://x.io/api');
u.searchParams.set('q', 'a b');
String(u)   // 'https://x.io/api?q=a+b'</pre>
<p><b>Даты:</b> <code>Date</code> хранит миллисекунды с 1970-01-01 UTC. <code>new Date('2024-03-01')</code> (ISO без времени) — полночь UTC, а <code>new Date('2024-03-01T00:00')</code> — локальная: отсюда баги с часовыми поясами. Месяцы считаются с 0. <code>toISOString()</code> даёт UTC; <code>getUTC*</code> против <code>get*</code> (локальные). Разница в днях: <code>(b - a) / 864e5</code> для UTC-дат. Вывод: <code>toLocaleDateString('ru-RU')</code> или <code>Intl.DateTimeFormat</code>. Хранить и передавать лучше ISO-строки в UTC.</p>`),
C('dom',2,'DOM и события',['domText','domToggle','domList','domForm','domCounter','domDelegation','domCreate','domModal'],`
<p><b>Выбор:</b> <code>querySelector(All)</code>. <b>Чтение/запись:</b> <code>textContent</code> (безопасно), <code>innerHTML</code> (XSS при чужих данных), <code>classList.add/remove/toggle</code>, <code>dataset</code>, <code>setAttribute</code>. <b>Создание:</b> <code>createElement</code>, <code>append</code>, <code>replaceChildren</code>.</p>
<p><b>События:</b> <code>addEventListener(type, fn)</code>. Фазы: capture → target → <b>bubble</b> (всплытие). <code>e.target</code> — источник, <code>e.currentTarget</code> — где повешен слушатель; <code>preventDefault()</code> отменяет действие браузера, <code>stopPropagation()</code> останавливает всплытие (нужен редко).</p>
<p><b>Делегирование:</b> один слушатель на родителе и проверка <code>e.target.closest('.item')</code> — работает для будущих элементов и экономит память.</p>
<p><b>Производительность:</b> чтение <code>offsetHeight</code> после записи стилей вызывает принудительную раскладку; группируй изменения, используй <code>DocumentFragment</code> и <code>requestAnimationFrame</code>; на <code>scroll/input</code> — debounce или throttle. Снимай слушатели, которые больше не нужны.</p>`),
C('algo',2,'Алгоритмы и сложность',['binarySearch','mergeSort','twoSum','validParens','topK','primes','longestSub','fibGen','deepEqual'],`
<p><b>Big-O</b> — как растёт время от размера n: O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²). Смотри худший случай и память. <b>Приёмы:</b> хеш-таблица (Map/Set) сводит вложенный поиск O(n²) к O(n); два указателя и скользящее окно — для подмассивов и подстрок; бинарный поиск — для отсортированных данных; стек — для скобок и откатов; очередь — для обхода в ширину; рекурсия с мемоизацией — для перекрывающихся подзадач.</p>
<pre>// twoSum за O(n)
const seen = new Map();
for (let i = 0; i &lt; a.length; i++) {
  const j = seen.get(target - a[i]);
  if (j !== undefined) return [j, i];
  seen.set(a[i], i);
}</pre>
<p>Встроенная <code>sort</code> — O(n log n). Свои реализации пишут, чтобы понять идею «разделяй и властвуй». Решая задачу: сначала наивный вариант, потом оценка сложности, потом улучшение.</p>`)]})();
