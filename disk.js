/* Official APK download. The browser never opens a release page. */
var YoHo=(function(){
  var repo='deepworks-soft/yo-ho',base='https://api.github.com/repos/'+repo+'/releases/latest',fallback='https://deep-cinema.deepworks-soft.workers.dev/apk',info=null;
  function current(){
    if(info)return info;
    info=fetch(base,{headers:{Accept:'application/vnd.github+json'}}).then(function(r){if(!r.ok)throw Error('Сервис загрузки '+r.status);return r.json()}).then(function(j){
      if(j.draft||j.prerelease)throw Error('Нет стабильного релиза');
      var v=(j.tag_name||'').replace(/^v/,'');
      if(!/^\d+\.\d+\.\d+$/.test(v))throw Error('Неверная версия');
      var a=(j.assets||[]).filter(function(x){return x.state==='uploaded'});
      return{version:v,date:j.published_at||'',assets:a,files:a.map(function(x){return x.name})};
    }).catch(function(e){info=null;throw e});
    return info;
  }
  function download(kind,cb){
    if(kind!=='apk')return;
    if(cb)cb('Ищу официальную версию…');
    return current().then(function(c){
      var name='Yo-ho-'+c.version+'.apk';
      var url='https://github.com/'+repo+'/releases/download/v'+c.version+'/'+name;
      var a=c.assets.filter(function(x){return x.name===name&&x.browser_download_url===url})[0];
      if(!a)throw Error('APK не найден');
      if(cb)cb('Скачивание Yo-ho '+c.version+'…');
      location.href=url;
    }).catch(function(){
      if(cb)cb('Загрузка из резервного источника…');
      location.href=fallback;
    });
  }
  return{current:current,download:download};
})();
