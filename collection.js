TABS.collection = { label:'Collection', async render(el){
  const art = await all('art'), urls = [];
  el.innerHTML = `<form class="card"><h2>Add a finished piece</h2><input type="file" accept="image/*" required><input placeholder="Name of the piece" required><button>Add to collection</button></form>`;
  for (const a of art){
    const c = el.appendChild(document.createElement('div')); c.className = 'card';
    const url = URL.createObjectURL(a.file); urls.push(url);
    c.innerHTML = `<img src="${url}" alt="${esc(a.name)}"><h3>${esc(a.name)}</h3><button>Share</button>`;
    c.querySelector('button').onclick = async e => {
      const data = {title:a.name, files:[new File([a.file], 'artwork.jpg', {type:a.file.type})]};
      if (navigator.canShare?.(data)) navigator.share(data).catch(() => {});
      else e.target.textContent = 'Sharing not supported in this browser';
    };
  }
  el.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const [file, name] = e.target.querySelectorAll('input');
    await save('art', {id:uid(), date:Date.now(), file:file.files[0], name:name.value}); route();
  };
  return () => urls.forEach(URL.revokeObjectURL);
}};
