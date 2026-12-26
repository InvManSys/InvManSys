document.addEventListener("DOMContentLoaded", function () {

    // Create the eye-off image
let img = document.createElement("img");

img.src = "images/eye-off.svg";
img.style.width = "20px";
img.style.height = "20px";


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
});
