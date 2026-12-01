/* Homepage appointment behavior reused unchanged. */

(() => {
 const form = document.querySelector('#appointment-form');
 if (!form) return;
 form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const body = ['Name: ' + data.get('name'), 'Email: ' + data.get('email'), 'Phone: ' + data.get('phone'), 'Postal Code: ' + data.get('postal'), 'Select Package: ' + data.get('package'), '', 'Message:', data.get('message') || ''].join('\n');
  const status = form.querySelector('.appointment-form__status');
  status.hidden = false;
  status.textContent = 'Please send the request from your email app to complete your enquiry. Your appointment is not confirmed yet. If no email app opens, email contact@airflowducts.ca.';
  window.location.href = 'mailto:contact@airflowducts.ca?subject=' + encodeURIComponent('Appointment request — Airflow Ducts') + '&body=' + encodeURIComponent(body);
 });
})();
