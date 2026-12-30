import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
    import { getAuth, sendPasswordResetEmail }
      from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

    // Same config as your other pages
    const firebaseConfig = {
      apiKey: "YOUR_API_KEY",
      authDomain: "YOUR_PROJECT.firebaseapp.com",
      projectId: "YOUR_PROJECT_ID",
      appId: "YOUR_APP_ID"
    };
    const auth = getAuth(initializeApp(firebaseConfig));
    const message = document.getElementById('message');

    document.getElementById('resetForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await sendPasswordResetEmail(auth, document.getElementById('email').value);
        message.textContent = "If that email has an account, a reset link is on its way. Check your spam folder too.";
      } catch (error) {
        message.textContent = "Something went wrong: " + error.code;
      }
    };



    document.querySelector('.login').onsubmit = async (e) => {
  e.preventDefault();
  try {
    await signInWithEmailAndPassword(auth,
      document.getElementById('email').value,
      document.getElementById('password').value);
    alert("Logged in!");
  } catch (error) {
    alert("Wrong email or password.");
  }
};
