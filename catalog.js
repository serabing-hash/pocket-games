(function () {
  const root = document.querySelector('[data-catalog]');
  if (!root) return;
  const search = root.querySelector('input');
  const results = root.querySelector('[data-results]');
  const reset = root.querySelector('[data-reset]');
  const expand = root.querySelector('[data-expand]');
  const groups = Array.from(root.querySelectorAll('[data-group]'));
  const jumps = Array.from(root.querySelectorAll('[data-jump]'));
  const entries = groups.flatMap(g=>Array.from(g.querySelectorAll('[data-entry]')));
  const initial = groups.map(g=>g.open);
  const empty = root.querySelector('[data-empty]');
  let inSearch=false;
  function norm(x) { return x.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s+/g,''); }
  function expandLabel() {
    const visible=groups.filter(g=>!g.hidden);
    expand.hidden=!visible.length;
    expand.textContent=visible.length&&visible.every(g=>g.open) ? '모두 접기' : '모두 펼치기';
  }
  function update() {
    const q = norm(search.value);
    let shown = 0;
    groups.forEach((g,i) => {
      let total = 0;
      for (const entry of g.querySelectorAll('[data-entry]')) {
        const hit = !q || norm(entry.textContent+' '+(entry.dataset.keywords||'')+' '+g.dataset.group).includes(q);
        entry.hidden = !hit;
        if (hit) total++;
      }
      g.hidden=!total;
      if(jumps[i]) jumps[i].hidden=!total;
      if(q && total) g.open=true;
      if(!q && inSearch) g.open=initial[i];
      g.querySelector('[data-group-count]').textContent=total+'개';
      shown+=total;
    });
    inSearch=!!q;
    results.textContent=q ? '검색 결과 '+shown+'개' : '전체 '+entries.length+'개';
    empty.hidden=!!shown;
    reset.hidden=!q;
    expandLabel();
  }
  function followHash() {
    if(!/^#cat-\d+$/.test(location.hash) && location.hash!=='#game-dotlink') return;
    const target=document.getElementById(location.hash.slice(1));
    if(target && !target.hidden) {
      const group=target.matches('[data-group]') ? target : target.closest('[data-group]');
      if(group) group.open=true;
      if(group!==target) requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
    }
  }
  search.addEventListener('input',update);
  reset.addEventListener('click',()=>{search.value='';update();search.focus();});
  expand.addEventListener('click',()=>{
    const visible=groups.filter(g=>!g.hidden);
    const val=!visible.every(g=>g.open);
    visible.forEach(g=>{g.open=val;});expandLabel();
  });
  groups.forEach(g=>g.addEventListener('toggle',expandLabel));
  window.addEventListener('hashchange',followHash);
  update();followHash();
}());
