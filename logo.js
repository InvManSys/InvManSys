document.addEventListener("DOMContentLoaded", function () {

     setTimeout(() => document.getElementById('splash').classList.add('hide'), 1500);

     const password = document.getElementById('password');
    const toggle = document.getElementById('toggle');
    toggle.onclick = () => {
      const hidden = password.type === 'password';
      password.type = hidden ? 'text' : 'password';
      toggle.textContent = hidden ? 'Hide' : 'Show';

    };


          const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dots span');
let current = 0;

setInterval(() => {
  slides[current].classList.remove('active');
  dots[current].classList.remove('active');
  current = (current + 1) % slides.length;
  slides[current].classList.add('active');
  dots[current].classList.add('active');
}, 5000);
});
