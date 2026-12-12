TABS.feed = { label:'Feed', async render(el){
  const timers = [];
  const posts = await all('posts');
  if (!posts.length) el.innerHTML = '<div class="card"><h2>Nothing on the loom yet</h2><p>Record your first session to see its timelapse here.</p><a href="#record"><button>Start recording</button></a></div>';
  for (const p of posts){
    const c = el.appendChild(document.createElement('article')); c.className = 'card';
    const draw = () => {
      c.querySelector('.like').textContent = `${p.liked?'♥':'♡'} ${p.liked?1:0}`;
      c.querySelector('.talk').innerHTML = p.comments.map(t => `<p>${esc(t)}</p>`).join('');
    };
    c.innerHTML = `<h3>${esc(p.title)}</h3><small>${p.craft}, ${fmt(p.seconds)}</small><canvas></canvas>
      <button class="like"></button> <button class="soft del">Delete</button><div class="talk"></div>
      <form><input placeholder="Add a comment" required></form>`;
    draw();
    const cv = c.querySelector('canvas'), ctx = cv.getContext('2d');
    let i = 0, busy = false;
    timers.push(setInterval(async () => {
      if (busy) return; busy = true;
      const bmp = await createImageBitmap(p.frames[i++ % p.frames.length]);
      cv.width = bmp.width; cv.height = bmp.height; ctx.drawImage(bmp,0,0); bmp.close(); busy = false;
    }, Math.max(80, 10000 / p.frames.length)));
    c.querySelector('.like').onclick = () => { p.liked = !p.liked; save('posts',p); draw(); };
    c.querySelector('.del').onclick = async e => {
      if (e.target.textContent === 'Delete') return e.target.textContent = 'Tap again to delete';
      await remove('posts',p.id); route();
    };
    c.querySelector('form').onsubmit = e => {
      e.preventDefault(); const input = e.target.querySelector('input');
      p.comments.push(input.value); input.value = ''; save('posts',p); draw();
    };
  }
  return () => timers.forEach(clearInterval);
}};
