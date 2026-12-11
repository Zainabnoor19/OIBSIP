# Login Authentication System

A front-end login and registration application built with HTML, CSS, and vanilla JavaScript. Users can create an account, sign in, and access a protected dashboard.

## Features

- User registration with a username and password
- Password validation: at least 8 characters and at least one number
- Duplicate username check
- Login using the registered username and password
- Generic error message for invalid login details
- SHA-256 password hashing using the browser Web Crypto API
- Protected dashboard that redirects unauthenticated visitors to the login page
- Logout functionality that clears the active session

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Browser localStorage and sessionStorage
- Web Crypto API (SHA-256)

## Project Files

- `index.html` — entry page that opens the login page
- `register.html` — registration form
- `login.html` — login form
- `dashboard.html` — protected user dashboard
- `style.css` — application styling
- `auth.js` — registration, login, password hashing, session handling, dashboard protection, and logout

## How to Run

1. Open this folder in Visual Studio Code.
2. Run `index.html` using the Live Server extension.
3. Select the registration link to create an account.
4. Register with a username and a password that meets the validation rules.
5. Sign in with the same username and password.
6. After login, the dashboard should open.
7. Use **Logout** to end the session.

## Important Security Note

This is a front-end learning project. Browser storage and client-side password hashing do not provide production-grade authentication or secure password storage. A real application should perform authentication on a server, store passwords using a password-hashing algorithm such as Argon2id or bcrypt, and manage sessions securely.
