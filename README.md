# Aurora Auth

A clean, responsive, and accessible **Login & Authentication Website** built with pure HTML5, CSS3, and Vanilla JavaScript — zero build tools or dependencies required, ready to host directly on **GitHub Pages**.

## Features

- **Complete Auth Flow**
  - **Sign In** with inline email/password validation, loading spinner state, and "Remember my email" persistence
  - **Create Account (Sign Up)** with real-time 4-level password strength meter and live requirement checklist
  - **Forgot Password** flow with simulated reset confirmation
  - **Authenticated Session View** displaying user initials avatar, account info, sign-in timestamp, and sign-out / demo reset controls
- **Built-In Demo Account**
  - One-click **Auto-fill** button for instant testing (`demo@aurora.dev` / `Aurora@2026`)
- **Theme Switching**
  - Dark & Light modes with `localStorage` persistence and `prefers-color-scheme` detection
- **Accessible by Default**
  - Semantic landmarks, explicit `<label>` associations, `aria-live` toast & alert regions, `aria-invalid` states, and keyboard focus rings
- **Zero-Dependency Client Storage**
  - Uses `localStorage` with Web Crypto `SHA-256` hashing (and a deterministic fallback when opened directly via `file://`)

## Project Structure

```text
aurora-auth/
├── index.html        # Semantic markup for Sign In, Sign Up, Reset & Dashboard views
├── css/
│   └── styles.css    # Design tokens, dark/light themes, responsive split layout
├── js/
│   ├── auth.js       # Validation, password strength scoring, hashing & localStorage store
│   └── ui.js         # View switching, form handlers, toast alerts & theme toggle
├── LICENSE           # MIT License
├── .gitignore
└── README.md
```

## Quick Start

### Option 1: Open Directly
Open `index.html` in any modern web browser.

### Option 2: Run with a Local Static Server
```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```
Then visit `http://localhost:8080`.

## Publish to GitHub & GitHub Pages

1. Initialize Git and push to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Aurora Auth login website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/aurora-auth.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
4. Your login site will be live at `https://<your-username>.github.io/aurora-auth/`.

## Security Note

This project stores demo user records and session state in browser `localStorage` so anyone can preview the full authentication lifecycle without setting up a server. For a real production application, always verify credentials, issue HTTP-only session cookies or tokens, and handle OAuth callbacks on a secure backend over HTTPS.

## License

Released under the [MIT License](LICENSE).
