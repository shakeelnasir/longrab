(() => {
  const section = document.getElementById('eid');
  const digits = section.querySelectorAll('b');
  const deadline = Date.parse('2027-02-16T00:00:00Z'); // Midnight after 15 February in London
  let timer;
  function update() {
    clearTimeout(timer);
    const remaining = deadline - Date.now();
    section.hidden = remaining <= 0;
    if (section.hidden) return;
    const seconds = Math.ceil(remaining / 1000);
    const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60, seconds % 60];
    digits.forEach((digit, i) => {
      const value = String(parts[i]).padStart(2, '0');
      if (digit.textContent !== value) digit.textContent = value;
    });
    timer = setTimeout(update, remaining % 1000 || 1000);
  }
  window.addEventListener('pageshow', update);
  update();
})();
