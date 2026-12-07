# LureLogic

LureLogic is an interactive phishing-awareness classroom website. It uses HTML, CSS, JavaScript, and SQLite. GitHub Pages serves the site. The SQLite database runs in each visitor's browser through the bundled sql.js library, and IndexedDB saves that visitor's data between page loads.

## Publish with GitHub Pages

1. In your signed-in GitHub browser, create a **Public** repository named `lurelogic-class`. Turn on **Add README** if you want GitHub to create the repository's first commit for you.
2. In the repository, choose **Add file → Upload files**. Unzip the download and drag the contents of the `LureLogic_GitHub_Pages` folder into the upload area. Keep the `schema` and `vendor` folders intact. Commit the files to the default branch. Check that `index.html` is visible at the top level of the repository.
3. Open **Settings → Pages**. Under **Source**, choose **Deploy from a branch**. Select your default branch, usually `main`, then **/ (root)** and **Save**.
4. After deployment, return to **Settings → Pages** and copy the address shown by **Visit site**. Share this address with your professor and teammates.

## Show the database during the presentation

1. Open the published website and choose **Phishing challenge**. Submit an answer for a fictional case.
2. Open **Database demo** to see the new record. Refresh the page to show that the row was saved. Give your professor the homepage address so they can repeat the same steps.
3. Open **Sign in** and choose **Demo administrator**, then **Live database** to see table counts, including `demo_attempts`. To switch roles, use the account menu to sign out and choose **Demo learner**.

The sample accounts and the role-access views are for classroom demonstration. Use fictional data. Each browser profile has its own records, so your professor will see entries they create on their device.

## Source files

- `index.html`, `style.css`, and `app.js` contain the website and its interface.
- `database-browser.js` connects the interface to SQLite and saves the database locally.
- `classroom-worker.js` implements the demo's application logic.
- `schema/` contains the SQL table definitions and migrations, which are bundled into `schema.js` for the website.
- `vendor/` contains the SQLite browser runtime and its license.
