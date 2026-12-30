const $ = s => document.querySelector(s);
const ICONOS={"sol": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2\"/>", "corazon": "<path d=\"M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z\"/>", "casa": "<path d=\"m3 11 9-7 9 7M5 10v10h14V10\"/>", "nota": "<path d=\"M6 3h9l4 4v14H6zM9 12h7M9 16h5\"/>", "lupa": "<circle cx=\"11\" cy=\"11\" r=\"6\"/><path d=\"m16 16 5 5\"/>", "mas": "<path d=\"M12 5v14M5 12h14\"/>", "menos": "<path d=\"M5 12h14\"/>", "campana": "<path d=\"M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4\"/>", "tema": "<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4v16M12 8l6 0M12 12h8M12 16h6\"/>", "persona": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-5 15-5 16 0\"/>", "mic": "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/>", "enviar": "<path d=\"M4 12h15M13 6l6 6-6 6\"/>", "check": "<path d=\"m5 12 5 5 9-10\"/>", "lapiz": "<path d=\"m4 20 1-4L16 5l3 3L8 19z\"/>", "izq": "<path d=\"m15 5-7 7 7 7\"/>", "der": "<path d=\"m9 5 7 7-7 7\"/>", "girar": "<path d=\"M20 12a8 8 0 1 1-3-6M18 2v5h-5\"/>", "bajar": "<path d=\"M12 4v11M7 11l5 5 5-5M5 20h14\"/>", "estrella": "<path d=\"m12 3 3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z\"/>", "flor": "<path d=\"M12 9a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm0 12a3 3 0 1 1 0-6 3 3 0 0 1 0 6ZM6 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm12 0a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>", "pin": "<path d=\"M9 3h6l-1 7 4 4H6l4-4zM12 14v7\"/>"};
const ic = n => `<svg class="i" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fec = s => new Date(s + 'T12:00');
const mas = (s, n) => { const d = fec(s); d.setDate(d.getDate()+n); return iso(d); };
const HOY = () => iso(new Date());
const nom = (s, o) => fec(s).toLocaleDateString('es', o);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);

const base = {cfg:{user:'',claro:false,cur:'S/'},events:[],tasks:[],habits:[],mood:{},sleep:{},journal:{},fitness:[],groceries:[],meals:{},money:[],goals:[],notes:[],boards:[{id:'b1',name:'Mi tablero',items:[]}]};
let S = structuredClone(base);
try { S = {...S, ...JSON.parse(localStorage.getItem('praxia') || '{}')}; } catch(e) {}
const guardar = () => { try { localStorage.setItem('praxia', JSON.stringify(S)); } catch(e) { toast('No se pudo guardar en este navegador'); } };

const SECCIONES = {
  dia:['Día','sol',{hoy:'Hoy',tareas:'Tareas',calendario:'Calendario',trabajo:'Trabajo',timer:'Temporizador'}],
  salud:['Salud','corazon',{habit:'Hábitos',care:'Autocuidado',supp:'Suplementos',fitness:'Ejercicio',sueno:'Sueño',diario:'Diario',avance:'Progreso'}],
  hogar:['Hogar y dinero','casa',{compras:'Compras y comidas',dinero:'Dinero',metas:'Metas'}],
  notas:['Notas','nota',{cuaderno:'Cuaderno',tablero:'Tablero de visión',ayuda:'Asistente'}]
};
let rango='semana', sec='dia', sub='hoy', dia=HOY(), modo='semana', mes=HOY().slice(0,7), nota=null, tab=S.boards[0].id, pieza=null;

/* ---------- utilidades de interfaz ---------- */
function toast(t){ const e=$('#toast'); e.textContent=t; e.classList.add('ver'); clearTimeout(toast.t); toast.t=setTimeout(()=>e.classList.remove('ver'),2500); }
function modal(titulo, campos, ok, borrar){
  const m=$('#modal');
  m.innerHTML=`<form method="dialog"><h2>${titulo}</h2>${campos.map(([k,l,t='text',v='',op])=>`<label>${l}${op
    ?`<select name="${k}">${op.map(([a,b])=>`<option value="${a}" ${a==v?'selected':''}>${esc(b)}</option>`).join('')}</select>`
    :`<input name="${k}" type="${t}" value="${esc(v)}" ${t==='number'?'step="0.01" min="0"':''} ${k==='title'?'required':''}>`}</label>`).join('')}
    <div class="fila" style="margin-top:16px"><button class="pri" value="ok">Guardar</button><button value="no" formnovalidate>Cerrar</button>${borrar?'<button value="del" formnovalidate>Eliminar</button>':''}</div></form>`;
  m.returnValue='';
  m.onclose=()=>{
    if(m.returnValue==='ok') ok(Object.fromEntries(new FormData(m.querySelector('form'))));
    else if(m.returnValue==='del') borrar();
    else return;
    guardar(); pintar();
  };
  m.showModal();
}
const quitar = (col,id) => S[col] = S[col].filter(x=>x.id!==id);
function editar(col, id, titulo, campos, extra={}){
  const o=S[col].find(x=>x.id===id);
  modal(titulo, campos.map(([k,l,t,v,op])=>[k,l,t,o?o[k]:v,op]),
    d=>{ if('amount' in d) d.amount=+d.amount; if('target' in d){d.target=+d.target; d.saved=+d.saved;} if('goal' in d) d.goal=Math.max(1,Math.round(+d.goal||1)); if('min' in d) d.min=+d.min;
      o?Object.assign(o,d):S[col].push({id:uid(),...extra,...d}); },
    o&&(()=>quitar(col,id)));
}
const COLORES=[['#3b62a8','Azul'],['#2f7470','Verde azulado'],['#6a55a0','Violeta'],['#9a4f62','Frambuesa'],['#56657f','Pizarra']];
const FORM = {
  events:id=>editar('events',id,'Evento',[['title','Título'],['date','Fecha','date',dia],['start','Inicio','time','09:00'],['end','Fin','time','10:00'],['repeat','Repetir','',"no",[['no','No'],['daily','Cada día'],['weekly','Cada semana']]],['color','Color','',COLORES[0][0],COLORES]]),
  tasks:id=>editar('tasks',id,'Tarea',[['title','Título'],['date','Fecha','date',dia],['time','Hora (opcional)','time'],['area','Área','',sub==='trabajo'?'trabajo':'personal',[['personal','Personal'],['trabajo','Trabajo']]]],{done:false}),
  habits:(id,kind)=>editar('habits',id,'Hábito',[['title','Nombre'],['moment','Momento','','manana',[['manana','Mañana'],['dia','Todo el día'],['noche','Noche']]],['goal','Veces al día','number',1]],{kind:kind||(['care','supp'].includes(sub)?sub:'habit'),log:{}}),
  fitness:id=>editar('fitness',id,'Ejercicio',[['title','Actividad'],['date','Fecha','date',dia],['min','Minutos','number',30]]),
  money:(id,type)=>editar('money',id,'Movimiento',[['title','Concepto'],['type','Tipo','',type||'gasto',[['gasto','Gasto'],['cuenta','Cuenta por pagar'],['ingreso','Ingreso']]],['amount','Monto','number'],['date','Fecha','date',HOY()],['who','Persona','text',S.cfg.user||'Yo']],{paid:false}),
  goals:id=>editar('goals',id,'Meta',[['title','Meta'],['target','Objetivo','number',100],['saved','Avance','number',0]])
};

/* ---------- consultas ---------- */
const ocurre=(e,f)=>e.date===f||(f>e.date&&(e.repeat==='daily'||(e.repeat==='weekly'&&fec(e.date).getDay()===fec(f).getDay())));
const evs=f=>S.events.filter(e=>ocurre(e,f)).sort((a,b)=>a.start.localeCompare(b.start));
const suma=a=>a.reduce((t,x)=>t+x.amount,0);
const din=n=>`${esc(S.cfg.cur)} ${n.toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

/* ---------- piezas ---------- */
const vacio=t=>`<p class="vacio">${t}</p>`;
const card=(t,cuerpo,btn='')=>`<section class="card"><div class="top"><h3>${t}</h3><div class="fila">${btn}</div></div>${cuerpo}</section>`;
const NOMBRES={mover:d=>d<0?'Anterior':'Siguiente',edit:()=>'Editar',girar:()=>'Girar',escala:d=>d>1?'Agrandar':'Achicar',sticker:d=>'Sticker '+d,new:()=>'Añadir',mov:()=>'Añadir',nuevoTab:()=>'Nuevo tablero',tarea:()=>'Marcar tarea',habito:()=>'Marcar hábito',compra:()=>'Marcar producto',pagar:()=>'Marcar pagada'};
const btn=(a,t,d='',c='')=>`<button type="button" class="${c}" data-a="${a}" data-d="${d}"${NOMBRES[a]&&!t.replace(/<svg.*?<\/svg>/g,'').trim()?` aria-label="${NOMBRES[a](d)}"`:''}>${t}</button>`;
const fila=(o,col,hecho,info,accion)=>`<div class="item ${hecho?'hecho':''}">${accion?btn(accion,hecho?ic('check'):'',o.id,'check'):''}<div><b>${esc(o.title)}</b><small>${info}</small></div>${btn('edit',ic('lapiz'),col+':'+o.id,'mini')}</div>`;
const tareas=(l,msg='Sin tareas')=>l.map(t=>fila(t,'tasks',t.done,`${nom(t.date,{day:'numeric',month:'short'})} ${esc(t.time)} · ${t.area}`,'tarea')).join('')||vacio(msg);
const eventos=f=>evs(f).map(e=>fila(e,'events',false,`${e.start} – ${e.end}`)).join('')||vacio('Sin eventos');
const tira=()=>{ const ini=mas(dia,-((fec(dia).getDay()+6)%7));
  return `<div class="semana">${[...Array(7)].map((_,i)=>{const f=mas(ini,i);return btn('dia',`${nom(f,{weekday:'short'})}<br><b>${fec(f).getDate()}</b>`,f,f===dia?'sel':'')}).join('')}</div>`; };

const cinta=f=>{const min=h=>+h.slice(0,2)*60+ +h.slice(3),n=new Date(),pc=m=>m/14.4;
  return `<section class="cinta"><div class="top"><h2>${nom(f,{weekday:'long',day:'numeric',month:'long'})}</h2>${btn('new',ic('mas')+'Evento','events','pri')}</div><div class="pista">${evs(f).map(e=>`<button data-a="edit" data-d="events:${e.id}" style="left:${pc(min(e.start))}%;width:${Math.max(3,pc(min(e.end)-min(e.start)))}%;background:${e.color}" title="${esc(e.title)} ${e.start}">${esc(e.title)}</button>`).join('')}${f===HOY()?`<span class="ahora" style="left:${pc(n.getHours()*60+n.getMinutes())}%"></span>`:''}</div><div class="marcas">${[0,6,12,18,24].map(h=>`<span>${h}:00</span>`).join('')}</div></section>`;};
/* ---------- vistas ---------- */
const V = {
  hoy:()=>cinta(dia)+`<div class="grid">${card('Eventos',eventos(dia))}
    ${card('Tareas del día',tareas(S.tasks.filter(t=>t.date===dia)),btn('new',ic('mas'),'tasks'))}
    ${card('Pendientes atrasados',tareas(S.tasks.filter(t=>!t.done&&t.date<dia),'Vas al día'))}</div>`,
  tareas:()=>`<div class="grid">${card('Pendientes',tareas(S.tasks.filter(t=>!t.done).sort((a,b)=>a.date.localeCompare(b.date))),btn('new',ic('mas')+'Tarea','tasks','pri'))}${card('Completadas',tareas(S.tasks.filter(t=>t.done),'Aún ninguna'))}</div>`,
  trabajo:()=>`<div class="grid">${card('Trabajo pendiente',tareas(S.tasks.filter(t=>t.area==='trabajo'&&!t.done)),btn('new',ic('mas')+'Tarea','tasks','pri'))}${card('Terminado',tareas(S.tasks.filter(t=>t.area==='trabajo'&&t.done),'Aún nada'))}</div>`,
  calendario(){
    let cuerpo, titulo=nom(dia,{day:'numeric',month:'long',year:'numeric'});
    if(modo==='mes'){
      const ini=mes+'-01', desde=mas(ini,-((fec(ini).getDay()+6)%7));
      titulo=nom(ini,{month:'long',year:'numeric'});
      cuerpo=`<div class="mes">${['lun','mar','mié','jue','vie','sáb','dom'].map(x=>`<small>${x}</small>`).join('')}${[...Array(42)].map((_,i)=>{const f=mas(desde,i);
        return `<div data-a="dia" data-d="${f}" class="${f===dia?'sel':''}" style="opacity:${f.startsWith(mes)?1:.4}">${fec(f).getDate()}${evs(f).slice(0,3).map(e=>`<span class="ev" style="background:${e.color}">${esc(e.title)}</span>`).join('')}</div>`}).join('')}</div>`;
    } else {
      const ini=modo==='dia'?dia:mas(dia,-((fec(dia).getDay()+6)%7)), dias=[...Array(modo==='dia'?1:7)].map((_,i)=>mas(ini,i));
      const min=h=>{const [a,b]=h.split(':');return +a*60+ +b};
      const cols=`grid-template-columns:44px repeat(${dias.length},1fr);${dias.length===1?'min-width:0':''}`;
      cuerpo=`<div class="scroll"><div class="horas" style="${cols}"><span></span>${dias.map(f=>btn('dia',`${nom(f,{weekday:'short'})} ${fec(f).getDate()}`,f,f===dia?'on':'')).join('')}
      <div>${[...Array(24)].map((_,h)=>`<div class="hr">${h}:00</div>`).join('')}</div>${dias.map(f=>`<div class="col">${evs(f).map(e=>{const a=min(e.start),dur=Math.max(30,min(e.end)-a);
        return `<span class="ev" data-a="edit" data-d="events:${e.id}" style="background:${e.color};top:${a*.6}px;height:${dur*.6}px">${esc(e.title)} · ${e.start}</span>`}).join('')}</div>`).join('')}</div></div>`;
    }
    return card(titulo,cuerpo,btn('mover',ic('izq'),'-1')+btn('mover',ic('der'),'1')+btn('ahora','Hoy')+['dia','semana','mes'].map(m=>btn('modo',{dia:'Día',semana:'Semana',mes:'Mes'}[m],m,m===modo?'on':'')).join('')+btn('new',ic('mas')+'Evento','events','pri'))
      +card('Seleccionado: '+nom(dia,{day:'numeric',month:'long'}),eventos(dia)+tareas(S.tasks.filter(t=>t.date===dia)));
  },
  timer:()=>`<section class="card"><div class="reloj" id="reloj">${tiempo()}</div><div class="fila" style="justify-content:center">${[5,15,25,50].map(m=>btn('min',m+' min',m)).join('')}${btn('min','Otro…','0')}</div><div class="fila" style="justify-content:center;margin-top:12px">${btn('play',T.fin?'Pausar':'Iniciar','','pri')}${btn('reset','Reiniciar')}${btn('sonido',ruido?'Apagar sonido':'Sonido de lluvia','',ruido?'on':'')}</div></section>`,
  habit:()=>habitos('habit'), care:()=>habitos('care'), supp:()=>habitos('supp'),
  fitness(){ const sem=S.fitness.filter(x=>x.date>mas(dia,-7)&&x.date<=dia);
    return `<section class="card">${tira()}</section><div class="grid">${card('Últimos 7 días',`<div class="big">${sem.reduce((t,x)=>t+x.min,0)} min</div><small>${sem.length} sesiones</small>`)}
    ${card('Registro',[...S.fitness].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>fila(x,'fitness',false,`${x.min} min · ${x.date}`)).join('')||vacio('Registra tu primer entrenamiento'),btn('new',ic('mas')+'Ejercicio','fitness','pri'))}</div>`; },
  sueno(){ const x=S.sleep[dia]||{}, ult=[...Array(7)].map((_,i)=>mas(dia,i-6)), con=ult.filter(f=>horasSueno(S.sleep[f]));
    const prom=con.length?con.reduce((t,f)=>t+horasSueno(S.sleep[f]),0)/con.length:0;
    return `<section class="card">${tira()}</section><div class="grid">${card('Registro de la noche',`<label>Me acosté<input type="time" data-sueno="a" value="${esc(x.a)}"></label><label>Me desperté<input type="time" data-sueno="d" value="${esc(x.d)}"></label><div class="big">${horasSueno(x).toFixed(1)} h</div>`)}
    ${card('Últimos 7 días',ult.map(f=>`<small>${nom(f,{weekday:'short',day:'numeric'})}: ${horasSueno(S.sleep[f]).toFixed(1)} h</small><div class="barra"><i style="width:${Math.min(100,horasSueno(S.sleep[f])/10*100)}%"></i></div>`).join('')+`<b>Promedio: ${prom.toFixed(1)} h</b>`)}</div>`; },
  diario(){ const ant=Object.keys(S.journal).filter(f=>S.journal[f].trim()).sort().reverse();
    return `<section class="card">${tira()}</section><div class="grid">${card(nom(dia,{day:'numeric',month:'long'}),`<textarea data-diario aria-label="Entrada del diario" placeholder="¿Cómo te fue hoy?">${esc(S.journal[dia])}</textarea>`)}
    ${card('Entradas anteriores',ant.map(f=>`<div class="item">${btn('dia',nom(f,{day:'numeric',month:'short',year:'numeric'}),f,f===dia?'on':'')}<div><small>${esc(S.journal[f].slice(0,60))}</small></div></div>`).join('')||vacio('Todavía no has escrito'))}</div>`; },
  avance(){ const d=fec(dia), ini=rango==='semana'?mas(dia,-((d.getDay()+6)%7)):rango==='mes'?dia.slice(0,7)+'-01':dia.slice(0,4)+'-01-01';
    const total=rango==='semana'?7:rango==='mes'?new Date(d.getFullYear(),d.getMonth()+1,0).getDate():Math.round((fec(dia.slice(0,4)+'-12-31')-fec(ini))/864e5)+1;
    const dias=[...Array(total)].map((_,i)=>mas(ini,i)), pas=dias.filter(f=>f<=HOY());
    const filas=S.habits.map(h=>{const n=pas.filter(f=>hecho(h,f)).length, p=pas.length?Math.round(n/pas.length*100):0;
      return `<div class="item"><div><b>${esc(h.title)}</b><small>${n} de ${pas.length} días (${p}%) · racha actual: ${racha(h)}</small><div class="mapa">${dias.map(f=>`<i class="${hecho(h,f)?'si':''}" title="${f}"></i>`).join('')}</div></div></div>`}).join('');
    return card('Progreso de hábitos',filas||vacio('Crea un hábito para ver tu progreso'),['semana','mes','año'].map(r=>btn('rango',r[0].toUpperCase()+r.slice(1),r,r===rango?'on':'')).join('')+btn('mover',ic('izq'),'-1')+btn('mover',ic('der'),'1')); },
  compras(){ const m=S.meals[dia]||{};
    return `<section class="card">${tira()}</section><div class="grid">${card('Lista de compras',`<form data-f="compra" class="fila"><input name="t" placeholder="Producto y Enter" required></form>${S.groceries.map(g=>fila(g,'groceries',g.done,'','compra')).join('')}`,btn('limpiar','Quitar comprados'))}
    ${card('Comidas del día',[['d','Desayuno'],['a','Almuerzo'],['c','Cena']].map(([k,l])=>`<label>${l}<input data-meal="${k}" value="${esc(m[k])}" placeholder="¿Qué vas a comer?"></label>`).join(''))}</div>`; },
  dinero(){
    const l=S.money.filter(x=>x.date.startsWith(mes)), por=t=>l.filter(x=>x.type===t).sort((a,b)=>b.date.localeCompare(a.date));
    const ing=suma(por('ingreso')), gas=suma(por('gasto'))+suma(por('cuenta').filter(x=>x.paid)), falta=suma(por('cuenta').filter(x=>!x.paid)), queda=ing-gas-falta;
    const lista=t=>por(t).map(x=>fila(x,'money',t==='cuenta'&&x.paid,`${din(x.amount)} · ${x.date} · ${esc(x.who)}`,t==='cuenta'?'pagar':'')).join('')||vacio('Sin movimientos');
    const personas=[...new Set(l.map(x=>x.who))].map(p=>`<div class="item"><div><b>${esc(p)}</b><small>Ingresos ${din(suma(por('ingreso').filter(x=>x.who===p)))} · Gastos ${din(suma(por('gasto').filter(x=>x.who===p)))}</small></div></div>`).join('');
    return card(nom(mes+'-01',{month:'long',year:'numeric'}),`<small>Disponible</small><div class="big">${din(queda)}</div><div class="barra"><i style="width:${ing?Math.min(100,(gas+falta)/ing*100):0}%"></i></div><small>Gastado ${din(gas)} · Por pagar ${din(falta)} · Ingresos ${din(ing)}</small>${personas}`,btn('mover',ic('izq'),'-1')+btn('mover',ic('der'),'1')+btn('new',ic('mas')+'Gasto','money','pri'))
      +`<div class="grid">${card('Gastos',lista('gasto'),btn('mov',ic('mas'),'gasto'))}${card('Cuentas',lista('cuenta'),btn('mov',ic('mas'),'cuenta'))}${card('Ingresos',lista('ingreso'),btn('mov',ic('mas'),'ingreso'))}</div>`; },
  metas:()=>card('Mis metas',S.goals.map(g=>{const p=g.target?Math.min(100,g.saved/g.target*100):0;return fila(g,'goals',p>=100,`${g.saved} de ${g.target} (${p.toFixed(0)}%)`)+`<div class="barra"><i style="width:${p}%"></i></div>`}).join('')||vacio('Define una meta'),btn('new',ic('mas')+'Meta','goals','pri')),
  cuaderno(){ const n=S.notes.find(x=>x.id===nota);
    return `<div class="grid">${card('Notas',S.notes.map(x=>`<div class="item">${btn('abrir',esc(x.title||'Sin título'),x.id,x.id===nota?'on':'')}</div>`).join('')||vacio('Sin notas'),btn('nota',ic('mas')+'Nota','','pri'))}
    ${n?card('Editar',`<input data-nota="title" value="${esc(n.title)}" placeholder="Título"><br><br><textarea data-nota="body" placeholder="Escribe aquí…">${esc(n.body)}</textarea>`,btn('borrarNota','Eliminar',n.id)):card('Editor',vacio('Elige o crea una nota'))}</div>`; },
  tablero(){ const b=S.boards.find(x=>x.id===tab)||S.boards[0]; tab=b.id;
    return card('Tableros',`<div class="fila">${S.boards.map(x=>btn('tab',esc(x.name),x.id,x.id===tab?'on':'')).join('')}${btn('nuevoTab',ic('mas'))}</div>`)
    +card(esc(b.name),`<div class="tablero" id="tablero">${b.items.map(p=>`<div class="pieza ${p.type} ${p.id===pieza?'sel':''}" data-p="${p.id}" style="left:${p.x}px;top:${p.y}px;transform:rotate(${p.rot}deg) scale(${p.s});${p.type==='foto'?'width:190px':'max-width:220px'}">${p.type==='foto'?`<img src="${p.src}" alt="">`:p.type==='sticker'&&ICONOS[p.text]?ic(p.text):esc(p.text)}</div>`).join('')}</div>`,
    btn('foto','Foto')+btn('pz','Texto','texto')+btn('pz','Nota','nota')+['corazon','flor','estrella','pin'].map(s=>btn('sticker',ic(s),s)).join('')+btn('girar',ic('girar'))+btn('escala',ic('mas'),'1.15')+btn('escala',ic('menos'),'0.87')+btn('quitarPz','Quitar')+btn('bajar',ic('bajar')+'Descargar','','pri')); },
  ayuda:()=>card('Qué puedes decirle al asistente',['gasté 12 en café','ingreso 1500 sueldo','pagar 80 luz el viernes','reunión con el equipo mañana a las 3pm','tarea terminar informe el lunes','comprar leche','hábito leer','nota idea para el proyecto'].map(x=>`<div class="item">${btn('probar',x,x)}</div>`).join('')+'<p><small>Entiende estas frases mediante reglas simples; no es una IA.</small></p>')
};
const hecho=(h,f)=>(h.log[f]||0)>=h.goal;
function racha(h){ let f=hecho(h,HOY())?HOY():mas(HOY(),-1), n=0; while(hecho(h,f)){n++;f=mas(f,-1);} return n; }
const horasSueno=x=>{ if(!x?.a||!x?.d)return 0; const m=t=>+t.slice(0,2)*60+ +t.slice(3); return ((m(x.d)-m(x.a)+1440)%1440)/60; };
function habitos(kind){
  const l=S.habits.filter(h=>h.kind===kind), ok=(h,f)=>(h.log[f]||0)>=h.goal, m=S.mood[dia]||{};
  const col=([k,t])=>card(t,l.filter(h=>h.moment===k).map(h=>fila(h,'habits',ok(h,dia),`${h.log[dia]||0} de ${h.goal}${racha(h)?` · racha de ${racha(h)} ${racha(h)===1?'día':'días'}`:''}${h.goal>1?' · '+btn('menos','−',h.id)+btn('mas','+',h.id):''}`,'habito')).join('')||vacio('Vacío'));
  const animo=(k,t)=>`<p><small>${t}</small></p><div class="fila">${['Mal','Bajo','Normal','Bien','Genial'].map(v=>btn('animo',v,k+':'+v,m[k]===v?'on':'')).join('')}</div>`;
  return card(`${nom(dia,{weekday:'long',day:'numeric',month:'long'})} · ${l.filter(h=>ok(h,dia)).length} de ${l.length}`,tira(),btn('new',ic('mas')+'Añadir','habits','pri'))
    +`<div class="grid">${[['manana','Mañana'],['dia','Todo el día'],['noche','Noche']].map(col).join('')}</div>`+(kind==='habit'?card('Cómo me siento',animo('m','Ánimo')+animo('e','Energía')):'');
}

/* ---------- temporizador ---------- */
let T={total:1500,resta:1500,fin:0};
const tiempo=()=>`${String(Math.floor(T.resta/60)).padStart(2,'0')}:${String(T.resta%60).padStart(2,'0')}`;
setInterval(()=>{ if(!T.fin)return; T.resta=Math.max(0,Math.round((T.fin-Date.now())/1000)); if($('#reloj'))$('#reloj').textContent=tiempo(); if(!T.resta){T.fin=0; toast('Tiempo cumplido'); if(sub==='timer')pintar();} },500);

let ruido=null;
function sonido(){ if(ruido){ruido.close();ruido=null;return;}
  const C=window.AudioContext||window.webkitAudioContext; if(!C)return toast('Tu navegador no permite el sonido');
  ruido=new C(); const b=ruido.createBuffer(1,ruido.sampleRate*4,ruido.sampleRate), x=b.getChannelData(0); let u=0;
  for(let i=0;i<x.length;i++){u=(u+.04*(Math.random()*2-1))/1.04;x[i]=u*2.5+(Math.random()*2-1)*.04;}
  const s=ruido.createBufferSource(), g=ruido.createGain(); s.buffer=b; s.loop=true; g.gain.value=.25; s.connect(g).connect(ruido.destination); s.start(); }

/* ---------- asistente ---------- */
function orden(texto){
  let t=texto.trim(); if(!t)return;
  let f=HOY(), hora='';
  const dias=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  t=t.replace(/(^|\s)pasado mañana(?=\s|$)/i,()=>{f=mas(HOY(),2);return ''})
     .replace(/(^|\s)(hoy|mañana)(?=\s|$)/i,(_,a,d)=>{f=mas(HOY(),d.toLowerCase()==='hoy'?0:1);return ''})
     .replace(new RegExp(`(^|\\s)(el )?(${dias.join('|')})(?=\\s|$)`,'i'),(_,a,b,d)=>{f=mas(HOY(),(dias.indexOf(d.toLowerCase())-new Date().getDay()+7)%7||7);return ''})
     .replace(/(?:a las? )?\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|a las? (\d{1,2})(?::(\d{2}))?|\b(\d{1,2}):(\d{2})\b/i,(_,h,m,ap,h2,m2,h3,m3)=>{let H=+(h||h2||h3);if(ap){H%=12;if(ap.toLowerCase()==='pm')H+=12}if(H<24)hora=String(H).padStart(2,'0')+':'+(m||m2||m3||'00');return ''})
     .replace(/\s+/g,' ').trim();
  const limpio=r=>t.replace(r,'').trim()||texto;
  const monto=+((t.match(/\d+(?:[.,]\d+)?/)||['0'])[0].replace(',','.'));
  const dinero=(type,r)=>{S.money.push({id:uid(),type,amount:monto,title:limpio(r).replace(/(S\/\s*)?\d+(?:[.,]\d+)?( soles)?/i,'').replace(/^\s*(en|de|por)\s+/i,'').trim()||type,date:f,who:S.cfg.user||'Yo',paid:false});return type};
  let que;
  if(/^(gast[eé]|gasto)(\s|$)/i.test(t)&&monto) que=dinero('gasto',/^\S+\s*/);
  else if(/^(ingreso|cobr[eé])(\s|$)/i.test(t)&&monto) que=dinero('ingreso',/^\S+\s*/);
  else if(/^(pagar|cuenta)\b/i.test(t)&&monto) que=dinero('cuenta',/^\S+\s*/);
  else if(/^comprar\b/i.test(t)){S.groceries.push({id:uid(),title:limpio(/^comprar/i),done:false});que='compra';}
  else if(/^h[aá]bito\b/i.test(t)){S.habits.push({id:uid(),title:limpio(/^\S+/),kind:'habit',moment:'dia',goal:1,log:{}});que='hábito';}
  else if(/^nota\b/i.test(t)){const x=limpio(/^nota/i);S.notes.unshift({id:uid(),title:x.slice(0,40),body:x});que='nota';}
  else if(/^(evento|reuni[oó]n|cita|clase)(\s|$)/i.test(t)){const h=hora||'09:00';S.events.push({id:uid(),title:limpio(/^evento/i),date:f,start:h,end:String(Math.min(23,+h.slice(0,2)+1)).padStart(2,'0')+h.slice(2),repeat:'no',color:COLORES[1][0]});que='evento';}
  else {S.tasks.push({id:uid(),title:limpio(/^tarea/i),date:f,time:hora,done:false,area:'personal'});que='tarea';}
  guardar(); pintar(); toast(`Añadido: ${que} (${nom(f,{day:'numeric',month:'short'})})`);
}

/* ---------- acciones ---------- */
const board=()=>S.boards.find(x=>x.id===tab);
const nuevaPieza=o=>{const p={id:uid(),x:30+Math.random()*120,y:30+Math.random()*200,rot:Math.round(Math.random()*8-4),s:1,...o};board().items.push(p);pieza=p.id;};
const A={
  sec:d=>{sec=d;sub=Object.keys(SECCIONES[d][2])[0];}, sub:d=>sub=d,
  dia:d=>{dia=d;mes=d.slice(0,7);}, modo:d=>modo=d, ahora:()=>{dia=HOY();mes=dia.slice(0,7);},
  rango:d=>rango=d, sonido:()=>sonido(),
  mover:d=>{ if(sub==='avance'){const x=fec(dia);if(rango==='semana')x.setDate(x.getDate()+7*d);else if(rango==='mes'){x.setDate(1);x.setMonth(x.getMonth()+ +d);}else x.setFullYear(x.getFullYear()+ +d);dia=iso(x);mes=dia.slice(0,7);} else if(sub==='dinero'||modo==='mes'){const x=fec(mes+'-01');x.setMonth(x.getMonth()+ +d);mes=iso(x).slice(0,7);dia=mes+'-01';} else {dia=mas(dia,+d*(modo==='semana'?7:1));mes=dia.slice(0,7);} },
  new:d=>FORM[d](), mov:d=>FORM.money(null,d),
  edit:d=>{const [c,id]=d.split(':'); c==='groceries'?editar(c,id,'Producto',[['title','Nombre']]):FORM[c](id);},
  tarea:d=>{const t=S.tasks.find(x=>x.id===d);t.done=!t.done;},
  compra:d=>{const t=S.groceries.find(x=>x.id===d);t.done=!t.done;}, limpiar:()=>S.groceries=S.groceries.filter(x=>!x.done),
  pagar:d=>{const t=S.money.find(x=>x.id===d);t.paid=!t.paid;},
  habito:d=>{const h=S.habits.find(x=>x.id===d);h.log[dia]=(h.log[dia]||0)>=h.goal?0:h.goal;},
  mas:d=>{const h=S.habits.find(x=>x.id===d);h.log[dia]=Math.min(h.goal,(h.log[dia]||0)+1);},
  menos:d=>{const h=S.habits.find(x=>x.id===d);h.log[dia]=Math.max(0,(h.log[dia]||0)-1);},
  animo:d=>{const [k,v]=d.split(':');(S.mood[dia]??={})[k]=v;},
  nota:()=>{nota=uid();S.notes.unshift({id:nota,title:'',body:''});}, abrir:d=>nota=d, borrarNota:d=>{quitar('notes',d);nota=null;},
  min:d=>{ if(d==='0') return modal('Temporizador',[['min','Minutos','number',10]],x=>{const s=Math.max(1,Math.round(x.min*60));T={total:s,resta:s,fin:0};}); T={total:d*60,resta:d*60,fin:0}; },
  play:()=>{ if(T.fin)T.fin=0; else {if(!T.resta)T.resta=T.total;T.fin=Date.now()+T.resta*1000;} },
  reset:()=>T={...T,resta:T.total,fin:0},
  tab:d=>{tab=d;pieza=null;}, nuevoTab:()=>modal('Nuevo tablero',[['title','Nombre']],x=>{tab=uid();S.boards.push({id:tab,name:x.title,items:[]});}),
  foto:()=>$('#foto').click(),
  pz:d=>modal(d==='nota'?'Nota':'Texto',[['title','Contenido']],x=>nuevaPieza({type:d,text:x.title})),
  sticker:d=>nuevaPieza({type:'sticker',text:d}),
  girar:()=>{const p=board().items.find(x=>x.id===pieza);p?p.rot+=8:toast('Toca una pieza primero');},
  escala:d=>{const p=board().items.find(x=>x.id===pieza);p?p.s=Math.min(3,Math.max(.4,p.s*d)):toast('Toca una pieza primero');},
  quitarPz:()=>{const b=board();b.items=b.items.filter(x=>x.id!==pieza);},
  bajar:()=>descargar(),
  probar:d=>{$('#orden').value=d;$('#orden').focus();},
  nuevo:()=>modal('Añadir',[['q','¿Qué quieres crear?','','tasks',[['tasks','Tarea'],['events','Evento'],['habits','Hábito'],['money','Movimiento'],['goals','Meta'],['fitness','Ejercicio']]]],x=>setTimeout(()=>FORM[x.q]())),
  buscar:()=>modal('Buscar',[['q','Texto a buscar']],x=>setTimeout(()=>{const q=x.q.toLowerCase();if(!q)return;
    const r=['tasks','events','habits','money','goals','notes','groceries','fitness'].flatMap(c=>S[c].filter(o=>((o.title||'')+(o.body||'')).toLowerCase().includes(q)).map(o=>`${o.title||'Nota'}${o.date?' · '+o.date:''}`));
    aviso('Resultados',r);})),
  avisos:()=>aviso('Pendientes',[...evs(HOY()).map(e=>`Evento ${e.start}: ${e.title}`),...S.tasks.filter(t=>!t.done&&t.date<=HOY()).map(t=>`Tarea: ${t.title}`),...S.money.filter(m=>m.type==='cuenta'&&!m.paid&&m.date<=mas(HOY(),3)).map(m=>`Cuenta: ${m.title}, vence ${m.date}`)]),
  tema:()=>S.cfg.claro=!S.cfg.claro,
  perfil:()=>modal('Perfil',[['user','Tu nombre','text',S.cfg.user],['cur','Moneda','text',S.cfg.cur],['x','Respaldo','','',[['','—'],['exp','Exportar datos'],['imp','Importar datos']]]],d=>{S.cfg.user=d.user;S.cfg.cur=d.cur||'S/';if(d.x==='exp')bajarArchivo(URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),'praxia.json');if(d.x==='imp')importar();}),
  voz:()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast('Tu navegador no permite dictado');const r=new R();r.lang='es-PE';r.onresult=e=>orden(e.results[0][0].transcript);r.onerror=()=>toast('No se pudo usar el micrófono');r.start();toast('Te escucho…');}
};
function aviso(titulo,lista){const m=$('#modal');m.onclose=null;m.innerHTML=`<form method="dialog"><h2>${titulo}</h2>${lista.map(x=>`<div class="item">${esc(x)}</div>`).join('')||vacio('Nada por aquí')}<br><button class="pri">Cerrar</button></form>`;m.showModal();}
function bajarArchivo(url,nombre){const a=document.createElement('a');a.href=url;a.download=nombre;a.click();}
function importar(){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const d=JSON.parse(await i.files[0].text());if(!Array.isArray(d.tasks))throw 0;S={...structuredClone(base),...d};tab=S.boards[0].id;guardar();pintar();toast('Datos importados');}catch(e){toast('Archivo no válido');}};i.click();}
async function descargar(){
  const el=$('#tablero'),c=document.createElement('canvas');c.width=el.clientWidth;c.height=el.clientHeight;
  const g=c.getContext('2d');g.fillStyle='#f1eae0';g.fillRect(0,0,c.width,c.height);
  for(const p of board().items){
    const d=el.querySelector(`[data-p="${p.id}"]`),w=d.offsetWidth,h=d.offsetHeight;
    g.save();g.translate(p.x+w/2,p.y+h/2);g.rotate(p.rot*Math.PI/180);g.scale(p.s,p.s);
    if(p.type==='foto'){g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);g.drawImage(d.querySelector('img'),-w/2+8,-h/2+8,w-16,h-16);}
    else if(p.type==='sticker'&&ICONOS[p.text]){g.fillStyle='#b4553d';g.translate(-26,-26);g.scale(52/24,52/24);for(const t of d.querySelectorAll('path,circle')){g.fill(new Path2D(t.tagName==='path'?t.getAttribute('d'):`M${+t.getAttribute('cx')-t.getAttribute('r')} ${t.getAttribute('cy')}a${t.getAttribute('r')} ${t.getAttribute('r')} 0 1 0 ${2*t.getAttribute('r')} 0a${t.getAttribute('r')} ${t.getAttribute('r')} 0 1 0 ${-2*t.getAttribute('r')} 0`));}}
    else{if(p.type!=='sticker'){g.fillStyle=p.type==='nota'?'#f7e38f':'#fffaf2';g.fillRect(-w/2,-h/2,w,h);}
      g.fillStyle='#3a2d22';g.textAlign='center';g.textBaseline='middle';g.font=p.type==='sticker'?'52px sans-serif':'600 22px Caveat, cursive';g.fillText(p.text,0,0,w-12);}
    g.restore();
  }
  bajarArchivo(c.toDataURL(),'tablero.png');
}

