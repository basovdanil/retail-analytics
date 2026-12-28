const el = s => document.querySelector(s);
const stores = el('#store'), cats = el('#cat'), metric = el('#metric');
const unique = (rows, i) => [...new Set(rows.map(r => r[i]))].sort();
for (const [select, i] of [[stores,1],[cats,2]]) {
  for (const label of unique(data,i)) select.add(new Option(label,label));
}
const fmt = (n,d=0) => n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
const change = (a,b) => 100*(a/b-1);
const delta = (n,unit='%') => '<span class="'+(n<0?'down':'up')+'">'+
  (n>0?'+':'')+fmt(n,1)+' '+unit+'</span>';
function sum(rows, year, col, month=0) {
  return rows.reduce((v,r) => v+(r[0].startsWith(year) &&
    (!month || +r[0].slice(5)===month) ? r[col] : 0),0);
}
function totals(rows) {
  return [sum(rows,2025,5),sum(rows,2024,5),sum(rows,2025,6),sum(rows,2024,6)];
}
function draw() {
  const rows = data.filter(r => (!stores.value || stores.value===r[1]) &&
    (!cats.value || cats.value===r[2]));
  const [a,b,c,d] = totals(rows);
  el('#cards').innerHTML = [
    ['Выручка',fmt(a)+' ₽',delta(change(a,b))],
    ['Валовая прибыль',fmt(c)+' ₽',delta(change(c,d))],
    ['Валовая маржа',fmt(100*c/a,2)+' %',delta(100*(c/a-d/b),'п. п.')]
  ].map(([label,v,diff])=>'<article>'+label+' · 2025<strong>'+v+'</strong>'+diff+' к 2024</article>').join('');
  const labels = 'Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек'.split(' ');
  const series = labels.map((_,i)=>[2024,2025].map(y=>sum(rows,y,+metric.value,i+1)));
  const max = Math.ceil(Math.max(...series.flat())/40000)*40000;
  let chart = '';
  for(let i=0;i<=4;i++) {
    const y=216-i*48;
    chart+='<path d="M56 '+y+'H955" stroke="#e0e9e5"/><text x="0" y="'+(y+5)+'">'+fmt(max*i/4e6,2)+'</text>';
  }
  series.forEach((pair,i)=>{
    const x=67+75*i;
    pair.forEach((v,j)=>{
      const h=192*v/max;
      chart+='<rect rx="3" x="'+(x+26*j)+'" y="'+(216-h)+'" width="23" height="'+h+
        '" fill="'+(j?'#087763':'#afc6c2')+'"><title>'+labels[i]+' '+(2024+j)+': '+fmt(v)+' ₽</title></rect>';
    });
    chart+='<text x="'+(x+24)+'" y="243" text-anchor="middle">'+labels[i]+'</text>';
  });
  el('svg').innerHTML=chart;
  const key = !stores.value?1:!cats.value?2:3;
  el('#group').textContent=['','Магазин','Категория','Товар'][key];
  const parts=unique(rows,key).map(k=>[k,...totals(rows.filter(r=>r[key]===k))]);
  const worst=parts.slice().sort((x,y)=>(x[3]-x[4])-(y[3]-y[4]))[0];
  el('#note').textContent=worst[3]<worst[4]?
    'Наибольшее снижение валовой прибыли — «'+worst[0]+'» (−'+fmt(worst[4]-worst[3])+' ₽).':
    'Валовая прибыль не снизилась ни в одной строке таблицы.';
  el('tbody').innerHTML=parts.sort((x,y)=>y[1]-x[1]).map(([k,a,b,c,d])=>
    '<tr>'+[k,fmt(a),delta(change(a,b)),fmt(c),delta(change(c,d)),fmt(100*c/a,2)+' %']
    .map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
}
for(const input of [stores,cats,metric]) input.onchange=draw;
el('#reset').onclick=()=>{stores.value=cats.value='';metric.value='5';draw()};
draw();
