(() => {
 document.querySelectorAll('[data-airflow-form]').forEach(form => {
  let busy = false;
  form.addEventListener('submit', async event => {
   event.preventDefault();
   if (busy || !form.reportValidity()) return;
   const button = form.querySelector('[type="submit"]');
   const status = form.querySelector('[role="status"]');
   busy = true; button.disabled = true; form.setAttribute('aria-busy', 'true');
   status.hidden = false; status.textContent = 'Sending your request…';
   try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), credentials: 'same-origin', headers: { Accept: 'application/json' } });
    const result = await response.json();
    if (!response.ok || result.ok !== true) throw new Error(result.message || 'Unable to send your request.');
    status.textContent = result.message;
    form.reset();
   } catch (error) {
    status.textContent = error instanceof SyntaxError || error instanceof TypeError
     ? 'Unable to confirm submission. Please check your connection. To avoid duplicates, contact infoairflowducts@gmail.com if you are unsure whether it was received.'
     : error.message;
   } finally {
    busy = false; button.disabled = false; form.removeAttribute('aria-busy');
   }
  });
 });
})();
