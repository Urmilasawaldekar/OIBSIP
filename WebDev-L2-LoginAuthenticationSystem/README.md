# Login Authentication Demo

A front-end authentication exercise with account registration, duplicate-email checks, password validation, a login form, and a session-gated dashboard.

Passwords are stored as salted PBKDF2-SHA-256 hashes (310,000 iterations), not as plaintext. Account records use `localStorage`; the demo session uses `sessionStorage`.

## Files

- `index.html` - login page
- `register.html` - account registration
- `dashboard.html` - session-checked dashboard
- `style.css` - shared responsive styling
- `main.js` - validation, password hashing, and demo session handling

## Run

Serve the `OIBSIP` folder with VS Code Live Server or a local server, then open `/WebDev-L2-LoginAuthenticationSystem/`. For example, from the `OIBSIP` folder run `python -m http.server 8000` and visit `http://localhost:8000/WebDev-L2-LoginAuthenticationSystem/`.

**Security note:** This is a client-side learning demo, not production authentication. Browser storage and the dashboard check can be inspected or changed by the user. Do not use real credentials or protect sensitive information with this app.
