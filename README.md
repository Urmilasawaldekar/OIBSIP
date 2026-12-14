# OIBSIP Web Development Projects

A collection of beginner-friendly web development projects built with HTML, CSS, and JavaScript.

## Projects

| Project | Description |
| --- | --- |
| [Landing Page](./WebDev-L1-LandingPage/) | Responsive landing page for Morrow, a fictional platform for independent creatives. |
| [Calculator](./WebDev-L2-Calculator/) | Browser calculator with arithmetic, percentage calculations, and keyboard support. |
| [Login Authentication System](./WebDev-L2-LoginAuthenticationSystem/) | Front-end registration and login demo with password hashing and a session-gated dashboard. |
| [To-Do Web App](./WebDev-L2-ToDoWebApp/) | Task manager with editing, completion, timestamps, and browser storage. |
| [Tribute Page](./WebDev-L2-TributePage/) | Responsive tribute page about Chhatrapati Shivaji Maharaj. |

Each project folder contains its own README with project details and usage instructions.

## Run a project

Most projects can be opened by opening their `index.html` file in a browser. The Login Authentication System uses browser storage and should be run from a local server. From this repository folder, start one with:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/` and select a project. No build step or package installation is required.

Some pages load images or fonts from external services and need an internet connection.

## Note

The Login Authentication System is a client-side learning demo, not production authentication. Do not use real credentials or rely on it to protect sensitive information.
