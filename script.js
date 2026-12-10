
/* =========================================
   PERSONAL PORTFOLIO BUILDER
========================================= */

const form = document.getElementById("portfolioForm");

const livePreview = document.getElementById("livePreview");
const generatedPortfolio = document.getElementById("generatedPortfolio");

const previewContent = document.querySelector(".preview-content");
const generatedContent = document.querySelector(".generated-content");

let currentPortfolioData = null;
let previewTimer = null;

/* =========================================
   HELPER FUNCTIONS
========================================= */

function getValue(id) {
    return document.getElementById(id).value.trim();
}

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function safeURL(value = "") {
    try {
        const url = new URL(value);

        if (url.protocol === "http:" || url.protocol === "https:") {
            return url.href;
        }
    } catch (error) {
        return "";
    }

    return "";
}

function readImage(file) {

    return new Promise(resolve => {

        if (!file) {
            resolve("");
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file.");
            resolve("");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve("");

        reader.readAsDataURL(file);
    });
}

async function readInputImage(input) {

    if (!input || !input.files || !input.files[0]) {
        return "";
    }

    return await readImage(input.files[0]);
}

/* =========================================
   DYNAMIC PROJECT AND CERTIFICATE FIELDS
========================================= */

const projectFields = document.getElementById("projectFields");
const certificateFields = document.getElementById("certificateFields");

// ADD PROJECT

document.getElementById("addProject").addEventListener("click", () => {

    const project = document.createElement("div");

    project.className = "dynamic-entry project-entry";

    project.innerHTML = `
        <label>Project Name</label>
        <input type="text" class="project-name" placeholder="Project name">

        <label>Description</label>
        <textarea class="project-description"
            placeholder="Describe your project"></textarea>

        <label>Technologies Used</label>
        <input type="text" class="project-technologies"
            placeholder="HTML, CSS, JavaScript">

        <label>Project Screenshot</label>
        <input type="file" class="project-image" accept="image/*">

        <label>Project Link</label>
        <input type="url" class="project-link" placeholder="https://...">

        <button type="button" class="remove-entry-btn">
            Remove Project
        </button>
    `;

    projectFields.appendChild(project);
});

// ADD CERTIFICATE

document.getElementById("addCertificate").addEventListener("click", () => {

    const certificate = document.createElement("div");

    certificate.className = "dynamic-entry certificate-entry";

    certificate.innerHTML = `
        <label>Certificate Name</label>
        <input type="text" class="certificate-name"
            placeholder="Certificate title">

        <label>Issuing Organization</label>
        <input type="text" class="certificate-issuer"
            placeholder="Organization name">

        <label>Year</label>
        <input type="text" class="certificate-year" placeholder="2026">

        <label>Certificate Image</label>
        <input type="file" class="certificate-image" accept="image/*">

        <label>Certificate Link</label>
        <input type="url" class="certificate-link" placeholder="https://...">

        <button type="button" class="remove-entry-btn">
            Remove Certificate
        </button>
    `;

    certificateFields.appendChild(certificate);
});

// REMOVE PROJECT OR CERTIFICATE

document.addEventListener("click", event => {

    if (event.target.classList.contains("remove-entry-btn")) {

        const entry = event.target.closest(".dynamic-entry");
        const parent = entry.parentElement;

        const entries = parent.querySelectorAll(".dynamic-entry");

        if (entries.length === 1) {
            alert("Keep at least one entry. You can leave it empty.");
            return;
        }

        entry.remove();

        updatePreview();
    }
});

/* =========================================
   COLLECT PROJECT DETAILS
========================================= */

async function collectProjects() {

    const entries = document.querySelectorAll(".project-entry");

    const projects = [];

    for (const entry of entries) {

        const name = entry.querySelector(".project-name").value.trim();

        const description =
            entry.querySelector(".project-description").value.trim();

        const technologies =
            entry.querySelector(".project-technologies").value.trim();

        const link = entry.querySelector(".project-link").value.trim();

        const image = await readInputImage(
            entry.querySelector(".project-image")
        );

        if (name || description || technologies || link || image) {

            projects.push({
                name,
                description,
                technologies,
                link,
                image
            });
        }
    }

    return projects;
}

/* =========================================
   COLLECT CERTIFICATE DETAILS
========================================= */

async function collectCertificates() {

    const entries = document.querySelectorAll(".certificate-entry");

    const certificates = [];

    for (const entry of entries) {

        const name =
            entry.querySelector(".certificate-name").value.trim();

        const issuer =
            entry.querySelector(".certificate-issuer").value.trim();

        const year =
            entry.querySelector(".certificate-year").value.trim();

        const link =
            entry.querySelector(".certificate-link").value.trim();

        const image = await readInputImage(
            entry.querySelector(".certificate-image")
        );

        if (name || issuer || year || link || image) {

            certificates.push({
                name,
                issuer,
                year,
                link,
                image
            });
        }
    }

    return certificates;
}

/* =========================================
   COLLECT ALL PORTFOLIO INFORMATION
========================================= */

async function collectPortfolioData() {

    const photo = await readInputImage(
        document.getElementById("photo")
    );

    const projects = await collectProjects();

    const certificates = await collectCertificates();

    const skills = getValue("userSkills")
        .split(",")
        .map(skill => skill.trim())
        .filter(Boolean);

    return {

        name: getValue("name"),
        profession: getValue("profession"),
        photo,

        about: getValue("aboutMe"),

        college: getValue("college"),
        degree: getValue("degree"),
        graduation: getValue("graduation"),

        skills,
        projects,
        certificates,

        theme: getValue("themeSelect") || "pink",

        template: getValue("templateSelect") || "elegant",

        email: getValue("email"),
        linkedin: getValue("linkedin"),
        github: getValue("github")
    };
}

/* =========================================
   SET PORTFOLIO THEME AND TEMPLATE
========================================= */

function setTheme(element, theme, layout) {

    const themes = [
        "theme-blue",
        "theme-dark",
        "theme-minimal"
    ];

    const layouts = [
        "layout-elegant",
        "layout-professional",
        "layout-developer",
        "layout-minimal",
        "layout-creative",
        "layout-glass"
    ];

    themes.forEach(className => {
        element.classList.remove(className);
    });

    layouts.forEach(className => {
        element.classList.remove(className);
    });

    element.classList.add(`theme-${theme}`);
    element.classList.add(`layout-${layout}`);
}

/* =========================================
   PROJECT CARDS
========================================= */

function createProjectCards(projects) {

    if (!projects.length) {
        return `<p>No projects added yet.</p>`;
    }

    return projects.map(project => {

        const imageHTML = project.image
            ? `<img src="${project.image}" alt="${escapeHTML(project.name)}">`
            : "";

        const link = safeURL(project.link);

        const linkHTML = link
            ? `<a href="${escapeHTML(link)}" target="_blank"
                rel="noopener noreferrer">View Project ↗</a>`
            : "";

        return `
            <article class="portfolio-item-card">

                ${imageHTML}

                <h4>${escapeHTML(project.name || "Untitled Project")}</h4>

                <p>${escapeHTML(project.description || "")}</p>

                <p>
                    <strong>Technologies:</strong>
                    ${escapeHTML(project.technologies || "Not specified")}
                </p>

                ${linkHTML}

            </article>
        `;

    }).join("");
}

/* =========================================
   CERTIFICATE CARDS
========================================= */

function createCertificateCards(certificates) {

    if (!certificates.length) {
        return `<p>No certificates added yet.</p>`;
    }

    return certificates.map(certificate => {

        const imageHTML = certificate.image
            ? `<img src="${certificate.image}"
                alt="${escapeHTML(certificate.name)}">`
            : "";

        const link = safeURL(certificate.link);

        const linkHTML = link
            ? `<a href="${escapeHTML(link)}" target="_blank"
                rel="noopener noreferrer">View Certificate ↗</a>`
            : "";

        return `
            <article class="portfolio-item-card">

                ${imageHTML}

                <h4>${escapeHTML(certificate.name || "Certificate")}</h4>

                <p>
                    <strong>Issued by:</strong>
                    ${escapeHTML(certificate.issuer || "Not specified")}
                </p>

                <p>
                    <strong>Year:</strong>
                    ${escapeHTML(certificate.year || "Not specified")}
                </p>

                ${linkHTML}

            </article>
        `;

    }).join("");
}

/* =========================================
   CONTACT LINKS
========================================= */

function createContactLinks(data) {

    let links = "";

    if (data.email) {

        const email = data.email.replace(/[<>"']/g, "");

        links += `
            <a href="mailto:${escapeHTML(email)}">
                Email Me ↗
            </a>
        `;
    }

    const linkedin = safeURL(data.linkedin);

    if (linkedin) {

        links += `
            <a href="${escapeHTML(linkedin)}"
                target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
            </a>
        `;
    }

    const github = safeURL(data.github);

    if (github) {

        links += `
            <a href="${escapeHTML(github)}"
                target="_blank" rel="noopener noreferrer">
                GitHub ↗
            </a>
        `;
    }

    return links || "<p>Contact details not added.</p>";
}

/* =========================================
   CREATE PORTFOLIO SLIDES
========================================= */

function createPortfolioSlides(data) {

    const photoHTML = data.photo
        ? `<img class="generated-photo"
            src="${data.photo}" alt="Profile photo">`
        : `<div class="generated-photo-placeholder">✦</div>`;

    const skillsHTML = data.skills.length
        ? data.skills.map(skill =>
            `<span>${escapeHTML(skill)}</span>`
        ).join("")
        : "<span>Skills not added</span>";

    return `

        <article class="portfolio-slide intro-slide">

            <span class="slide-label">WELCOME TO MY PORTFOLIO</span>

            ${photoHTML}

            <h1>${escapeHTML(data.name)}</h1>

            <h2>${escapeHTML(data.profession)}</h2>

            <p>
                Welcome to my personal portfolio.
                Explore my skills, projects and achievements.
            </p>

        </article>

        <article class="portfolio-slide">

            <span class="slide-label">GET TO KNOW ME</span>

            <h3>About Me</h3>

            <p>${escapeHTML(data.about)}</p>

        </article>

        <article class="portfolio-slide">

            <span class="slide-label">MY ACADEMIC JOURNEY</span>

            <h3>Education</h3>

            <h2>${escapeHTML(data.degree || "Education")}</h2>

            <p>${escapeHTML(data.college || "Institution not specified")}</p>

            <p>
                Graduation:
                ${escapeHTML(data.graduation || "Not specified")}
            </p>

        </article>

        <article class="portfolio-slide">

            <span class="slide-label">WHAT I WORK WITH</span>

            <h3>My Skills</h3>

            <div class="generated-skills">
                ${skillsHTML}
            </div>

        </article>

        <article class="portfolio-slide">

            <span class="slide-label">THINGS I HAVE BUILT</span>

            <h3>My Projects</h3>

            <div class="portfolio-card-row">
                ${createProjectCards(data.projects)}
            </div>

        </article>

        <article class="portfolio-slide">

            <span class="slide-label">LEARNING AND ACHIEVEMENTS</span>

            <h3>Certifications</h3>

            <div class="portfolio-card-row">
                ${createCertificateCards(data.certificates)}
            </div>

        </article>

        <article class="portfolio-slide">

            <span class="slide-label">LET'S CONNECT</span>

            <h3>Contact Me</h3>

            <p>
                Thank you for visiting my portfolio.
                Feel free to connect with me.
            </p>

            <div class="contact-links">
                ${createContactLinks(data)}
            </div>

        </article>

    `;
}

/* =========================================
   CREATE PORTFOLIO VIEW
========================================= */

function createPortfolioView(data) {

    return `

        <div class="portfolio-slider">

            <div class="portfolio-track">

                ${createPortfolioSlides(data)}

            </div>

        </div>

        <div class="slide-progress">
            <div class="slide-progress-fill"></div>
        </div>

        <div class="portfolio-navigation">

            <button type="button"
                class="slide-nav-btn previous-slide">
                ← Previous
            </button>

            <span class="slide-status">
                Slide 1 of 7
            </span>

            <button type="button"
                class="slide-nav-btn next-slide">
                Next →
            </button>

        </div>

        <p class="portfolio-footer">
            Designed with care by ${escapeHTML(data.name)}
        </p>

    `;
}

/* =========================================
   HORIZONTAL SLIDER - FIXED NAVIGATION
========================================= */

function initializeSlider(container) {

    const track = container.querySelector(".portfolio-track");

    const slides = container.querySelectorAll(".portfolio-slide");

    const previousButton = container.querySelector(".previous-slide");

    const nextButton = container.querySelector(".next-slide");

    const status = container.querySelector(".slide-status");

    const progress = container.querySelector(".slide-progress-fill");

    if (!track || !slides.length || !previousButton || !nextButton) {
        return;
    }

    let currentIndex = 0;

    const totalSlides = slides.length;

    // UPDATE SLIDER

    function updateSlider() {

        track.style.transform =
            `translateX(-${currentIndex * 100}%)`;

        status.textContent =
            `Slide ${currentIndex + 1} of ${totalSlides}`;

        progress.style.width =
            `${((currentIndex + 1) / totalSlides) * 100}%`;

        previousButton.disabled = currentIndex === 0;

        nextButton.disabled = currentIndex === totalSlides - 1;
    }

    // NEXT BUTTON

    nextButton.onclick = function (event) {

        event.preventDefault();

        if (currentIndex < totalSlides - 1) {

            currentIndex++;

            updateSlider();
        }
    };

    // PREVIOUS BUTTON

    previousButton.onclick = function (event) {

        event.preventDefault();

        if (currentIndex > 0) {

            currentIndex--;

            updateSlider();
        }
    };

    // TOUCH SWIPE SUPPORT

    let startX = 0;

    const slider = container.querySelector(".portfolio-slider");

    if (slider) {

        slider.addEventListener("touchstart", event => {

            startX = event.changedTouches[0].screenX;

        }, { passive: true });

        slider.addEventListener("touchend", event => {

            const endX = event.changedTouches[0].screenX;

            const difference = startX - endX;

            if (Math.abs(difference) > 50) {

                if (difference > 0 && currentIndex < totalSlides - 1) {

                    currentIndex++;

                } else if (difference < 0 && currentIndex > 0) {

                    currentIndex--;
                }

                updateSlider();
            }

        }, { passive: true });
    }

    updateSlider();
}

/* =========================================
   RENDER LIVE PREVIEW
========================================= */

function renderPreview(data) {

    previewContent.innerHTML = createPortfolioView(data);

    setTheme(livePreview, data.theme, data.template);

    livePreview.hidden = false;

    initializeSlider(previewContent);
}

/* =========================================
   LIVE PREVIEW UPDATE
========================================= */

function updatePreview() {

    clearTimeout(previewTimer);

    previewTimer = setTimeout(async () => {

        if (livePreview.hidden) return;

        const data = await collectPortfolioData();

        renderPreview(data);

    }, 500);
}

form.addEventListener("input", event => {

    if (event.target.type === "file") return;

    updatePreview();

});

form.addEventListener("change", updatePreview);

/* =========================================
   PREVIEW BUTTON
========================================= */

document.getElementById("previewButton").addEventListener("click", async () => {

    if (!form.reportValidity()) return;

    const button = document.getElementById("previewButton");

    button.disabled = true;

    button.textContent = "Preparing Preview...";

    try {

        const data = await collectPortfolioData();

        currentPortfolioData = data;

        renderPreview(data);

        livePreview.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error(error);

        alert("Unable to create preview. Please try again.");

    } finally {

        button.disabled = false;

        button.textContent = "Live Preview";
    }
});

/* =========================================
   EDIT FROM PREVIEW
========================================= */

document.getElementById("editFromPreview").addEventListener("click", () => {

    livePreview.hidden = true;

    document.getElementById("create").scrollIntoView({
        behavior: "smooth"
    });

});

/* =========================================
   GENERATE PORTFOLIO
========================================= */

async function generatePortfolio() {

    if (!form.reportValidity()) return;

    const data = await collectPortfolioData();

    currentPortfolioData = data;

    generatedContent.innerHTML = createPortfolioView(data);

    setTheme(generatedPortfolio, data.theme, data.template);

    generatedPortfolio.hidden = false;

    livePreview.hidden = true;

    initializeSlider(generatedContent);

    generatedPortfolio.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

form.addEventListener("submit", async event => {

    event.preventDefault();

    const button = form.querySelector(".generate-btn");

    button.disabled = true;

    button.textContent = "Generating...";

    try {

        await generatePortfolio();

    } catch (error) {

        console.error(error);

        alert("Something went wrong. Please try again.");

    } finally {

        button.disabled = false;

        button.textContent = "Generate Portfolio ↗";
    }
});

document.getElementById("generateFromPreview").addEventListener("click", async () => {

    await generatePortfolio();

});

/* =========================================
   EDIT GENERATED PORTFOLIO
========================================= */

document.getElementById("editPortfolio").addEventListener("click", () => {

    generatedPortfolio.hidden = true;

    document.getElementById("create").scrollIntoView({
        behavior: "smooth"
    });

});

/* =========================================
   DOWNLOAD PORTFOLIO CSS
========================================= */

function getExportCSS() {

    return `
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'DM Sans', sans-serif;
            padding: 45px 5%;
            background: var(--bg);
            color: var(--text);
            overflow-x: hidden;
        }

        :root {
            --bg: linear-gradient(120deg,#fff4f1,#fcecf2,#fff7ed);
            --card: rgba(255,255,255,.85);
            --text: #29242a;
            --muted: #766b70;
            --accent: #bd806e;
            --soft: #fff0f3;
            --border: rgba(255,255,255,.9);
        }

        .portfolio-export.theme-blue {
            --bg: linear-gradient(120deg,#eaf4ff,#e6edff,#e8f8ff);
            --text: #172d4d;
            --muted: #62758f;
            --accent: #477bb9;
            --soft: #e8f2ff;
        }

        .portfolio-export.theme-dark {
            --bg: linear-gradient(120deg,#171821,#252334,#202b39);
            --card: rgba(42,43,58,.95);
            --text: #f6f1f5;
            --muted: #c2bdca;
            --accent: #e5a5c4;
            --soft: #49364c;
            --border: rgba(255,255,255,.12);
        }

        .portfolio-export.theme-minimal,
        .portfolio-export.layout-minimal {
            --bg: #f7f7f5;
            --card: #fff;
            --text: #242424;
            --muted: #707070;
            --accent: #555;
            --soft: #eee;
            --border: #e5e5e5;
        }

        .portfolio-export.layout-developer {
            --bg: linear-gradient(135deg,#10151e,#172333,#10151e);
            --card: rgba(20,30,43,.95);
            --text: #e6edf3;
            --muted: #a6b3c2;
            --accent: #57d6b5;
            --soft: #1c3c3b;
            --border: rgba(87,214,181,.2);
        }

        .portfolio-export.layout-glass {
            --bg: linear-gradient(135deg,#b8a4df,#e5b7c9,#9ecbd1);
            --card: rgba(255,255,255,.3);
            --text: #282238;
            --muted: #514b61;
            --accent: #654d8b;
            --soft: rgba(255,255,255,.4);
            --border: rgba(255,255,255,.6);
        }

        .portfolio-slider {
            max-width: 1100px;
            margin: auto;
            overflow: hidden;
            border-radius: 28px;
        }

        .portfolio-track {
            display: flex;
            transition: transform .6s ease;
        }

        .portfolio-slide {
            flex: 0 0 100%;
            min-height: 480px;
            padding: 55px 35px;
            border-radius: 28px;
            border: 1px solid var(--border);
            background: var(--card);
            color: var(--text);
            box-shadow: 0 20px 60px rgba(0,0,0,.08);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            backdrop-filter: blur(15px);
        }

        .portfolio-slide h1 {
            font: 50px 'Playfair Display',serif;
            margin: 20px 0;
        }

        .portfolio-slide h2,
        .portfolio-slide h3 {
            color: var(--accent);
            margin: 12px 0;
        }

        .portfolio-slide h3 {
            font: 32px 'Playfair Display',serif;
            margin-bottom: 20px;
        }

        .portfolio-slide p {
            color: var(--muted);
            max-width: 700px;
            line-height: 1.9;
            margin: 8px auto;
            overflow-wrap: anywhere;
        }

        .slide-label {
            color: var(--accent);
            font-size: 11px;
            letter-spacing: 2px;
        }

        .generated-photo {
            width: 165px;
            height: 165px;
            border-radius: 50%;
            object-fit: cover;
            border: 7px solid var(--border);
        }

        .generated-skills,
        .contact-links {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 13px;
            margin-top: 20px;
        }

        .generated-skills span,
        .contact-links a,
        .portfolio-slide a {
            background: var(--soft);
            color: var(--accent);
            border-radius: 30px;
            padding: 12px 20px;
            text-decoration: none;
        }

        .portfolio-card-row {
            width: 100%;
            display: flex;
            gap: 18px;
            overflow-x: auto;
            padding: 15px 5px 25px;
        }

        .portfolio-item-card {
            flex: 0 0 260px;
            padding: 20px;
            border-radius: 20px;
            background: var(--card);
            border: 1px solid var(--border);
            text-align: left;
            overflow-wrap: anywhere;
        }

        .portfolio-item-card h4 {
            color: var(--accent);
            font: 21px 'Playfair Display',serif;
            margin-bottom: 10px;
        }

        .portfolio-item-card p {
            font-size: 13px;
            margin: 7px 0;
        }

        .portfolio-item-card img {
            width: 100%;
            height: 150px;
            object-fit: cover;
            border-radius: 12px;
            margin-bottom: 12px;
        }

        .portfolio-navigation {
            max-width: 850px;
            margin: 25px auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
        }

        .slide-nav-btn {
            padding: 13px 22px;
            border: 0;
            border-radius: 30px;
            background: var(--text);
            color: white;
            cursor: pointer;
        }

        .slide-nav-btn:disabled {
            opacity: .35;
            cursor: not-allowed;
        }

        .slide-status {
            color: var(--accent);
            font-size: 13px;
        }

        .slide-progress {
            height: 5px;
            max-width: 850px;
            margin: 20px auto;
            background: var(--soft);
            border-radius: 20px;
            overflow: hidden;
        }

        .slide-progress-fill {
            height: 100%;
            background: var(--accent);
            transition: width .4s ease;
        }

        .portfolio-footer {
            text-align: center;
            color: var(--muted);
            margin: 30px;
        }

        .layout-professional .portfolio-slide {
            border-radius: 12px;
            border-top: 5px solid var(--accent);
            align-items: flex-start;
            text-align: left;
        }

        .layout-professional .portfolio-slide p {
            margin-left: 0;
        }

        .layout-professional .generated-skills {
            justify-content: flex-start;
        }

        .layout-developer .portfolio-slide {
            border-radius: 12px;
            align-items: flex-start;
            text-align: left;
        }

        .layout-developer .portfolio-slide h1,
        .layout-developer .portfolio-slide h3 {
            font-family: monospace;
        }

        .layout-minimal .portfolio-slide {
            border-radius: 0;
            box-shadow: none;
            border: none;
            border-bottom: 1px solid var(--border);
        }

        .layout-creative .portfolio-slide {
            border-radius: 50px 15px;
        }

        .layout-glass .portfolio-slide {
            border-radius: 30px;
            backdrop-filter: blur(25px);
        }

        @media(max-width:600px) {

            body {
                padding: 20px 4%;
            }

            .portfolio-slide {
                min-height: 430px;
                padding: 35px 18px;
            }

            .portfolio-slide h1 {
                font-size: 35px;
            }

            .portfolio-navigation {
                gap: 5px;
            }

            .slide-nav-btn {
                padding: 11px;
                font-size: 12px;
            }
        }

        @media(prefers-reduced-motion:reduce) {

            *,*::before,*::after {
                animation-duration:.01ms !important;
                transition-duration:.01ms !important;
            }
        }
    `;
}

/* =========================================
   DOWNLOAD PORTFOLIO
========================================= */

function downloadPortfolio() {

    if (!currentPortfolioData) {

        alert("Please generate your portfolio first.");

        return;
    }

    const data = currentPortfolioData;

    const exportHTML = `
<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>${escapeHTML(data.name)} | Portfolio</title>

<style>
${getExportCSS()}
</style>

</head>

<body>

<div class="portfolio-export theme-${escapeHTML(data.theme)} layout-${escapeHTML(data.template)}">

${createPortfolioView(data)}

</div>

<script>

(function () {

    const container = document.querySelector(".portfolio-export");

    const track = container.querySelector(".portfolio-track");

    const slides = container.querySelectorAll(".portfolio-slide");

    const previous = container.querySelector(".previous-slide");

    const next = container.querySelector(".next-slide");

    const status = container.querySelector(".slide-status");

    const progress = container.querySelector(".slide-progress-fill");

    let index = 0;

    function update() {

        track.style.transform =
            "translateX(-" + (index * 100) + "%)";

        status.textContent =
            "Slide " + (index + 1) + " of " + slides.length;

        progress.style.width =
            ((index + 1) / slides.length * 100) + "%";

        previous.disabled = index === 0;

        next.disabled = index === slides.length - 1;
    }

    next.onclick = function (event) {

        event.preventDefault();

        if (index < slides.length - 1) {

            index++;

            update();
        }
    };

    previous.onclick = function (event) {

        event.preventDefault();

        if (index > 0) {

            index--;

            update();
        }
    };

    // MOBILE SWIPE

    let startX = 0;

    const slider = container.querySelector(".portfolio-slider");

    slider.addEventListener("touchstart", function (event) {

        startX = event.changedTouches[0].screenX;

    }, { passive: true });

    slider.addEventListener("touchend", function (event) {

        const difference =
            startX - event.changedTouches[0].screenX;

        if (Math.abs(difference) > 50) {

            if (difference > 0 && index < slides.length - 1) {
                index++;
            }

            else if (difference < 0 && index > 0) {
                index--;
            }

            update();
        }

    }, { passive: true });

    update();

})();

<\/script>

</body>
</html>
    `;

    const blob = new Blob(
        [exportHTML],
        { type: "text/html;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        (data.name || "my") + "-portfolio.html";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);
}

document.getElementById("downloadPortfolio").addEventListener(
    "click",
    downloadPortfolio
);

/* =========================================
   END OF PORTFOLIO BUILDER
========================================= */
