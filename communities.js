TABS.communities = { label:'Circles', async render(el){
  const [groups, posts] = await Promise.all([all('groups'), all('posts')]);
  const monday = new Date(); monday.setHours(0,0,0,0); monday.setDate(monday.getDate() - (monday.getDay()+6)%7);
  el.innerHTML = `<form class="card"><h2>Start a community</h2><input placeholder="Name, e.g. Sunday Potters" required><select>${craftOptions()}</select><button>Create community</button></form>` +
    groups.map(g => {
      const total = posts.filter(p => p.group === g.id && p.date >= monday).reduce((n,p) => n + p.seconds, 0);
      return `<div class="card"><h3>${esc(g.name)}</h3><small>${g.craft}, this week</small><p>1. You: ${fmt(total)}</p></div>`;
    }).join('');
  el.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    await save('groups', {id:uid(), date:Date.now(), name:e.target.querySelector('input').value, craft:e.target.querySelector('select').value});
    route();
  };
}};
