
// Get saved users from localStorage
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("authUsers")) || [];
    } catch (error) {
        return [];
    }
}

// Save users in localStorage
function saveUsers(users) {
    localStorage.setItem("authUsers", JSON.stringify(users));
}

// Convert password into SHA-256 hash
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);

    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    return hashArray
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Show messages on the page
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = "message " + type;
}


// ================================
// REGISTRATION
// ================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document
            .getElementById("username")
            .value.trim();

        const password = document
            .getElementById("registerPassword")
            .value;

        const message = document.getElementById("registerMessage");

        // Check empty fields
        if (!username || !password) {
            showMessage(message, "Please fill in all fields.", "error");
            return;
        }

        // Password validation
        const hasNumber = /\d/.test(password);

        if (password.length < 8 || !hasNumber) {
            showMessage(
                message,
                "Password must be at least 8 characters and contain at least 1 number.",
                "error"
            );
            return;
        }

        // Check duplicate username/email
        const users = getUsers();

        const alreadyExists = users.some(function (user) {
            return user.username.toLowerCase() === username.toLowerCase();
        });

        if (alreadyExists) {
            showMessage(
                message,
                "This username or email is already registered.",
                "error"
            );
            return;
        }

        try {
            // Hash password before saving
            const hashedPassword = await hashPassword(password);

            const newUser = {
                username: username,
                password: hashedPassword
            };

            users.push(newUser);
            saveUsers(users);

            showMessage(
                message,
                "Registration successful! Redirecting to login...",
                "success"
            );

            registerForm.reset();

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            showMessage(
                message,
                "Something went wrong. Please try again.",
                "error"
            );
        }
    });
}


// ================================
// LOGIN
// ================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document
            .getElementById("loginUsername")
            .value.trim();

        const password = document
            .getElementById("loginPassword")
            .value;

        const message = document.getElementById("loginMessage");

        // Check empty fields
        if (!username || !password) {
            showMessage(message, "Please fill in all fields.", "error");
            return;
        }

        try {
            const users = getUsers();

            const user = users.find(function (item) {
                return item.username.toLowerCase() === username.toLowerCase();
            });

            // Hash entered password
            const hashedPassword = await hashPassword(password);

            // Use one generic error for incorrect credentials
            if (!user || user.password !== hashedPassword) {
                showMessage(
                    message,
                    "Invalid username/email or password.",
                    "error"
                );
                return;
            }

            // Create login session
            sessionStorage.setItem("loggedInUser", user.username);

            window.location.href = "dashboard.html";

        } catch (error) {
            showMessage(
                message,
                "Unable to login. Please try again.",
                "error"
            );
        }
    });
}


// ================================
// PROTECTED DASHBOARD
// ================================

if (document.body.dataset.page === "dashboard") {
    const loggedInUser = sessionStorage.getItem("loggedInUser");

    // Redirect if user is not logged in
    if (!loggedInUser) {
        window.location.replace("login.html");
    } else {
        const users = getUsers();

        const currentUser = users.find(function (user) {
            return user.username === loggedInUser;
        });

        // Check that the session still belongs to a registered user
        if (!currentUser) {
            sessionStorage.removeItem("loggedInUser");
            window.location.replace("login.html");
        } else {
            document.getElementById("userName").textContent =
                currentUser.username;

            document.getElementById("userEmail").textContent =
                currentUser.username;
        }
    }

    // Logout
    const logoutBtn = document.getElementById("logoutBtn");

    logoutBtn.addEventListener("click", function () {
        sessionStorage.removeItem("loggedInUser");
        window.location.replace("login.html");
    });
}
