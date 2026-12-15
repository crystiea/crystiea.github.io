
// MOBILE NAVIGATION
const menuButton = document.querySelector(".menu-toggle");
const navbar = document.querySelector(".navbar");

if (menuButton && navbar) {
    menuButton.addEventListener("click", () => {
        const isOpen = menuButton.getAttribute("aria-expanded") === "true";

        menuButton.setAttribute("aria-expanded", String(!isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Open navigation" : "Close navigation"
        );

        navbar.classList.toggle("open", !isOpen);
    });

    // Close menu after clicking a navigation link
    navbar.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation");
            navbar.classList.remove("open");
        });
    });
}


// SCROLL PROGRESS BAR
const progress = document.querySelector(".scroll-progress");

function updateProgress() {
    if (!progress) return;

    const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

    const percentage = scrollable > 0
        ? (window.scrollY / scrollable) * 100
        : 0;

    progress.style.width = `${percentage}%`;
}

window.addEventListener("scroll", updateProgress, {
    passive: true
});

updateProgress();


// SCROLL REVEAL ANIMATIONS
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.12
    });

    revealItems.forEach(item => {
        observer.observe(item);
    });

} else {

    revealItems.forEach(item => {
        item.classList.add("visible");
    });

}


// AUTOMATIC COPYRIGHT YEAR
const year = document.querySelector("#year");

if (year) {
    year.textContent = new Date().getFullYear();
}
