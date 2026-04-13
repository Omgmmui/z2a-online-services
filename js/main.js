document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initMobileMenu();
    initServicesFilter();
    initContactForm();
    initAuthForms();
    initAdminDashboard();
    initApplyForm();
    initScrollEffects();
});

function initNavigation() {
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
}

function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    
    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
        });
        
        document.addEventListener('click', (e) => {
            if (!menuToggle.contains(e.target) && !mobileNav.contains(e.target)) {
                mobileNav.classList.remove('active');
            }
        });
    }
}

async function initServicesFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const serviceCards = document.querySelectorAll('.service-card-filter');
    
    if (filterBtns.length > 0 && serviceCards.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                
                serviceCards.forEach(card => {
                    if (filter === 'all' || card.dataset.category === filter) {
                        card.style.display = 'block';
                        card.style.animation = 'fadeInUp 0.5s ease';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }
}

async function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="loading"></span> Processing...';
            submitBtn.disabled = true;
            
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());
            
            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showToast('success', 'Message Sent!', result.message);
                    contactForm.reset();
                } else {
                    showToast('error', 'Error', result.message || 'Failed to send message');
                }
            } catch (error) {
                showToast('error', 'Error', 'Something went wrong. Please try again.');
            }
            
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    }
}

function initAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authTabs = document.querySelectorAll('.auth-tab');
    
    if (authTabs.length > 0) {
        authTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                authTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const form = tab.dataset.form;
                if (form === 'login' && loginForm) {
                    loginForm.style.display = 'block';
                    if (registerForm) registerForm.style.display = 'none';
                } else if (form === 'register' && registerForm) {
                    registerForm.style.display = 'block';
                    if (loginForm) loginForm.style.display = 'none';
                }
            });
        });
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = loginForm.querySelector('.btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="loading"></span> Logging in...';
            submitBtn.disabled = true;
            
            const formData = new FormData(loginForm);
            const data = Object.fromEntries(formData.entries());
            
            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showToast('success', 'Welcome Back!', 'Login successful!');
                    setTimeout(() => {
                        window.location.href = result.redirect;
                    }, 1000);
                } else {
                    showToast('error', 'Login Failed', result.message);
                }
            } catch (error) {
                showToast('error', 'Error', 'Login failed. Please try again.');
            }
            
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = registerForm.querySelector('.btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="loading"></span> Creating Account...';
            submitBtn.disabled = true;
            
            const formData = new FormData(registerForm);
            const data = Object.fromEntries(formData.entries());
            
            try {
                const response = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showToast('success', 'Account Created!', result.message);
                    setTimeout(() => {
                        document.querySelector('[data-form="login"]').click();
                    }, 1500);
                } else {
                    showToast('error', 'Registration Failed', result.message);
                }
            } catch (error) {
                showToast('error', 'Error', 'Registration failed. Please try again.');
            }
            
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    }
}

async function initAdminDashboard() {
    const requestsTable = document.querySelector('.requests-table');
    
    if (requestsTable) {
        await loadRequests();
    }
}

async function loadRequests() {
    try {
        const response = await fetch('/api/requests');
        const requests = await response.json();
        
        renderRequests(requests);
        updateStats(requests);
    } catch (error) {
        console.error('Failed to load requests:', error);
    }
}

function renderRequests(requests) {
    const tableBody = document.querySelector('.requests-table tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = requests.map(req => `
        <tr>
            <td>#${req.id}</td>
            <td>${req.name}</td>
            <td>${req.serviceType}</td>
            <td>${req.email}</td>
            <td>${req.phone}</td>
            <td>₹${req.amount || 'N/A'}</td>
            <td>
                <span class="status-badge ${req.status.toLowerCase()}">${req.status}</span>
            </td>
            <td>${req.date}</td>
            <td class="action-btns">
                ${req.status === 'Pending' ? `
                    <button class="action-btn approve" onclick="updateStatus(${req.id}, 'Approved')">Approve</button>
                    <button class="action-btn reject" onclick="updateStatus(${req.id}, 'Rejected')">Reject</button>
                ` : '-'}
            </td>
        </tr>
    `).join('');
}

function updateStats(requests) {
    const total = requests.length;
    const pending = requests.filter(r => r.status === 'Pending').length;
    const approved = requests.filter(r => r.status === 'Approved').length;
    const rejected = requests.filter(r => r.status === 'Rejected').length;
    
    const statElements = document.querySelectorAll('.admin-stat-card h3');
    if (statElements.length >= 4) {
        statElements[0].textContent = total;
        statElements[1].textContent = pending;
        statElements[2].textContent = approved;
        statElements[3].textContent = rejected;
    }
}

async function updateStatus(id, status) {
    try {
        const response = await fetch(`/api/requests/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('success', 'Status Updated', `Request #${id} has been ${status.toLowerCase()}.`);
            await loadRequests();
        } else {
            showToast('error', 'Error', result.message);
        }
    } catch (error) {
        showToast('error', 'Error', 'Failed to update status.');
    }
}

async function initApplyForm() {
    const applyForm = document.getElementById('applyForm');
    
    if (applyForm) {
        const urlParams = new URLSearchParams(window.location.search);
        const service = urlParams.get('service');
        
        if (service) {
            document.getElementById('serviceName').value = service;
        }
        
        applyForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = applyForm.querySelector('.btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="loading"></span> Processing Payment...';
            submitBtn.disabled = true;
            
            const formData = new FormData(applyForm);
            const data = Object.fromEntries(formData.entries());
            
            const amount = data.amount || 0;
            
            if (amount > 0) {
                try {
                    const paymentResponse = await fetch('/api/payment', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ amount, serviceType: data.serviceType })
                    });
                    
                    const paymentResult = await paymentResponse.json();
                    
                    if (paymentResult.success) {
                        const requestResponse = await fetch('/api/requests', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data)
                        });
                        
                        const requestResult = await requestResponse.json();
                        
                        if (requestResult.success) {
                            showToast('success', 'Application Submitted!', 'Your request has been submitted successfully.');
                            setTimeout(() => {
                                window.location.href = '/services';
                            }, 2000);
                        }
                    }
                } catch (error) {
                    showToast('error', 'Error', 'Payment failed. Please try again.');
                }
            } else {
                try {
                    const response = await fetch('/api/requests', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        showToast('success', 'Application Submitted!', 'Your request has been submitted successfully.');
                        setTimeout(() => {
                            window.location.href = '/services';
                        }, 2000);
                    }
                } catch (error) {
                    showToast('error', 'Error', 'Failed to submit application.');
                }
            }
            
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    }
}

function initScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.service-card, .testimonial-card, .contact-card').forEach(el => {
        observer.observe(el);
    });
}

function showToast(type, title, message) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✓' : '✕'}</span>
        <div>
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function navigateTo(service) {
    window.location.href = `/apply.html?service=${encodeURIComponent(service)}`;
}

window.updateStatus = updateStatus;
window.navigateTo = navigateTo;