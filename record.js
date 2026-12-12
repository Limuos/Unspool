TABS.record = { label:'Record', async render(el){
  const groups = (await all('groups'));
  el.innerHTML = `<div class="card"><video autoplay muted playsinline></video><div class="time">0h 0m 0s</div>
    <input id="title" placeholder="What are you making?"><select id="craft">${craftOptions()}</select>
    <select id="group"><option value="">No community</option>${groups.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select>
    <button id="go">Start recording</button><p id="msg"><small>Keep this screen open. Video only, no sound.</small></p></div>`;
  const $ = s => el.querySelector(s), video = $('video'), cv = document.createElement('canvas');
  let stream, timer, lock, frames = [], seconds = 0, gone = false;
  try {
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    if (gone || !el.isConnected) stream.getTracks().forEach(t => t.stop());
    video.srcObject = stream;
  } catch { $('#msg').textContent = 'Camera blocked. Allow camera access in your browser settings, then reload.'; $('#go').disabled = true; }
  const snap = () => {
    if (!video.videoWidth) return;
    cv.width = 480; cv.height = 480 * video.videoHeight / video.videoWidth;
    cv.getContext('2d').drawImage(video,0,0,cv.width,cv.height);
    cv.toBlob(b => b && frames.push(b), 'image/jpeg', .65);
  };
  $('#go').onclick = async () => {
    if (!timer){
      try { lock = await navigator.wakeLock.request('screen'); } catch {}
      snap();
      timer = setInterval(() => {
        if (document.hidden) return;
        $('.time').textContent = fmt(++seconds);
        if (seconds % 3 === 0) snap();
      }, 1000);
      $('#go').textContent = 'Finish and post';
    } else {
      if (!frames.length) return;
      clearInterval(timer);
      try {
        await save('posts', {id:uid(), date:Date.now(), title:$('#title').value || 'Untitled work', craft:$('#craft').value, group:$('#group').value, seconds, frames, comments:[], liked:false});
        location.hash = 'feed';
      } catch { $('#msg').textContent = 'Could not save. Free up storage, then try again.'; }
    }
  };
  return () => { gone = true; clearInterval(timer); lock?.release(); stream?.getTracks().forEach(t => t.stop()); };
}};
