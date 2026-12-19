(() => {
  const root = document.getElementById('welcome');
  const popup = root instanceof HTMLDialogElement;
  const params = new URLSearchParams(location.search);
  const heading = 'h2';
  const benefit = 'The more members in your city, the lower your shipping costs can become.';
  const storageKey = 'longrabbit-welcome';
  const find = selector => root.querySelector(selector);
  const remember = value => {
    try { sessionStorage.setItem(storageKey, value); } catch {}
  };
  root.innerHTML = `
    ${popup ? '<button type="button" class="exit" aria-label="Close">×</button>' :
      ''}
    <div class="layout">
      <div class="art"><img src="/join/art.webp" alt="Long Rabbit"></div>
      <div class="content">
        <${heading} id="join-title" tabindex="-1">Anything from Pakistan,<br>to anywhere.</${heading}>
        <div id="introduction">
          <p class="compact-intro">We deliver across the UK. Join for exclusive deals and find out when we reach your city.</p>
          <p>We now deliver across the UK, from London and Manchester to Cardiff, Edinburgh and Belfast.</p>
          <p>Join for exclusive deals and shipping updates. Outside the UK? Tell us your city and we’ll let you know when we get there.</p>
        </div>
        <form>
          <input name="name" aria-label="Name" placeholder="Name" autocomplete="name" maxlength="120" required pattern=".*[^ ].*">
          <div class="city-field">
            <input id="city" role="combobox" aria-label="City" placeholder="City" autocomplete="off" aria-autocomplete="list" aria-controls="suggestions" aria-expanded="false" maxlength="100" required>
            <div id="suggestions" role="listbox" aria-label="Cities" hidden></div>
          </div>
          <input name="email" aria-label="Email" placeholder="Email" type="email" autocomplete="email" maxlength="254" required>
          <div class="error" role="alert"></div>
          <button class="action primary-action" type="submit">Join the community</button>
          <small>Preview only. Nothing is submitted. <a href="/privacy/" target="_blank" rel="noopener">Preview privacy</a> · <a href="https://www.geonames.org/" target="_blank" rel="noopener">Cities © GeoNames</a></small>
        </form>
        <div id="invitation" hidden>
          <p id="confirmation"></p><p>${benefit}</p>
          <div class="share">
            <a class="action primary-action" id="whatsapp-share" target="_blank" rel="noopener">Share on WhatsApp</a>
            <button class="action" id="copy-link">Copy invite link</button>
            <input id="manual-link" readonly aria-label="Invitation link" hidden>
          </div>
        </div>
      </div>
    </div>`;

  const form = find('form');
  const city = find('#city');
  const list = find('#suggestions');
  const title = find('#join-title');
  const submit = find('[type=submit]');
  let selected, timer, rows = [], active = -1, generation = 0;
  let source = popup ? 'popup' : 'join';
  const label = ([, name, , country]) => name + ', ' + country;
  function uniqueCities(results) {
    const seen = new Set();
    return results.filter(row => {
      const key = label(row).toLowerCase();
      if (row[0] === '7046010' || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function hideList() {
    generation++;
    clearTimeout(timer);
    active = -1;
    list.hidden = true;
    city.setAttribute('aria-expanded', 'false');
    city.removeAttribute('aria-activedescendant');
  }

  function choose(row) {
    hideList();
    selected = row;
    city.value = row[1] + ', ' + row[3];
    city.setCustomValidity('');
  }

  function positionList() {
    if (list.hidden) return;
    const field = city.getBoundingClientRect();
    const bounds = root.getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop || 0;
    const bottom = top + (viewport?.height || innerHeight);
    const above = field.top - Math.max(top, bounds.top);
    const below = Math.min(bottom, bounds.bottom) - field.bottom;
    list.classList.toggle('above', below < 220 && above > below);
    list.style.setProperty('--room', Math.max(74, Math.max(above,below) - 13) + 'px');
  }
  window.visualViewport?.addEventListener('resize', positionList);
  window.addEventListener('resize', positionList);
  find('.layout').addEventListener('scroll', positionList);
  async function search(place) {
    const version = ++generation;
    const query = new URLSearchParams(place ? {place} : {q: selected ? '' : city.value});
    try {
      const results = await lookup(place, query.get('q'));
      if (generation !== version) return;
      if (place) {
        if (results.length) choose(results[0]);
        return;
      }
      find('.error').textContent = '';
      rows = uniqueCities(results);
      list.replaceChildren();
      rows.forEach((row, i) => {
        const item = document.createElement('div');
        item.id = 'choice-' + i;
        item.setAttribute('role', 'option');
        item.textContent = label(row);
        item.onmousedown = e => e.preventDefault();
        item.onclick = () => choose(row);
        list.append(item);
      });
      if (!rows.length) list.textContent = 'No matching city. Try a different spelling.';
      list.hidden = false;
      positionList();
      city.setAttribute('aria-expanded', 'true');
    } catch {
      if (version === generation) find('.error').textContent = 'Cities could not load. Tap the city field to retry.';
    }
  }
  city.onfocus = () => {
    if (selected) city.select();
    search();
  };
  city.onclick = () => { if (list.hidden) search(); };
  city.oninput = () => {
    selected = null;
    hideList();
    city.setCustomValidity('');
    find('.error').textContent = '';
    timer = setTimeout(search, 140);
  };
  city.onblur = () => {
    if (!list.hidden && !selected && rows.length === 1) choose(rows[0]);
    hideList();
  };
  city.onkeydown = e => {
    if (e.key === 'Escape' && !list.hidden) {
      e.preventDefault();
      hideList();
    } else if (list.hidden || !rows.length) {
      if (e.key === 'ArrowDown') search();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(rows[Math.max(0, active)]);
    } else if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      active = e.key === 'ArrowDown' ? (active + 1) % rows.length : active <= 0 ? rows.length - 1 : active - 1;
      Array.from(list.children).forEach((el,i) => el.setAttribute('aria-selected', i === active));
      city.setAttribute('aria-activedescendant', list.children[active].id);
      list.children[active].scrollIntoView({block:'nearest'});
    }
  };

  function inviteFriends(joined, link) {
    form.hidden = find('#introduction').hidden = true;
    find('#invitation').hidden = false;
    title.textContent = joined ? 'Preview complete' : 'Refer a friend';
    find('#confirmation').textContent = joined ? 'No details were saved.' : '';
    find('#whatsapp-share').href = 'https://wa.me/?text=' + encodeURIComponent(benefit + ' Join Long Rabbit here ' + link);
    const copy = find('#copy-link');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(link);
        copy.textContent = 'Link copied';
      } catch {
        const field = find('#manual-link');
        field.hidden = false;
        field.value = link;
        field.select();
      }
    };
    title.focus();
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (!selected) {
      city.setCustomValidity('Choose your city from the list.');
      city.reportValidity();
      return;
    }
    const url = new URL('/join/', location.origin);
    url.searchParams.set('place',selected[0]);
    remember(url.href);
    inviteFriends(true, url.href);
  };
  let directory;
  async function lookup(place, value) {
    directory ||= fetch('/join/cities.json').then(r=>r.json()).catch(e=>{directory=null;throw e});
    const [countries, records] = await directory;
    const q=(value||'').toLowerCase().trim().split(',')[0];
    const format=([id,name,region,code])=>[id,name,region,countries[code]];
    if(place) return records.filter(r=>r[0]===String(place)).map(format);
    if(!q) return ['London','Manchester','Birmingham','Glasgow','Cardiff','Edinburgh','Belfast'].map(n=>records.find(r=>r[1]===n&&r[3]==='GB')).filter(Boolean).map(format);
    const exact=[], partial=[];
    for(const row of records) {
      const name=row[1].toLowerCase(), alias=(row[4]||'').toLowerCase();
      if(name===q || alias===q) exact.push(row);
      else if(partial.length<12 && (name.startsWith(q)||alias.startsWith(q))) partial.push(row);
    }
    return exact.concat(partial).slice(0,12).map(format);
  }
  function openSignup(place) {
    form.hidden = find('#introduction').hidden = false;
    find('#invitation').hidden = true;
    title.innerHTML = 'Anything from Pakistan,<br>to anywhere.';
    source = popup ? (place ? 'city-deals' : 'popup') : 'join';
    if (popup) {
      root.showModal();
      title.focus({preventScroll:true});
      root.scrollTop = 0;
    }
    if (place) search(place);
  }
  window.openCommunity = openSignup;
  if (popup) {
    find('.exit').onclick = () => root.close();
    root.onclose = () => { if (!stored()) remember('dismissed'); };
    root.onclick = e => {
      if (e.target !== root) return;
      const rect = root.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) root.close();
    };
    document.getElementById('refer-friend').onclick = () => {
      root.showModal();
      const url = stored();
      inviteFriends(false, url?.startsWith(location.origin + '/join/?') ? url : location.origin + '/join/');
    };
    if (!stored() && !location.hash && !params.has('ref')) openSignup();
  } else {
    if (!stored()) remember('dismissed');
    openSignup(params.get('place'));
    if(params.has('place')) root.scrollIntoView({block:'start'});
    const refer = document.getElementById('refer-friend');
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'action';
    back.textContent = 'Back to the form';
    back.onclick = () => { openSignup(); title.focus(); };
    find('#invitation').append(back);
    refer.onclick = () => {
      const link = stored();
      inviteFriends(false, link?.startsWith(location.origin + '/join/') ? link : location.origin + '/join/');
      title.scrollIntoView({block:'center'});
    };
  }
  function stored() {
    try { return sessionStorage.getItem(storageKey); } catch { return null; }
  }
})();
