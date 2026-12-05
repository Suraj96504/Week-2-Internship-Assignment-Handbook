const toggle = document.querySelector('.menu-toggle');
if (toggle)
    toggle.addEventListener('click', () => { const nav = document.querySelector('.nav-links'); const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
const contact = document.querySelector('#contact-form');
if (contact)
    contact.addEventListener('submit', event => { event.preventDefault(); if (!contact.reportValidity())
        return; document.querySelector('#contact-message').textContent = 'Thanks for getting in touch. This demo form does not send messages yet.'; contact.reset(); });
