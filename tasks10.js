const SQLSEED=`CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT, city TEXT, age INT);
INSERT INTO users VALUES (1,'Аня','Москва',28),(2,'Борис','Казань',35),(3,'Вера','Москва',22),(4,'Глеб','Сочи',41),(5,'Дина','Казань',30);
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INT, total INT, status TEXT);
CREATE TABLE accounts(id INTEGER PRIMARY KEY, owner TEXT, balance INT);
INSERT INTO accounts VALUES (1,'Аня',500),(2,'Борис',100);
INSERT INTO orders VALUES (1,1,500,'paid'),(2,1,300,'paid'),(3,2,700,'paid'),(4,2,100,'cancelled'),(5,3,200,'paid'),(6,5,900,'paid'),(7,5,50,'paid');`;
(()=>{const SC='<details><summary>Схема таблиц</summary><pre>users(id, name, city, age)\norders(id, user_id, total, status)   -- status: paid | cancelled\naccounts(id, owner, balance)</pre></details>';
const S=(id,track,title,xp,theory,task,exp,hint='',check)=>({id,kind:'sql',track,title:'🗄️ SQL: '+title,xp,theory:theory+SC,task,starter:check?'-- напиши команды\n':'-- напиши запрос\nSELECT \n',tests:[['rows',exp]],hint,check});
DATA.tasks.push(
S('sql_select',0,'Фильтр и сортировка',20,'<code>SELECT колонки FROM таблица WHERE условие ORDER BY колонка</code>.','Имена пользователей из города «Москва» по алфавиту.',[['Аня'],['Вера']]),
S('sql_order',0,'Топ по возрасту',25,'<code>ORDER BY ... DESC</code> и <code>LIMIT n</code>.','Имя и возраст трёх самых старших пользователей (от старшего).',[['Глеб',41],['Борис',35],['Дина',30]]),
S('sql_count',1,'Группировка',35,'<code>GROUP BY</code> схлопывает строки в группы, <code>COUNT(*)</code> считает размер группы.','Для каждого города: <code>city</code> и число пользователей <code>n</code>. Сначала больше пользователей, при равенстве — по названию города.',[['Казань',2],['Москва',2],['Сочи',1]]),
S('sql_join',1,'JOIN',45,'<code>JOIN ... ON</code> соединяет строки по ключу. Агрегаты считай после фильтрации <code>WHERE</code>.','Имя и сумма оплаченных (<code>paid</code>) заказов. Только у кого они есть; по имени.',[['Аня',800],['Борис',700],['Вера',200],['Дина',950]]),
S('sql_left',2,'LEFT JOIN',55,'<code>LEFT JOIN</code> оставляет все строки слева, <code>COUNT(o.id)</code> не считает NULL.','Имя каждого пользователя и число его заказов (любых) <code>n</code>, по <code>id</code>. Глеб должен быть с нулём.',[['Аня',2],['Борис',2],['Вера',1],['Глеб',0],['Дина',2]]),
S('sql_having',2,'HAVING',60,'<code>WHERE</code> фильтрует строки до группировки, <code>HAVING</code> — группы после неё.','Город и выручка <code>revenue</code> по оплаченным заказам, только города, где выручка строго больше 1000.',[['Казань',1650]]),
S('sql_none',2,'Без заказов',50,'Подзапрос: <code>WHERE id NOT IN (SELECT ...)</code> или <code>LEFT JOIN ... WHERE o.id IS NULL</code>.','Имена пользователей, у которых нет ни одного заказа.',[['Глеб']]),
S('sql_avg',3,'Подзапрос со средним',90,'Скалярный подзапрос возвращает одно значение: <code>HAVING AVG(x) &gt; (SELECT AVG(x) FROM ...)</code>.','Имена пользователей, у которых средний чек оплаченных заказов выше среднего чека всех оплаченных заказов. По имени.',[['Борис'],['Дина']],'Сначала посчитай общий AVG отдельным запросом')
,S('sql_insert',2,'INSERT',40,'<code>INSERT INTO таблица (колонки) VALUES (значения)</code>. После выполнения мы сами проверим данные.','Добавь заказ: <code>id 8</code>, пользователь 4 (Глеб), сумма 1200, статус <code>paid</code>.',[[8,4,1200,'paid']],'','SELECT * FROM orders WHERE id = 8'),
S('sql_update',2,'UPDATE',45,'<code>UPDATE таблица SET колонка = значение WHERE условие</code>. Без WHERE изменятся все строки!','Переведи Веру (<code>id 3</code>) в город «Сочи».',[['Вера','Сочи']],'','SELECT name, city FROM users WHERE id = 3'),
S('sql_delete',2,'DELETE',45,'<code>DELETE FROM таблица WHERE условие</code>. Сначала проверь условие через SELECT.','Удали все отменённые (<code>cancelled</code>) заказы.',[[6]],'','SELECT COUNT(*) FROM orders'),
S('sql_index',3,'Индекс',60,'<code>CREATE INDEX имя ON таблица(колонка)</code> ускоряет поиск по колонке; платой становится замедление записи.','Создай индекс по <code>orders(user_id)</code> (имя любое).',[[1]],'','SELECT COUNT(*) FROM sqlite_master WHERE type = \'index\' AND tbl_name = \'orders\''),
S('sql_trans',3,'Транзакция',80,'<code>BEGIN; ...; COMMIT;</code> — набор команд выполняется целиком или никак (ACID). Перевод денег — классический пример.','Переведи 100 с аккаунта Ани (<code>id 1</code>) на аккаунт Бориса (<code>id 2</code>) в одной транзакции.',[[400],[200]],'','SELECT balance FROM accounts ORDER BY id')
);
DATA.tasks.sort((a,b)=>a.track-b.track)})();
