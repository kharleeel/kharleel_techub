(function () {
  const grid = document.getElementById('job-grid');
  const search = document.getElementById('job-search');
  const type = document.getElementById('job-type');
  const today = new Date();
  const localDate = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  const dateLabel = value => new Date(value + 'T12:00:00').toLocaleDateString('en-NG', { day:'numeric', month:'short', year:'numeric' });
  function render() {
    const query = search.value.trim().toLowerCase();
    const jobs = (window.KHARLEEL_JOBS || []).filter(job => job.status === 'published' && (!job.deadline || job.deadline >= localDate))
      .filter(job => (!type.value || job.type === type.value) && [job.title,job.organisation,job.location,job.description].join(' ').toLowerCase().includes(query))
      .sort((a,b) => (b.posted || '').localeCompare(a.posted || ''));
    grid.replaceChildren();
    document.getElementById('job-count').textContent = jobs.length + (jobs.length === 1 ? ' opportunity' : ' opportunities');
    document.getElementById('job-empty').hidden = jobs.length > 0;
    jobs.forEach(job => {
      const card = document.createElement('article'); card.className = 'job-card';
      if (job.image) { const img = document.createElement('img'); img.src = job.image; img.alt = job.organisation; img.loading = 'lazy'; card.appendChild(img); }
      const body = document.createElement('div'); body.className = 'job-body';
      const tag = document.createElement('span'); tag.className = 'portfolio-tag'; tag.textContent = job.type || 'Opportunity';
      const title = document.createElement('h3'); title.textContent = job.title;
      const org = document.createElement('p'); org.className = 'job-org';
      if (job.orgLink) { const a = document.createElement('a'); a.href = job.orgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = job.organisation + ' ↗'; org.appendChild(a); }
      else org.textContent = job.organisation;
      const meta = document.createElement('p'); meta.className = 'job-meta'; meta.textContent = [job.location, job.deadline ? 'Closes ' + dateLabel(job.deadline) : 'No closing date listed'].filter(Boolean).join(' · ');
      const desc = document.createElement('p'); desc.textContent = job.description;
      body.append(tag,title,org,meta,desc);
      if (job.link) { const link = document.createElement('a'); link.className = 'btn'; link.href = job.link; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'View application ↗'; body.appendChild(link); }
      card.appendChild(body); grid.appendChild(card);
    });
  }
  search.addEventListener('input', render); type.addEventListener('change', render); render();
})();
