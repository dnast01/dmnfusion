(() => {
  const choices = document.querySelector('.choices');
  if (choices) {
    const tabs = Array.from(choices.querySelectorAll('[data-cap]'));
    const panels = tabs.map(tab => document.getElementById(tab.dataset.cap));
    const select = index => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
      });
    };
    const initial = () => Math.max(0, tabs.findIndex(tab => tab.hash === location.hash));
    choices.setAttribute('role', 'tablist');
    tabs.forEach((tab, index) => {
      tab.id = 'tab-' + tab.dataset.cap;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panels[index].id);
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].setAttribute('aria-labelledby', tab.id);
      panels[index].tabIndex = 0;
      const activate = () => {
        select(index);
        history.replaceState(null, '', tab.hash);
      };
      tab.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        activate();
      });
      tab.addEventListener('keydown', event => {
        const destinations = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
        if (event.key === ' ') {
          event.preventDefault();
          activate();
        } else if (Object.hasOwn(destinations, event.key)) {
          event.preventDefault();
          const target = tabs[destinations[event.key]];
          target.focus();
          target.click();
        }
      });
    });
    choices.parentElement.classList.add('enhanced');
    select(initial());
    window.addEventListener('hashchange', () => {
      if (tabs.some(tab => tab.hash === location.hash)) select(initial());
    });
  }

  const form = document.getElementById('enquiry');
  if (!form) return;
  const interest = form.elements.namedItem('interest');
  const topic = new URLSearchParams(location.search).get('interest');
  if (Array.from(interest.options).some(option => option.value === topic)) interest.value = topic;
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = form.elements.namedItem('name').value.trim();
    const message = form.elements.namedItem('message').value.trim();
    const status = form.querySelector('[role="status"]');
    if (!name || !message) {
      status.textContent = 'Please enter your name and a brief description of the project.';
      form.elements.namedItem(name ? 'message' : 'name').focus();
      return;
    }
    const subject = 'DMN Fusion enquiry — ' + interest.selectedOptions[0].text;
    const body = 'Hi DMN Fusion,\r\n\r\n' + message + '\r\n\r\n' + name;
    const url = 'mailto:info@dmnfusion.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Review and send your draft in your email app. If it didn’t open, email info@dmnfusion.com directly.';
    window.location.href = url;
  });
})();
