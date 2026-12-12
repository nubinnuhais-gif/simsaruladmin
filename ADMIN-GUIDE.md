# How to use the admin

Open **https://admin.simsarulhaq.com** and sign in with your admin **email and password**. After five wrong attempts the page locks for 15 minutes. To sign out, use the round icon at the top right, then **Log Out**.

To change the email or password, ask the developer to run `npm run admin:password` and update the server (see README, "One-time server setup", step 9).

Whatever you publish is live on the site in about two minutes. Every publish is saved in the repository history, so any edit can be undone.

## Add a project
1. Sidebar: **Projects**, then **New Project**.
2. **Basics**: Title, Client, Year (a fixed year, never "last year"), Category, Role, up to five Tags, and a one-line **Summary** (160 characters maximum; it is also the search-result description).
3. **Media**: upload a **Cover image** (16:9, 2400 px wide, under 5 MB) and write its **alt text**; add a YouTube link if there is a film; add up to twelve gallery images, each with alt text. With no cover image the site draws a typographic cover from the campaign line.
4. **Story**: fill **The intention**, **The idea** and **My contribution**; add **The insight** if you have one. Use **Extra sections** for anything else (challenge, process, learnings). Add up to four **Results** as label and value pairs (for example "Views" and "120,000").
5. **Publishing**: **Featured on Home** (keep to three), **Order** (lower numbers first), and optionally a page title, description and share image (1200 x 630).
6. Press **Publish**. The panel on the right previews the entry in the site's styles before you do.

## Add a blog post
1. Sidebar: **Blog**, then **New Blog post**.
2. Fill in **Title**, **Date** and a one-line **Summary** (160 characters maximum).
3. Optional: a **Cover image** (16:9) with alt text, and up to five **Tags**.
4. Write the post in **Article**. Use the toolbar for headings, lists, quotes, links and images.
5. To keep working on a post without showing it, switch **Draft** on. Switch it off when the post is ready.
6. Press **Publish**. The post appears at `/blog/`, and the **Blog** link appears in the site menu once the first post is live.

## Add a testimonial
1. Sidebar: **Pages**, then **Testimonials**.
2. Under **Testimonials**, press **Add**, then fill in the **Quote** and **Name**; Role, Company and Photo are optional.
3. Press **Publish**. Testimonials show on the home page under the featured projects. With none, the section is hidden.

## Edit or remove something
Open the entry, change it and publish again. To take a project or post off the site, delete it (it stays in the repository history).

## Other things you can edit
**Pages** (Home, About, Contact copy), **Creative pursuits** (film, photography, illustrations, Rosebud Studios) and **Site settings** (menu labels, email, LinkedIn, WhatsApp, social links, CV path, footer). Buttons for email, LinkedIn and CV appear on the site as soon as you fill in those settings.

## If a change does not appear
Wait five minutes and reload. If it is still missing, the automatic rebuild failed (usually a required field left empty) and the site kept its previous version; open the entry, fill in what is missing and publish again.
