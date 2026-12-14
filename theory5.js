THEORY.push(
{id:'php1',track:2,title:'PHP: основы языка',tasks:['php_sum','php_str','php_arr','php_assoc','php_sumEven'],html:`
<p>PHP выполняется на сервере и отдаёт браузеру готовый HTML или JSON. Код живёт между <code>&lt;?php</code> и <code>?&gt;</code>; переменные начинаются с <code>$</code>, строки склеиваются точкой: <code>'a' . $b</code>, в двойных кавычках работает подстановка <code>"Привет, $name"</code>.</p>
<pre>$n = 5;                       // типы: int, float, string, bool, array, null
function sum(int $a, int $b): int { return $a + $b; }
$arr = ['a' => 1, 'b' => 2];   // массив — и список, и словарь
foreach ($arr as $k => $v) { echo "$k=$v\\n"; }</pre>
<p><b>Массивы</b> — главная структура: <code>array_map array_filter array_reduce array_keys array_values array_unique array_merge sort usort in_array array_key_exists</code>. Колбэки: <code>fn($x) =&gt; $x * 2</code>. <b>Строки:</b> <code>strlen mb_strlen explode implode trim str_contains substr sprintf</code>; для юникода используй <code>mb_*</code>. <b>Сравнение:</b> всегда <code>===</code> и <code>declare(strict_types=1);</code>: слабая типизация PHP — источник багов (<code>'0' == false</code>). <b>Ошибки:</b> включай <code>error_reporting(E_ALL)</code> в разработке, никогда не показывай их пользователям в проде.</p>`},
{id:'php2',track:3,title:'PHP: ООП, типы, Composer',tasks:['php_class','php_json'],html:`
<pre>declare(strict_types=1);
namespace App;
interface Repo { public function find(int $id): ?User; }
final class UserService {
    public function __construct(private Repo $repo) {}      // внедрение зависимости
    public function name(int $id): string {
        return $this->repo->find($id)?->name ?? 'гость';
    }
}</pre>
<p><b>ООП:</b> классы, интерфейсы, абстрактные классы, трейты (повторное использование кода), <code>readonly</code>-свойства, enum (PHP 8.1+), <code>match</code> вместо цепочек if. <b>Принципы:</b> зависимости передаются снаружи (конструктор), а не создаются внутри; программируй на интерфейсах. <b>Исключения:</b> <code>try / catch / finally</code>, свои классы ошибок от <code>Exception</code>.</p>
<p><b>Composer</b> — менеджер пакетов: <code>composer.json</code>, автозагрузка по <b>PSR-4</b> (пространство имён ↔ папка), <code>composer install</code> ставит версии из <code>composer.lock</code>. <b>Стандарты:</b> PSR-12 (стиль), PHPStan или Psalm (статический анализ), PHPUnit или Pest (тесты). <b>Фреймворки:</b> Laravel, Symfony: маршруты, контроллеры, ORM, очереди, миграции; сначала пойми, что они автоматизируют.</p>`},
{id:'php3',track:3,title:'PHP в вебе: запросы, PDO, безопасность',tasks:['php_safe'],html:`
<p><b>Запрос:</b> <code>$_GET</code>, <code>$_POST</code>, <code>$_SERVER</code>, <code>$_COOKIE</code>, тело JSON — <code>json_decode(file_get_contents('php://input'), true)</code>. Любой ввод недоверенный: проверяй тип, длину, формат. <b>Сессии:</b> <code>session_start()</code>, идентификатор в cookie с флагами <code>HttpOnly; Secure; SameSite</code>; после входа вызывай <code>session_regenerate_id(true)</code>.</p>
<pre>$st = $pdo->prepare('SELECT * FROM users WHERE email = :e');
$st->execute(['e' => $email]);          // параметры, а не склейка строк
$user = $st->fetch(PDO::FETCH_ASSOC);
password_hash($pass, PASSWORD_DEFAULT); // хранение
password_verify($pass, $hash);          // проверка</pre>
<p><b>Три главные дыры:</b> <i>SQL-инъекция</i> (лечится подготовленными выражениями), <i>XSS</i> (на выводе <code>htmlspecialchars($s, ENT_QUOTES, 'UTF-8')</code>), <i>CSRF</i> (токен формы + SameSite). Дальше: загрузка файлов (проверяй тип по содержимому, храни вне корня сайта), <code>random_bytes</code> для токенов, ограничение частоты запросов, логирование. Структура: front controller (<code>index.php</code>) → роутер → контроллер → сервис → репозиторий.</p>`},
{id:'git',track:0,title:'Git и командная работа',tasks:[],html:`
<p><b>Git</b> хранит историю снимков проекта (коммитов). Три зоны: рабочая папка → индекс (<code>git add</code>) → репозиторий (<code>git commit</code>). Ветка — лёгкий указатель на коммит.</p>
<pre>git switch -c feature/login     # новая ветка
git add -p && git commit -m "feat: форма входа"
git pull --rebase origin main   # подтянуть чужие изменения
git push -u origin feature/login
git log --oneline --graph       # история</pre>
<p><b>Поток работы:</b> небольшие ветки от main → pull request → ревью → слияние (merge или squash). <b>Конфликты:</b> правишь файл между маркерами <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> и <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>, затем <code>git add</code> и продолжаешь. <b>Спасатели:</b> <code>git stash</code> (отложить), <code>git restore</code> (откатить файл), <code>git revert</code> (безопасно отменить коммит в общей ветке), <code>git reflog</code> (найти потерянное). Не переписывай историю опубликованных веток. Сообщения коммитов: что и зачем, <code>.gitignore</code> для секретов и <code>node_modules</code>.</p>`},
{id:'node',track:3,title:'Node.js: сервер, модули, потоки',tasks:[],html:`
<p>Node.js — JavaScript вне браузера на движке V8. Тот же event loop, но API другие: файлы, сеть, процессы. Модули: ES (<code>import</code>, <code>"type":"module"</code>) или CommonJS (<code>require</code>). Менеджер пакетов — <code>npm</code>, зависимости в <code>package.json</code>, точные версии в lock-файле.</p>
<pre>import http from 'node:http';
http.createServer(async (req, res) => {
  if (req.url === '/api/ping') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true }));
  }
  res.writeHead(404).end();
}).listen(3000);</pre>
<p><b>Важное:</b> один поток, поэтому тяжёлый синхронный код блокирует все запросы (выноси в <code>worker_threads</code> или очередь). Файлы и сеть — асинхронно (<code>fs/promises</code>); большие данные — <b>потоки</b> (<code>stream</code>, <code>pipeline</code>), а не чтение целиком в память. Конфигурация — через переменные окружения (<code>process.env</code>), секреты не в коде. Обрабатывай <code>unhandledRejection</code>, закрывай соединения при <code>SIGTERM</code> (graceful shutdown). Фреймворки: Express, Fastify, NestJS. Валидируй вход (zod, ajv), логируй структурно.</p>`},
{id:'ts',track:3,title:'TypeScript: типы как документация',tasks:[],html:`
<p>TypeScript добавляет статические типы к JS и стирается при сборке. Ошибки находятся до запуска, а типы работают как проверяемая документация и подсказки редактора.</p>
<pre>type User = { id: number; name: string; email?: string };
function show(u: User): string { return u.name.toUpperCase(); }
function first&lt;T&gt;(a: T[]): T | undefined { return a[0]; }          // дженерик
type Shape = { kind: 'c'; r: number } | { kind: 's'; a: number };   // размеченное объединение
function area(s: Shape) { return s.kind === 'c' ? Math.PI * s.r ** 2 : s.a ** 2; }</pre>
<p><b>Основа:</b> <code>interface</code> и <code>type</code>, объединения <code>A | B</code>, пересечения <code>A &amp; B</code>, <code>readonly</code>, литеральные типы, <code>unknown</code> (безопасный «любой»; избегай <code>any</code>). <b>Сужение типов</b> через <code>typeof</code>, <code>in</code>, проверку поля-метки. <b>Утилиты:</b> <code>Partial Pick Omit Record ReturnType Awaited</code>. Включай <code>"strict": true</code>. Типы не проверяют данные на границе: ответ сервера всё равно валидируй (zod) и выводи тип из схемы.</p>`},
{id:'sql',track:3,title:'SQL и базы данных',tasks:[],html:`
<pre>SELECT u.name, COUNT(o.id) AS orders, SUM(o.total) AS revenue
FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid'
WHERE u.created_at &gt;= '2024-01-01'
GROUP BY u.id
HAVING COUNT(o.id) &gt; 0
ORDER BY revenue DESC
LIMIT 10;</pre>
<p><b>Порядок выполнения:</b> FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. <code>INNER JOIN</code> оставляет совпадения, <code>LEFT JOIN</code> — все строки слева. <b>Проектирование:</b> первичный и внешние ключи, нормализация (каждый факт хранится один раз), ограничения <code>NOT NULL UNIQUE CHECK</code>. <b>Индексы</b> ускоряют поиск и сортировку по колонкам из WHERE/JOIN/ORDER BY, но замедляют запись; смотри план <code>EXPLAIN</code>. <b>Транзакции</b> (ACID): набор операций выполняется целиком или никак; уровни изоляции защищают от грязных чтений. <b>Типичные беды:</b> N+1 запрос (запрос в цикле: бери пачкой через JOIN или <code>IN</code>), <code>SELECT *</code>, отсутствие миграций, деньги в float. Параметры запроса — только через подготовленные выражения. SQL (Postgres, MySQL) против NoSQL: выбирай по данным и запросам, а не по моде.</p>`},
{id:'http',track:3,title:'HTTP, REST и авторизация',tasks:[],html:`
<p><b>Запрос:</b> метод + URL + заголовки + тело. <b>Ответ:</b> статус + заголовки + тело. Методы: <code>GET</code> (читает, безопасен и идемпотентен), <code>POST</code> (создаёт), <code>PUT</code> (заменяет), <code>PATCH</code> (меняет частично), <code>DELETE</code>. Идемпотентный метод можно безопасно повторить.</p>
<p><b>Статусы:</b> 200 ок, 201 создано, 204 без тела, 301/302 редирект, 304 не изменилось, 400 плохой запрос, 401 не аутентифицирован, 403 нет прав, 404 не найдено, 409 конфликт, 422 ошибка валидации, 429 слишком часто, 500 ошибка сервера, 503 недоступен.</p>
<p><b>REST:</b> ресурсы в URL (<code>/users/42/orders</code>), глаголы — в методах, единый формат ошибок, пагинация (курсорная надёжнее <code>offset</code>), версии (<code>/v1/</code>). <b>Кэш:</b> <code>Cache-Control</code>, <code>ETag</code> + <code>If-None-Match</code>. <b>Аутентификация:</b> сессии в cookie (<code>HttpOnly Secure SameSite</code>) или токены (JWT: короткий срок + refresh; не храни в localStorage, если есть XSS-риск). Пароли только через bcrypt/argon2. <b>CORS</b> — заголовки <code>Access-Control-*</code> на сервере. Всегда HTTPS. Для событий в реальном времени — WebSocket или SSE.</p>`},
{id:'test',track:3,title:'Тестирование кода',tasks:[],html:`
<p><b>Пирамида:</b> много быстрых юнит-тестов (чистые функции), меньше интеграционных (модуль + БД/сеть), мало сквозных (e2e: Playwright, Cypress). Хороший тест быстр, независим, детерминирован и проверяет поведение, а не реализацию.</p>
<pre>test('sum складывает', () => {
  expect(sum(2, 3)).toBe(5);          // Arrange – Act – Assert
});
test('retry пробует трижды', async () => {
  const fn = vi.fn().mockRejectedValueOnce(1).mockResolvedValue('ok');
  await expect(retry(fn, 3)).resolves.toBe('ok');
});</pre>
<p><b>Тестируемый код:</b> чистые функции без скрытых зависимостей; время, сеть, случайность передавай параметрами (как <code>fetcher</code> в наших задачах). <b>Моки и стабы</b> подменяют внешний мир; не мокай то, что тестируешь. <b>TDD:</b> красный тест → минимальный код → рефакторинг. <b>Покрытие</b> показывает, что не проверено, но не качество тестов. Баг в проде = сначала тест, воспроизводящий его, потом исправление. Инструменты: Vitest/Jest (JS), PHPUnit/Pest (PHP).</p>`},
{id:'arch',track:3,title:'Архитектура и system design',tasks:[],html:`
<p><b>Слои:</b> представление → бизнес-логика → доступ к данным; зависимости направлены внутрь, логика не знает про HTTP и БД. <b>SOLID</b> кратко: у модуля одна причина меняться; расширяй, не правя; зависи от абстракций; интерфейсы узкие. Но простота важнее паттернов: начинай с монолита, дроби по реальной боли.</p>
<p><b>Масштабирование:</b> вертикальное (мощнее сервер) и горизонтальное (больше серверов за балансировщиком; сервис без состояния). <b>Кэш</b> (браузер → CDN → Redis → БД) снимает нагрузку, цена — инвалидация. <b>Очереди</b> (RabbitMQ, SQS, Kafka) разгружают пики и делают долгие задачи асинхронными; обработчик должен быть идемпотентным. <b>БД:</b> реплики на чтение, шардирование, <b>CAP</b>: при разрыве сети выбираешь согласованность или доступность.</p>
<p><b>Надёжность:</b> таймауты и ретраи с джиттером, circuit breaker, rate limit, graceful degradation. <b>Наблюдаемость:</b> логи, метрики (RED: rate, errors, duration), трейсинг, алерты на симптомы. <b>Как проектировать:</b> уточни требования и нагрузку → прикинь цифры → набросай компоненты → найди узкие места → обсуди компромиссы. Решение без указанных минусов — неполное.</p>`},
{id:'devops',track:3,title:'Docker, CI/CD и деплой',tasks:[],html:`
<p><b>Docker</b> упаковывает приложение со всем окружением в образ; контейнер — его запущенный экземпляр. Тот же образ работает на ноутбуке и в проде.</p>
<pre>FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev          # слой с зависимостями кэшируется
COPY . .
USER node
CMD ["node", "server.js"]</pre>
<p><b>Практика:</b> маленькие образы, <code>.dockerignore</code>, не root, секреты не в образе (переменные окружения или секрет-хранилище), данные — в томах. <code>docker compose</code> поднимает приложение, БД и Redis одной командой. <b>CI/CD:</b> на каждый push пайплайн (GitHub Actions) ставит зависимости, запускает линтер, тесты, собирает образ; после успеха выкладывает автоматически. Стратегии выката: rolling, blue-green, canary; всегда план отката. <b>Окружения:</b> dev, staging, prod; конфигурация отдельно от кода. <b>Статический фронтенд</b> можно отдавать с CDN, бэкенд — контейнером. Следи за health-check, логами и бэкапами БД (и проверяй, что восстановление работает).</p>`}
);
const dm=(k,t,...s)=>`<div class="demo" data-demo="${k}" data-t="${t}">${s.map(x=>`<textarea hidden>${x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</textarea>`).join('')}</div>`;
const ins=(id,m,h)=>{const c=THEORY.find(c=>c.id==id);if(c)c.html=c.html.includes(m)?c.html.replace(m,h+m):c.html+h};
ins('csslayout','<p><b>Grid</b>',dm('flex','Flexbox: покрути параметры и смотри на код'));
ins('csslayout','<p><b>position:</b>',dm('grid','Grid: колонки и gap'));
ins('cssbase','<p><b>Блочная модель:</b>',dm('spec','Специфичность: сравни два селектора'));
THEORY.find(c=>c.id=='cssbase').html+=dm('box','Блочная модель: реальная ширина блока');
ins('cssmodern','<p><b>Переходы и анимации:</b>',dm('live','Переменные и hover — меняй код и смотри результат','<button class="b">Наведи курсор</button>',':root { --accent: #7c3aed }\n.b { background: var(--accent); color: #fff; border: 0; padding: 10px 18px;\n  border-radius: 8px; transition: transform .3s, background .3s; }\n.b:hover { --accent: #059669; transform: scale(1.1); }'));
ins('cssmodern','<p><b>Адаптивность:</b>',dm('ease','Кривые easing: как меняется скорость'));
ins('html','<p><b>Формы:</b>',dm('live','Форма: попробуй отправить пустое поле','<form>\n  <label for="e">Email</label><br>\n  <input id="e" type="email" required><br>\n  <button>Отправить</button>\n</form>','label { font-weight: 700 }\ninput { margin: 4px 0 8px; padding: 4px }'));
ins('async','<p><b>Promise:</b>',dm('loop','Event loop по шагам'));
ins('functions','<p>Замыкания дают',dm('run','Замыкание: каждый счётчик помнит своё n',"function counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = counter(), b = counter();\nconsole.log(a(), a(), a());   // 1 2 3\nconsole.log(b());             // 1 — свой n"));
ins('arrays','<p><b>Приёмы:</b>',dm('run','Методы массивов в действии',"const nums = [5, 2, 9, 1];\nconsole.log(nums.map(x => x * 2));\nconsole.log(nums.filter(x => x > 2));\nconsole.log(nums.reduce((s, x) => s + x, 0));\nconsole.log([...nums].sort((a, b) => a - b));\nconsole.log(nums);  // исходный не изменился"));
ins('this','<p><b>Прототипы:</b>',dm('run','Потерянный this',"const user = {\n  name: 'Аня',\n  hi() { return 'Привет, ' + this.name; },\n};\nconsole.log(user.hi());\nconst f = user.hi;\ntry { console.log(f()); } catch (e) { console.log('Ошибка: ' + e.message); }\nconsole.log(f.call({ name: 'Борис' }));"));
const ROAD=[['Старт',['html','cssbase','values','git']],['Junior',['csslayout','functions','arrays','strings','es6','dom']],['Middle',['this','async','net','urldate','browser','cssmodern','algo','projects','php1']],['Senior Fullstack',['ts','node','sql','http','security','perf','patterns','test','php2','php3','arch','devops']]];
function roadHtml(){const d=new Set(S.me.solved);return`<div class="card road"><h3>Путь до Senior Fullstack</h3>${ROAD.map(([n,ids])=>`<div class="stage-row"><b>${n}</b><div>${ids.map(id=>{const c=THEORY.find(c=>c.id==id);if(!c)return'';const ok=c.tasks.length&&c.tasks.every(x=>d.has(x));return`<a href="#" class="rc ${ok?'ok':''}" onclick="S.th='${id}';go('theory');return false">${ok?'✓ ':''}${c.title.slice(0,34)}</a>`}).join('')}</div></div>`).join('')}</div>`}
