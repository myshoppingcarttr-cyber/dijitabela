const menu = document.querySelector('.menu');
const nav = document.querySelector('#ana-menu');
if (menu && nav) {
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
}
const filters = document.querySelector('[data-filters]');
if (filters) {
  const library = document.querySelector('[data-library]');
  const buttons = [...filters.querySelectorAll('button')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    library.toggleAttribute('data-single', category !== 'all');
    library.querySelectorAll('[data-method]').forEach(item => {
      item.hidden = category !== 'all' && item.dataset.method !== category;
    });
  }));
}
const tabGroup = document.querySelector('[data-tabs]');
if (tabGroup) {
  const tabs = [...tabGroup.querySelectorAll('[role="tab"]')];
  function activate(index, focus) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, false));
    tab.addEventListener('keydown', event => {
      let target;
      if (['ArrowDown','ArrowRight'].includes(event.key)) target = (index + 1) % tabs.length;
      if (['ArrowUp','ArrowLeft'].includes(event.key)) target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target !== undefined) {
        event.preventDefault();
        activate(target, true);
      }
    });
  });
}
const booking = document.querySelector('[data-booking]');
if (booking) {
  booking.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(booking);
    const result = booking.querySelector('[data-booking-result]');
    const heading = document.createElement('strong');
    heading.textContent = 'Görüşme hazırlığınız';
    const prefs = document.createElement('p');
    prefs.textContent = [values.get('gorusme'), values.get('konu'), values.get('zaman')].join(' · ');
    const checklist = document.createElement('ol');
    const tasks = ['Saç kaybının ilk fark edildiği dönemi not alın.', 'Sormak istediğiniz üç konuyu belirleyin.', 'Yöntem, risk ve takip planını görüşmede yazılı isteyin.'];
    tasks.forEach(task => {const entry = document.createElement('li'); entry.textContent = task; checklist.append(entry);});
    result.replaceChildren(heading, prefs, checklist);
    result.hidden = false;
    result.focus();
  });
}
