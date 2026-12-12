const TABS = {};
const CRAFTS = ['Crochet','Knitting','Pottery','Basket weaving','Photography','Painting','Other'];
const craftOptions = () => CRAFTS.map(c => `<option>${c}</option>`).join('');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fmt = s => `${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${Math.floor(s%60)}s`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const dbReady = new Promise((ok, no) => {
  const r = indexedDB.open('unspool', 1);
  r.onupgradeneeded = () => ['posts','groups','art'].forEach(n => r.result.createObjectStore(n, {keyPath:'id'}));
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function run(store, mode, fn){
  const db = await dbReady;
  return new Promise((ok, no) => {
    const tx = db.transaction(store, mode), req = fn(tx.objectStore(store));
    tx.oncomplete = () => ok(req.result); tx.onerror = tx.onabort = () => no(tx.error);
  });
}
const all = async s => (await run(s,'readonly',o => o.getAll())).sort((a,b) => b.date - a.date);
const save = (s,v) => run(s,'readwrite',o => o.put(v));
const remove = (s,id) => run(s,'readwrite',o => o.delete(id));