/* ---------- render y eventos ---------- */
function pintar(){
  document.documentElement.classList.toggle('claro',S.cfg.claro);
  $('#nav').innerHTML=Object.entries(SECCIONES).map(([k,v])=>btn('sec',ic(v[1])+v[0],k,k===sec?'on':'')).join('');
  $('#subnav').innerHTML=Object.entries(SECCIONES[sec][2]).map(([k,v])=>btn('sub',v,k,k===sub?'on':'')).join('');
  $('#fecha').textContent=(S.cfg.user?`Hola, ${S.cfg.user} · `:'')+nom(HOY(),{weekday:'short',day:'numeric',month:'short'});
  $('#vista').innerHTML=V[sub]();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]'); if(!b||b.closest('dialog'))return;
  A[b.dataset.a](b.dataset.d); guardar(); pintar();
});
document.addEventListener('submit',e=>{
  if(e.target.id==='asistente'){e.preventDefault();orden($('#orden').value);$('#orden').value='';}
  if(e.target.dataset.f==='compra'){e.preventDefault();const t=new FormData(e.target).get('t').trim();if(t){S.groceries.push({id:uid(),title:t,done:false});guardar();pintar();$('[data-f=compra] input').focus();}}
});
document.addEventListener('input',e=>{
  const d=e.target.dataset;
  if(d.meal){(S.meals[dia]??={})[d.meal]=e.target.value;guardar();}
  if(d.sueno){(S.sleep[dia]??={})[d.sueno]=e.target.value;guardar();}
  if('diario' in d){S.journal[dia]=e.target.value;guardar();}
  if(d.nota){S.notes.find(x=>x.id===nota)[d.nota]=e.target.value;guardar();}
});
document.addEventListener('change',e=>{
  if(e.target.dataset.sueno)return pintar();
  if(e.target.id!=='foto'||!e.target.files[0])return;
  const img=new Image(),url=URL.createObjectURL(e.target.files[0]);
  img.onload=()=>{const k=Math.min(1,500/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);nuevaPieza({type:'foto',src:c.toDataURL('image/jpeg',.8)});e.target.value='';guardar();pintar();};
  img.onerror=()=>toast('No se pudo abrir la imagen');
  img.src=url;
});
document.addEventListener('pointerdown',e=>{
  const d=e.target.closest('.pieza'); if(!d)return;
  const p=board().items.find(x=>x.id===d.dataset.p),x=e.clientX-p.x,y=e.clientY-p.y;
  pieza=p.id; document.querySelectorAll('.pieza').forEach(n=>n.classList.toggle('sel',n===d));
  d.setPointerCapture(e.pointerId);
  d.onpointermove=ev=>{p.x=ev.clientX-x;p.y=ev.clientY-y;d.style.left=p.x+'px';d.style.top=p.y+'px';};
  d.onpointerup=d.onpointercancel=()=>{d.onpointermove=null;guardar();};
});
pintar();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
