(function () {
  const el = id => document.getElementById(id);
  const money = new Intl.NumberFormat('en-NG', {style:'currency',currency:'NGN',maximumFractionDigits:0});
  const storageKey = 'kth-content-workspace-v1';
  let content = {services:(window.KHARLEEL_SERVICES || []).map(x => ({...x})), jobs:(window.KHARLEEL_JOBS || []).map(x => ({...x}))};
  try { const saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); if (saved && Array.isArray(saved.services) && Array.isArray(saved.jobs)) content = saved; } catch (_) {}
  let type = 'services', editing = -1, photo = '', reading = false;
  const definitions = {
    services: [ ['name','Service name','text',true], ['price','Price (NGN)','number',true], ['duration','Duration','text',false], ['description','Description','textarea',true] ],
    jobs: [ ['title','Job title','text',true], ['organisation','Organisation name','text',true], ['location','Location','text',true], ['type','Employment type','select',true], ['deadline','Closing date','date',false], ['link','Application link','url',true], ['orgLink','Organisation website','url',false], ['description','Job description and requirements','textarea',true] ]
  };
  const notify = text => { el('status').textContent = text; };
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(content)); return true; } catch (_) { return false; }
  }
  function fields(item = {}) {
    const area = el('fields'); area.replaceChildren();
    definitions[type].forEach(([key,label,kind,required]) => {
      const wrap = document.createElement('div'); if (kind === 'textarea') wrap.className = 'studio-full';
      const caption = document.createElement('label'); caption.htmlFor = 'field-' + key; caption.textContent = label;
      const input = document.createElement(kind === 'textarea' ? 'textarea' : kind === 'select' ? 'select' : 'input');
      input.id = 'field-' + key; input.name = key; input.required = required;
      if (kind === 'select') ['Full time','Part time','Contract','Internship','Volunteer','Other'].forEach(value => { const option = document.createElement('option'); option.textContent = value; input.appendChild(option); });
      else if (kind !== 'textarea') input.type = kind;
      if (kind === 'number') { input.min = '0'; input.step = '1'; }
      if (kind === 'text') input.maxLength = 150;
      if (kind === 'textarea') input.maxLength = 5000;
      if (item[key] !== undefined) input.value = item[key];
      wrap.append(caption,input); area.appendChild(wrap);
    });
    if (type === 'jobs') {
      const wrap = document.createElement('div'); wrap.className = 'studio-full';
      const label = document.createElement('label'); label.htmlFor = 'field-status'; label.textContent = 'Publication status';
      const select = document.createElement('select'); select.id = 'field-status'; select.name = 'status';
      [['published','Include in public job board'],['draft','Draft only']].forEach(([value,text]) => { const opt = document.createElement('option'); opt.value = value; opt.textContent = text; select.appendChild(opt); });
      select.value = item.status || 'published'; wrap.append(label,select); area.appendChild(wrap);
    }
  }
  function reset() {
    editing = -1; photo = ''; reading = false; el('photo').value = ''; el('photo-preview').hidden = true;
    el('photo-status').textContent = 'Optional JPG, PNG or WebP, up to 1 MB.';
    el('editor-title').textContent = type === 'services' ? 'Add a service' : 'Add a job opportunity';
    el('cancel').hidden = true; fields();
  }
  function preview() {
    const image = el('photo-preview'); image.hidden = !photo;
    if (photo) { image.src = photo; el('photo-status').textContent = 'Photo selected.'; }
  }
  function list() {
    const area = el('content-list'); area.replaceChildren();
    if (!content[type].length) { const p = document.createElement('p'); p.className = 'editor-help'; p.textContent = 'No entries yet. Add one using the form.'; area.appendChild(p); }
    content[type].forEach((item,index) => {
      const row = document.createElement('div'); row.className = 'studio-row';
      const name = document.createElement('strong'); name.textContent = item.name || item.title;
      const detail = document.createElement('small'); detail.textContent = type === 'services' ? money.format(item.price) : item.organisation + ' · ' + (item.status === 'draft' ? 'Draft' : 'Ready for export');
      const actions = document.createElement('div'); actions.className = 'studio-actions';
      const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Edit';
      edit.onclick = () => { reset(); editing = index; photo = item.image || ''; fields(item); preview(); el('editor-title').textContent = 'Edit ' + (type === 'services' ? 'service' : 'job'); el('cancel').hidden = false; el('editor-title').scrollIntoView({block:'center'}); };
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove';
      remove.onclick = () => { if (!confirm('Remove this entry from the workspace?')) return; content[type].splice(index,1); const saved = persist(); reset(); list(); notify(saved ? 'Entry removed from the workspace.' : 'Removed for this tab. Export to keep the change.'); };
      actions.append(edit,remove); row.append(name,detail,actions); area.appendChild(row);
    });
  }
  function switchType(next) {
    type = next; el('tab-services').className = 'btn' + (next === 'services' ? '' : ' inactive');
    el('tab-jobs').className = 'btn' + (next === 'jobs' ? '' : ' inactive');
    el('tab-services').setAttribute('aria-pressed', String(next === 'services'));
    el('tab-jobs').setAttribute('aria-pressed', String(next === 'jobs'));
    el('list-title').textContent = next === 'services' ? 'Service packages' : 'Job opportunities'; reset(); list(); notify('');
  }
  el('photo').addEventListener('change', event => {
    const file = event.target.files[0]; if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 1048576) { event.target.value = ''; notify('Choose a JPG, PNG or WebP image up to 1 MB.'); return; }
    reading = true; const reader = new FileReader();
    reader.onload = () => { photo = reader.result; reading = false; preview(); };
    reader.onerror = () => { reading = false; notify('The image could not be read.'); }; reader.readAsDataURL(file);
  });
  el('content-form').addEventListener('submit', event => {
    event.preventDefault(); if (reading) { notify('Wait for the photo to finish loading.'); return; }
    const form = new FormData(event.target); const item = Object.fromEntries([...form.entries()].map(([k,v]) => [k, String(v).trim()]));
    if (Object.values(item).some(v => !v) && type === 'services' && (!item.name || !item.description)) { notify('Enter a service name and description.'); return; }
    if (type === 'jobs' && (!item.title || !item.organisation || !item.location || !item.description)) { notify('Complete the required job details.'); return; }
    if (type === 'jobs' && [item.link,item.orgLink].filter(Boolean).some(value => !/^https?:\/\//i.test(value))) { notify('Use an https:// or http:// link for the application and organisation website.'); return; }
    item.id = editing >= 0 ? content[type][editing].id : Date.now().toString(36) + Math.random().toString(36).slice(2,7);
    item.image = photo;
    if (type === 'services') { item.price = Number(item.price); item.duration = item.duration || 'Contact for timeline'; }
    else item.posted = editing >= 0 ? content[type][editing].posted : new Date().toISOString().slice(0,10);
    if (editing >= 0) content[type][editing] = item; else content[type].push(item);
    const saved = persist(); reset(); list(); notify(saved ? 'Saved in this browser workspace. Export to publish.' : 'Saved in this tab. Browser storage is full or unavailable, so export before closing.');
  });
  el('cancel').onclick = reset;
  el('reload-content').onclick = () => {
    if (!confirm('Replace this browser workspace with the current website content? Unsaved workspace changes will be lost.')) return;
    content = {services:(window.KHARLEEL_SERVICES || []).map(x => ({...x})), jobs:(window.KHARLEEL_JOBS || []).map(x => ({...x}))};
    const saved = persist(); reset(); list(); notify(saved ? 'Website content loaded into this workspace.' : 'Website content loaded for this tab.');
  };
  el('tab-services').onclick = () => switchType('services'); el('tab-jobs').onclick = () => switchType('jobs');
  el('export-content').onclick = () => {
    const jobs = content.jobs.filter(job => job.status === 'published');
    const text = 'window.KHARLEEL_SERVICES = ' + JSON.stringify(content.services,null,2) + ';\nwindow.KHARLEEL_JOBS = ' + JSON.stringify(jobs,null,2) + ';\n';
    const url = URL.createObjectURL(new Blob([text], {type:'text/javascript'}));
    const a = document.createElement('a'); a.href = url; a.download = 'services-data.js'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); notify('Exported. Replace assets/services-data.js and redeploy to make changes public.');
  };
  switchType('services');
})();
