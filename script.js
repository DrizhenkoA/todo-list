(function(){
  var KEY='todo-items-v1', TKEY='todo-theme';
  var tasks=[], filter='all', editingId=null;

  function load(){
    try{var raw=localStorage.getItem(KEY);if(raw){var a=JSON.parse(raw);if(Array.isArray(a))tasks=a;}}catch(e){}
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks));}catch(e){}}

  var list=document.getElementById('list'),
      input=document.getElementById('input'),
      count=document.getElementById('count'),
      clearBtn=document.getElementById('clear');

  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}

  function render(){
    var shown=tasks.filter(function(t){return filter==='all'||(filter==='done'?t.done:!t.done);});
    list.innerHTML='';
    if(!shown.length){
      var li=document.createElement('li');li.className='empty';li.style.display='block';
      li.textContent=tasks.length?'В этом разделе задач нет.':'Задач пока нет. Добавьте первую выше.';
      list.appendChild(li);
    }
    shown.forEach(function(t){
      var li=document.createElement('li');if(t.done)li.className='done';

      var cb=document.createElement('input');cb.type='checkbox';cb.className='check';cb.checked=t.done;
      cb.setAttribute('aria-label','Выполнено');
      cb.onchange=function(){t.done=cb.checked;save();render();};
      li.appendChild(cb);

      if(editingId===t.id){
        var ed=document.createElement('input');ed.type='text';ed.className='edit';ed.value=t.text;ed.maxLength=200;
        ed.setAttribute('aria-label','Редактировать задачу');
        var finish=function(ok){
          if(editingId!==t.id)return;
          var v=ed.value.trim();
          if(ok&&v)t.text=v;
          editingId=null;save();render();
        };
        ed.onkeydown=function(e){if(e.key==='Enter')finish(true);else if(e.key==='Escape')finish(false);};
        ed.onblur=function(){finish(true);};
        li.appendChild(ed);
        list.appendChild(li);
        setTimeout(function(){ed.focus();ed.select();},0);
        return;
      }

      var sp=document.createElement('span');sp.className='txt';sp.textContent=t.text;
      sp.ondblclick=function(){editingId=t.id;render();};
      li.appendChild(sp);

      var eb=document.createElement('button');eb.className='act';eb.type='button';eb.textContent='✎';
      eb.title='Редактировать';eb.setAttribute('aria-label','Редактировать');
      eb.onclick=function(){editingId=t.id;render();};
      li.appendChild(eb);

      var db=document.createElement('button');db.className='act del';db.type='button';db.textContent='✕';
      db.title='Удалить';db.setAttribute('aria-label','Удалить');
      db.onclick=function(){tasks=tasks.filter(function(x){return x.id!==t.id;});save();render();};
      li.appendChild(db);

      list.appendChild(li);
    });

    var left=tasks.filter(function(t){return !t.done;}).length;
    var hasDone=tasks.length-left>0;
    count.textContent=tasks.length?('Осталось: '+left+' из '+tasks.length):'';
    clearBtn.hidden=!hasDone;
  }

  document.getElementById('form').onsubmit=function(e){
    e.preventDefault();
    var v=input.value.trim();if(!v)return;
    tasks.unshift({id:uid(),text:v,done:false});
    input.value='';save();render();input.focus();
  };

  Array.prototype.forEach.call(document.querySelectorAll('.chip'),function(b){
    b.onclick=function(){
      filter=b.getAttribute('data-f');
      Array.prototype.forEach.call(document.querySelectorAll('.chip'),function(c){
        c.setAttribute('aria-pressed',c===b?'true':'false');
      });
      render();
    };
  });

  clearBtn.onclick=function(){tasks=tasks.filter(function(t){return !t.done;});save();render();};

  // Тема
  var root=document.documentElement;
  try{var th=localStorage.getItem(TKEY);if(th)root.setAttribute('data-theme',th);}catch(e){}
  document.getElementById('theme').onclick=function(){
    var dark=root.getAttribute('data-theme')==='dark'||
      (!root.getAttribute('data-theme')&&window.matchMedia('(prefers-color-scheme: dark)').matches);
    var next=dark?'light':'dark';
    root.setAttribute('data-theme',next);
    try{localStorage.setItem(TKEY,next);}catch(e){}
  };

  try{
    var d=new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
    document.getElementById('date').textContent=d.charAt(0).toUpperCase()+d.slice(1);
  }catch(e){}

  load();render();
})();
