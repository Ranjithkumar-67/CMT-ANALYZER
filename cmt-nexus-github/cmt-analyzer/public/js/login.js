// Login functionality

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('errorMessage');

    // Add entrance animations
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-out';
        document.body.style.opacity = '1';
    }, 100);

    // Check if already logged in
    checkSession();

    // Handle form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleLogin();
    });

    // Add floating label effect
    [usernameInput, passwordInput].forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.querySelector('label').style.transform = 'translateY(-2px)';
            input.parentElement.querySelector('label').style.fontSize = '13px';
        });
        
        input.addEventListener('blur', () => {
            if (!input.value) {
                input.parentElement.querySelector('label').style.transform = 'translateY(0)';
                input.parentElement.querySelector('label').style.fontSize = '14px';
            }
        });
    });

    // Check existing session
    async function checkSession() {
        try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (data.authenticated) {
                // Show success message before redirect
                showLoginSuccess();
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            }
        } catch (error) {
            console.error('Session check error:', error);
        }
    }

    // Handle login
    async function handleLogin() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        // Hide previous error
        errorMessage.style.display = 'none';

        // Validation
        if (!username || !password) {
            showError('Please enter both username and password');
            return;
        }

        // Show loading state
        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (data.success) {
                // Login successful - show success animation
                showLoginSuccess();
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            } else {
                // Login failed - show error
                showError(data.message || 'Login failed. Please try again.');
            }

        } catch (error) {
            console.error('Login error:', error);
            showError('Network error. Please check your connection and try again.');
        } finally {
            setLoading(false);
        }
    }

    // Show error message
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }

    // Set loading state
    function setLoading(loading) {
        const btnText = loginBtn.querySelector('span');
        const spinner = loginBtn.querySelector('.spinner');

        if (loading) {
            loginBtn.disabled = true;
            btnText.textContent = 'Signing In...';
            spinner.style.display = 'block';
        } else {
            loginBtn.disabled = false;
            btnText.textContent = 'Sign In';
            spinner.style.display = 'none';
        }
    }

    // Show success animation
    function showLoginSuccess() {
        const loginCard = document.querySelector('.login-card');
        loginCard.style.transform = 'scale(1.05)';
        loginCard.style.boxShadow = '0 20px 60px rgba(102, 126, 234, 0.4)';
        
        // Create success checkmark
        const successIcon = document.createElement('div');
        successIcon.innerHTML = '✓';
        successIcon.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0);
            font-size: 100px;
            color: #00f2fe;
            font-weight: bold;
            z-index: 10000;
            animation: successPop 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
            text-shadow: 0 0 30px rgba(0, 242, 254, 0.5);
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes successPop {
                0% {
                    transform: translate(-50%, -50%) scale(0) rotate(-180deg);
                    opacity: 0;
                }
                50% {
                    transform: translate(-50%, -50%) scale(1.2) rotate(10deg);
                }
                100% {
                    transform: translate(-50%, -50%) scale(1) rotate(0deg);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(successIcon);
        
        setTimeout(() => {
            successIcon.style.animation = 'fadeOut 0.3s ease-out forwards';
        }, 600);
    }

    // Quick login helper (for demo)
    document.querySelectorAll('.credential-item').forEach(item => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', function() {
            const text = this.textContent;
            const match = text.match(/(\w+(?:\.\w+)?)\s*\/\s*(\w+)/);
            if (match) {
                usernameInput.value = match[1];
                passwordInput.value = match[2];
                
                // Add pulse animation to form
                loginForm.style.animation = 'pulse 0.3s ease-out';
                setTimeout(() => {
                    loginForm.style.animation = '';
                }, 300);
                
                usernameInput.focus();
            }
        });
        
        // Add hover sound effect (visual feedback)
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(5px) scale(1.02)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0) scale(1)';
        });
    });
});
