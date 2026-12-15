
import { auth, googleProvider, db } from "./firebase.js";

import {
    signInWithPopup,
    createUserWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

// Get HTML elements
const googleButton = document.getElementById("google-signup");
const termsCheckbox = document.getElementById("terms-check");
const signupButton = document.getElementById("signup-button");

const fullname = document.getElementById("fullname");
const email = document.getElementById("email");
const password = document.getElementById("pw");
const confirmPassword = document.getElementById("pwconf");
const passwordError = document.getElementById("password-error");

// Save original button content
const originalSignupText = signupButton.textContent;
const originalGoogleHTML = googleButton.innerHTML;

// Initially disable buttons
signupButton.disabled = true;
googleButton.disabled = true;

// Check signup requirements
function checkSignupRequirements() {

    const allFilled =
        fullname.value.trim() !== "" &&
        email.value.trim() !== "" &&
        password.value !== "" &&
        confirmPassword.value !== "";

    const passwordsMatch =
        password.value === confirmPassword.value;

    const agreed = termsCheckbox.checked;

    // Check password matching
    if (confirmPassword.value !== "" && !passwordsMatch) {

        password.classList.add("password-invalid");
        confirmPassword.classList.add("password-invalid");

        passwordError.style.visibility = "visible";

    } else {

        password.classList.remove("password-invalid");
        confirmPassword.classList.remove("password-invalid");

        passwordError.style.visibility = "hidden";
    }

    signupButton.disabled = !(
        allFilled &&
        passwordsMatch &&
        agreed
    );

    googleButton.disabled = !agreed;
}

// Listen for changes
fullname.addEventListener("input", checkSignupRequirements);
email.addEventListener("input", checkSignupRequirements);
password.addEventListener("input", checkSignupRequirements);
confirmPassword.addEventListener("input", checkSignupRequirements);
termsCheckbox.addEventListener("change", checkSignupRequirements);

// Check initially
checkSignupRequirements();


// Friendly Firebase error messages
function getErrorMessage(error) {

    switch (error.code) {

        case "auth/email-already-in-use":
            return "This email address already has an account. Please log in instead.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/weak-password":
            return "Your password is too weak. Please choose a stronger password.";

        case "auth/network-request-failed":
            return "Network error. Please check your internet connection.";

        case "auth/popup-closed-by-user":
            return "Google sign-in was cancelled.";

        case "auth/popup-blocked":
            return "Your browser blocked the Google sign-in popup. Please allow popups and try again.";

        default:
            return "Something went wrong. Please try again.";
    }
}


// Save basic student information in Firestore
async function createStudentProfile(user, name) {

    const userRef = doc(db, "users", user.uid);

    await setDoc(userRef, {
        fullName: name,
        email: user.email,
        updatedAt: serverTimestamp()
    }, { merge: true });

}


// EMAIL AND PASSWORD SIGNUP
signupButton.addEventListener("click", async (event) => {

    event.preventDefault();

    if (signupButton.disabled) return;

    const studentName = fullname.value.trim();
    const studentEmail = email.value.trim();

    signupButton.disabled = true;
    googleButton.disabled = true;
    signupButton.textContent = "Creating account...";

    try {

        // Create Firebase Authentication account
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            studentEmail,
            password.value
        );

        const user = userCredential.user;

        // Save student's full name to Firebase Authentication
        await updateProfile(user, {
            displayName: studentName
        });

        // Create student's Firestore profile
        await createStudentProfile(user, studentName);

        console.log("Account created successfully!");
        console.log("Name:", studentName);
        console.log("Email:", user.email);
        console.log("User ID:", user.uid);

        alert("Welcome to EduMetrics, " + studentName + "!");

        // Continue to academic level selection
        window.location.href = "levels.html";

    } catch (error) {

        console.error("Signup Error:", error.code, error.message);

        alert(getErrorMessage(error));

        signupButton.textContent = originalSignupText;
        checkSignupRequirements();
    }

});


// GOOGLE SIGNUP / SIGN-IN
googleButton.addEventListener("click", async () => {

    if (googleButton.disabled) return;

    googleButton.disabled = true;
    signupButton.disabled = true;
    googleButton.textContent = "Connecting to Google...";

    try {

        // Sign in using Google
        const result = await signInWithPopup(
            auth,
            googleProvider
        );

        const user = result.user;

        const userRef = doc(db, "users", user.uid);

        // Check whether this student already has a profile
        const profileSnapshot = await getDoc(userRef);

        if (!profileSnapshot.exists()) {

            // Create a new profile for this Google account
            await setDoc(userRef, {
                fullName: user.displayName || "",
                email: user.email,
                updatedAt: serverTimestamp(),
                createdAt: serverTimestamp()
            });

        } else {

            // Update basic account information without deleting
            // existing academic profile information
            await setDoc(userRef, {
                fullName: user.displayName || "",
                email: user.email,
                updatedAt: serverTimestamp()
            }, { merge: true });

        }

        console.log("Google sign-in successful!");
        console.log("Name:", user.displayName);
        console.log("Email:", user.email);
        console.log("User ID:", user.uid);

        // Check whether onboarding has already been completed
        const profileData = (await getDoc(userRef)).data();

        const onboardingComplete =
            profileData &&
            profileData.level &&
            Array.isArray(profileData.subjects) &&
            profileData.subjects.length > 0;

        if (onboardingComplete) {

            window.location.href = "dashboard.html";

        } else {

            window.location.href = "levels.html";

        }

    } catch (error) {

        console.error("Google Sign-In Error:", error.code, error.message);

        alert(getErrorMessage(error));

        googleButton.innerHTML = originalGoogleHTML;
        checkSignupRequirements();
    }

});