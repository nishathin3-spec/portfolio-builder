// DOM Elements
const themeToggleBtn = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;
const templateCards = document.querySelectorAll('.template-card');
const formSection = document.getElementById('step-2');
const previewSection = document.getElementById('step-3');
const templatesSection = document.getElementById('step-1');
const backToTemplatesBtn = document.getElementById('back-to-templates');
const editDetailsBtn = document.getElementById('edit-details');
const portfolioForm = document.getElementById('portfolio-form');
const addProjectBtn = document.getElementById('add-project-btn');
const projectsContainer = document.getElementById('projects-container');
const photoInput = document.getElementById('user-photo');
const photoPreview = document.getElementById('photo-preview');
const downloadPdfBtn = document.getElementById('download-pdf');
const previewContainer = document.getElementById('portfolio-preview-container');

// State
let selectedTemplate = '';
let photoBase64 = 'https://via.placeholder.com/150'; // Default
let projectCount = 0;

// Theme Initialization
const savedTheme = localStorage.getItem('theme') || 'light';
htmlElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    const icon = themeToggleBtn.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

// Template Selection
templateCards.forEach(card => {
    card.addEventListener('click', () => {
        templateCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedTemplate = card.getAttribute('data-template');
        
        // Add a slight delay for smooth transition
        setTimeout(() => {
            templatesSection.classList.add('hidden');
            formSection.classList.remove('hidden');
            loadSavedData();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 200);
    });
});

// Navigation
backToTemplatesBtn.addEventListener('click', () => {
    formSection.classList.add('hidden');
    templatesSection.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

editDetailsBtn.addEventListener('click', () => {
    previewSection.classList.add('hidden');
    formSection.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Photo Upload Preview
photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            photoBase64 = event.target.result;
            photoPreview.src = photoBase64;
            photoPreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
});

// Add Project Field dynamically
function addProjectField(project = { title: '', desc: '', link: '' }) {
    const div = document.createElement('div');
    div.className = 'project-entry';
    div.innerHTML = `
        <button type="button" class="remove-project" onclick="this.parentElement.remove()" title="Remove Project">
            <i class="fas fa-times"></i>
        </button>
        <div class="form-group">
            <label>Project Title</label>
            <input type="text" class="proj-title" required value="${project.title}" placeholder="e.g. E-commerce Website">
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea class="proj-desc" rows="2" required placeholder="A brief overview of what this project does...">${project.desc}</textarea>
        </div>
        <div class="form-group">
            <label>Link (optional)</label>
            <input type="url" class="proj-link" value="${project.link}" placeholder="https://github.com/...">
        </div>
    `;
    projectsContainer.appendChild(div);
}

addProjectBtn.addEventListener('click', () => addProjectField());

// Initialize form with one project field
addProjectField();

// Form Submit -> Generate Preview
portfolioForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Collect Projects Data
    const projects = [];
    document.querySelectorAll('.project-entry').forEach(entry => {
        projects.push({
            title: entry.querySelector('.proj-title').value,
            desc: entry.querySelector('.proj-desc').value,
            link: entry.querySelector('.proj-link').value
        });
    });

    // Collect Main Data
    const userData = {
        name: document.getElementById('user-name').value,
        about: document.getElementById('user-about').value,
        skills: document.getElementById('user-skills').value.split(',').map(s => s.trim()).filter(s => s),
        email: document.getElementById('user-email').value,
        phone: document.getElementById('user-phone').value,
        linkedin: document.getElementById('user-linkedin').value,
        github: document.getElementById('user-github').value,
        photo: photoBase64,
        projects: projects
    };

    // Save to localStorage
    localStorage.setItem('portfolioData', JSON.stringify(userData));

    // Generate Portfolio HTML
    generatePortfolio(userData, selectedTemplate);

    // Switch step
    formSection.classList.add('hidden');
    previewSection.classList.remove('hidden');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Load saved data to prefill form
function loadSavedData() {
    const saved = localStorage.getItem('portfolioData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            document.getElementById('user-name').value = data.name || '';
            document.getElementById('user-about').value = data.about || '';
            document.getElementById('user-skills').value = (data.skills || []).join(', ');
            document.getElementById('user-email').value = data.email || '';
            document.getElementById('user-phone').value = data.phone || '';
            document.getElementById('user-linkedin').value = data.linkedin || '';
            document.getElementById('user-github').value = data.github || '';
            
            if (data.photo && data.photo !== 'https://via.placeholder.com/150') {
                photoBase64 = data.photo;
                photoPreview.src = photoBase64;
                photoPreview.style.display = 'block';
            }

            if (data.projects && data.projects.length > 0) {
                projectsContainer.innerHTML = ''; // Clear defaults
                data.projects.forEach(p => addProjectField(p));
            }
        } catch(e) {
            console.error("Error parsing saved data", e);
        }
    }
}

// Portfolio Generation Logic
function generatePortfolio(data, template) {
    let html = '';
    
    // Helper formats
    const skillsHtml = data.skills.map(s => `<span>${s}</span>`).join('');
    const projectsHtml = data.projects.map(p => `
        <div class="project-card">
            <h3>${p.title}</h3>
            <p>${p.desc}</p>
            ${p.link ? `<a href="${p.link}" target="_blank">View Project <i class="fas fa-external-link-alt"></i></a>` : ''}
        </div>
    `).join('');
    
    const contactHtml = `
        ${data.email ? `<span><i class="fas fa-envelope"></i> ${data.email}</span>` : ''}
        ${data.phone ? `<span><i class="fas fa-phone"></i> ${data.phone}</span>` : ''}
        ${data.linkedin ? `<span><i class="fab fa-linkedin"></i> <a href="${data.linkedin}" target="_blank" style="color:inherit;text-decoration:none;">LinkedIn</a></span>` : ''}
        ${data.github ? `<span><i class="fab fa-github"></i> <a href="${data.github}" target="_blank" style="color:inherit;text-decoration:none;">GitHub</a></span>` : ''}
    `;

    // Render by template
    switch(template) {
        case 'modern':
            html = `
                <div class="template-wrapper tpl-modern">
                    <header>
                        <img src="${data.photo}" alt="Profile" class="profile-img">
                        <div>
                            <h1>${data.name}</h1>
                            <div class="contact-info">${contactHtml}</div>
                        </div>
                    </header>
                    <main>
                        <section>
                            <h2>About Me</h2>
                            <p>${data.about.replace(/\n/g, '<br>')}</p>
                        </section>
                        <section>
                            <h2>Technical Skills</h2>
                            <div class="skills-list">${skillsHtml}</div>
                        </section>
                        <section>
                            <h2>Selected Projects</h2>
                            <div class="projects-grid">${projectsHtml}</div>
                        </section>
                    </main>
                </div>
            `;
            break;
            
        case 'minimal':
            html = `
                <div class="template-wrapper tpl-minimal">
                    <header>
                        <img src="${data.photo}" alt="Profile" class="profile-img">
                        <h1>${data.name}</h1>
                        <div class="contact-sub">
                            ${data.email ? data.email : ''} ${data.phone ? '| ' + data.phone : ''}
                        </div>
                    </header>
                    <main>
                        <section>
                            <h2>About</h2>
                            <p>${data.about.replace(/\n/g, '<br>')}</p>
                        </section>
                        <section>
                            <h2>Skills</h2>
                            <div class="skills-list">${skillsHtml}</div>
                        </section>
                        <section>
                            <h2>Projects</h2>
                            <div>${projectsHtml}</div>
                        </section>
                    </main>
                </div>
            `;
            break;

        case 'dark':
            html = `
                <div class="template-wrapper tpl-dark">
                    <header>
                        <img src="${data.photo}" alt="Profile" class="profile-img">
                        <div>
                            <h1>${data.name}</h1>
                            <div style="margin-top:1.5rem; display:flex; gap:1.5rem; flex-wrap:wrap; color:#aaa;">${contactHtml}</div>
                        </div>
                    </header>
                    <main>
                        <section style="margin-bottom: 3rem;">
                            <h2>About</h2>
                            <p style="color:#bbb;">${data.about.replace(/\n/g, '<br>')}</p>
                        </section>
                        <section style="margin-bottom: 3rem;">
                            <h2>Skills</h2>
                            <div class="skills-list" style="display:flex; gap:0.8rem; flex-wrap:wrap;">${skillsHtml}</div>
                        </section>
                        <section>
                            <h2>Projects</h2>
                            <div class="projects-grid">${projectsHtml}</div>
                        </section>
                    </main>
                </div>
            `;
            break;

        case 'colorful':
            html = `
                <div class="template-wrapper tpl-colorful">
                    <div class="content">
                        <header>
                            <img src="${data.photo}" alt="Profile" class="profile-img">
                            <h1 style="margin-top:1.5rem;">${data.name}</h1>
                            <div style="color:#fff; margin-top:1rem; display:flex; justify-content:center; gap:1.5rem; flex-wrap:wrap;">${contactHtml}</div>
                        </header>
                        <main style="padding: 0 1rem;">
                            <section style="margin-bottom: 3rem;">
                                <h2>About Me</h2>
                                <p style="font-size:1.1rem;">${data.about.replace(/\n/g, '<br>')}</p>
                            </section>
                            <section style="margin-bottom: 3rem;">
                                <h2>Expertise</h2>
                                <div class="skills-list" style="display:flex; gap:0.8rem; flex-wrap:wrap; margin-top:1.5rem;">${skillsHtml}</div>
                            </section>
                            <section>
                                <h2>My Work</h2>
                                <div style="margin-top:1.5rem;">${projectsHtml}</div>
                            </section>
                        </main>
                    </div>
                </div>
            `;
            break;

        case 'professional':
            html = `
                <div class="template-wrapper tpl-professional">
                    <aside class="sidebar">
                        <img src="${data.photo}" alt="Profile" class="profile-img">
                        <h1>${data.name}</h1>
                        <div class="contact-info">
                            ${data.email ? `<p><i class="fas fa-envelope"></i> ${data.email}</p>` : ''}
                            ${data.phone ? `<p><i class="fas fa-phone"></i> ${data.phone}</p>` : ''}
                            ${data.linkedin ? `<p><i class="fab fa-linkedin"></i> <a href="${data.linkedin}" style="color:white;text-decoration:none;">LinkedIn</a></p>` : ''}
                            ${data.github ? `<p><i class="fab fa-github"></i> <a href="${data.github}" style="color:white;text-decoration:none;">GitHub</a></p>` : ''}
                        </div>
                    </aside>
                    <main class="main-content">
                        <section style="margin-bottom: 3rem;">
                            <h2>Professional Summary</h2>
                            <p style="margin-top: 1.5rem; font-size:1.05rem;">${data.about.replace(/\n/g, '<br>')}</p>
                        </section>
                        <section style="margin-bottom: 3rem;">
                            <h2>Core Competencies</h2>
                            <div class="skills-list" style="display:flex; gap:0.8rem; flex-wrap:wrap; margin-top:1.5rem;">${skillsHtml}</div>
                        </section>
                        <section>
                            <h2>Key Projects</h2>
                            <div style="margin-top:1.5rem;">${projectsHtml}</div>
                        </section>
                    </main>
                </div>
            `;
            break;
    }

    previewContainer.innerHTML = html;
}

// Download PDF
downloadPdfBtn.addEventListener('click', () => {
    const element = previewContainer.querySelector('.template-wrapper');
    
    // Hide icons that might mess up PDF formatting or use simple shapes
    const opt = {
        margin:       0,
        filename:     `${document.getElementById('user-name').value.replace(/\s+/g, '_')}_Portfolio.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    
    // Show loading state
    const originalText = downloadPdfBtn.innerHTML;
    downloadPdfBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
    downloadPdfBtn.disabled = true;
    
    html2pdf().set(opt).from(element).save().then(() => {
        downloadPdfBtn.innerHTML = originalText;
        downloadPdfBtn.disabled = false;
    }).catch(err => {
        console.error("PDF generation error: ", err);
        downloadPdfBtn.innerHTML = originalText;
        downloadPdfBtn.disabled = false;
        alert("An error occurred while generating the PDF.");
    });
});
