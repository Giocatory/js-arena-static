const _t=(id,...t)=>THEORY.find(c=>c.id==id).tasks.push(...t);
_t('http','parseCookie','paginate','backoff','router','limiter','jwt');_t('node','validate','idem');_t('arch','ttl','topo');_t('sql','sql_insert','sql_update','sql_delete','sql_index','sql_trans');
ins('http','<p><b>REST:</b>',dm('backoff','Экспоненциальная пауза между ретраями'));
