# Venkata Surendra Reddy Allampati | Cybersecurity portfolio

A responsive Next.js portfolio for my vulnerability assessment, network monitoring and Python projects. The homepage introduces my work, with separate pages for filterable projects, experience and contact links.

## Selected work

- [AINTA](https://github.com/suri9515/AINTA_Project) combines traffic analysis, anomaly detection and evidence collection.
- [Network assessment notes](https://github.com/suri9515/nmap) document how I review and report scan observations.
- [Firewall rule lab](https://github.com/suri9515/firewall-project) checks observed packets against IP and port rules and logs matches.

## Local development

With Node.js 22 and npm installed, run these commands from the repository root.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` and then `npm start` to preview the production build.

## Maintenance

Edit the shared layout, project list and experience in [Portfolio.js](components/Portfolio.js). Theme colors and responsive styles live in [globals.css](styles/globals.css). Contact actions open LinkedIn and GitHub directly.

## Deployment

Import this repository into Vercel as a Next.js project and review the preview before publishing.
