# E-Commerce Product and Inventory Management System

College case study built with HTML5, CSS3, vanilla JavaScript and JSON.

## Progress
- [x] Step 1: Folder structure and registration page
- [x] Step 2: Validation and JSON data handling
- [x] Step 3: Login and login tracking
- [x] Step 4: Survey form
- [x] Step 5: Feedback storage and JSON export
- [x] Step 6: Admin dashboard
- [x] Step 7: Testing and debugging
- [x] Step 8 (deployment files and instructions): GitHub Pages deployment

## Features
Registration with validation, login with history, feedback survey, admin dashboard with search and filters, JSON export, and light and dark themes.

## Run locally
Open the folder in VS Code, right-click `index.html` and choose **Open with Live Server**.

## Limitations
This is an educational demonstration, not production security. Data is saved as JSON in each browser's localStorage. It is not a shared server-side database, and anyone with access to the browser can read or change it. Use made-up data only. Product and inventory management features are not implemented yet.

## Deploy to GitHub Pages
Replace `USERNAME` with your GitHub username.

### 1. Create a repository
On github.com choose **New repository**, name it `Ecommerce_Project`, select **Public**, leave README, .gitignore and license unticked, and click **Create repository**.

### 2. Initialize Git
Open a terminal inside the `Ecommerce_Project` folder (the one containing `index.html`).

    git --version
    git config --global user.name "Your Name"
    git config --global user.email "you@example.com"
    git init

### 3. Add the files

    git add .
    git status

### 4. Commit

    git commit -m "Initial version of e-commerce case study"

### 5. Push to GitHub

    git branch -M main
    git remote add origin https://github.com/USERNAME/Ecommerce_Project.git
    git push -u origin main

Sign in through the browser if asked. If a password is requested in the terminal, use a personal access token, not your account password.

### 6. Enable GitHub Pages
In the repository: **Settings > Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, then **Save**.

### 7. Open the website
Wait a few minutes, then visit `https://USERNAME.github.io/Ecommerce_Project/`.
The dashboard is at `https://USERNAME.github.io/Ecommerce_Project/dashboard.html`.

### Publishing later changes

    git add .
    git commit -m "Describe your change"
    git push

## Images
The files in `images/` are placeholders. Replace them with your own or openly licensed photos, keeping the same file names, and credit the sources here.
