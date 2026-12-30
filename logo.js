document.addEventListener("DOMContentLoaded", function () {

    setTimeout(() => document.getElementById('splash').classList.add('hide'), 1500);

// Create the eye-off image
let img = document.createElement("img");

img.src = "images/eye-off.svg";
img.style.width = "20px";
img.style.height = "20px";


      const slides = document.querySelectorAll('.slide');
// Create the eye image
let hide = document.createElement("img");

hide.src = "images/eye.svg";
hide.style.width = "20px";
hide.style.height = "20px";


// Splash screen
setTimeout(() => {
    document.getElementById("splash").classList.add("hide");
}, 1500);


// Password toggle
const password = document.getElementById("password");
const toggle = document.getElementById("toggle");

toggle.onclick = () => {

    const hidden = password.type === "password";

    password.type = hidden ? "text" : "password";

    toggle.innerHTML = "";

    toggle.appendChild(hidden ? hide : img);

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

const form = document.querySelector('.login');
const emailInput = form.querySelector('#email');
const message = form.querySelector('#form-message');

function showMessage(text, type = 'error') {
  message.textContent = text;
  message.classList.toggle('success', type === 'success');
  message.hidden = false;
}

form.addEventListener('input', () => { message.hidden = true; });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  message.hidden = true;

  const email = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    showMessage('Please enter a valid email, such as name@example.com.');
    emailInput.focus();
    return;
  }
  emailInput.value = email;

  try {
    const response = await fetch('backend/controllers/login.php', {
      method: 'POST',
      body: new FormData(form)
    });
    const data = await response.json();
    showMessage(data.message, response.ok ? 'success' : 'error');
  } catch (error) {
    console.error(error);
    showMessage('Something went wrong. Please try again.');
  }
});

});
