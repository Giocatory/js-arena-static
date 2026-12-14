(()=>{const P=(id,track,title,xp,theory,task,fn,tests,hint='')=>({id,kind:'php',track,title:'🐘 PHP: '+title,xp,theory,task,starter:'<?php\n\n'+fn+' {\n    \n}\n',tests,hint});
DATA.tasks.push(
P('php_sum',0,'Сумма',10,'Переменные начинаются с <code>$</code>. Функция: <code>function name($a) { return ...; }</code>.','<code>sum($a, $b)</code> → сумма.','function sum($a, $b)',[['sum(2,3)',5],['sum(-1,1)',0]]),
P('php_str',0,'Заглавные слова',15,'<code>strtolower</code>, <code>ucwords</code>.','<code>titleCase($s)</code>: "hELLO wORLD" → "Hello World".','function titleCase($s)',[["titleCase('hELLO wORLD')",'Hello World']]),
P('php_arr',1,'Уникальные по порядку',25,'<code>array_unique</code> сохраняет ключи, поэтому нужен <code>array_values</code>; <code>sort</code> меняет массив на месте.','<code>uniqueSorted($a)</code> → уникальные значения по возрастанию, ключи с нуля.','function uniqueSorted($a)',[['uniqueSorted([3,1,3,2])',[1,2,3]]]),
P('php_assoc',1,'Частота слов',30,'<code>explode(" ", $s)</code> и <code>array_count_values</code>.','<code>countWords($s)</code> → ассоциативный массив слово → число.','function countWords($s)',[["countWords('a b a')",{'a':2,'b':1}]]),
P('php_sumEven',1,'Сумма чётных',30,'<code>array_filter</code> с колбэком + <code>array_sum</code>.','<code>sumEven($arr)</code> → сумма чётных чисел.','function sumEven($arr)',[['sumEven([1,2,3,4])',6],['sumEven([])',0]]),
P('php_class',2,'Класс-счётчик',45,'<code>class</code>, свойства и <code>$this-&gt;</code>. Состояние объекта живёт в свойствах.','Класс <code>Counter</code> с методами <code>inc()</code> и <code>get()</code>.','class Counter',[['(function(){$c=new Counter();$c->inc();$c->inc();return $c->get();})()',2]]),
P('php_json',2,'JSON',40,'<code>json_encode</code> и флаги <code>JSON_UNESCAPED_UNICODE</code>.','<code>toJson($arr)</code> → JSON-строка без экранирования юникода и слешей.','function toJson($arr)',[["toJson(['a'=>1,'b'=>[1,2]])",'{"a":1,"b":[1,2]}']]),
P('php_safe',3,'Защита от XSS',60,'Весь пользовательский вывод в HTML экранируют <code>htmlspecialchars</code> с <code>ENT_QUOTES</code> и кодировкой UTF-8.','<code>e($s)</code> → безопасная для HTML строка.','function e($s)',[['e("<a href=\'x\'>")',"&lt;a href=&#039;x&#039;&gt;"]],'ENT_QUOTES, "UTF-8"')
);
DATA.tasks.sort((a,b)=>a.track-b.track)})();
