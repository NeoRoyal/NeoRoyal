<p align="center">
  <img src="assets/header.svg" alt="Royal Hasanov: software developer at Faydam İnovasyon, founder of NeoWeave and NeoCourse" width="100%">
</p>

<p align="center">
  <a href="https://www.linkedin.com/in/neoroyal"><img src="https://img.shields.io/badge/LinkedIn-neoroyal-6959cd?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <img src="https://img.shields.io/badge/Based_in-Eskişehir,_Türkiye-1f8fa8?style=flat-square" alt="Based in Eskişehir, Türkiye">
  <img src="https://img.shields.io/badge/Speaks-AZ_·_TR_·_EN_·_RU-3b3570?style=flat-square" alt="Speaks Azerbaijani, Turkish, English, Russian">
</p>

### About me

I'm a software developer at **Faydam İnovasyon** in Eskişehir. I build internal software end to end: data pipelines that clean up raw machine and sensor logs, APIs on top of them, and the web apps people actually use, where every number opens up into the records behind it.

Outside work I founded **NeoWeave**, a drone-based mesh network for disaster areas, and **NeoCourse**, where I teach programming from the basics up to competitive programming. I'm from Azerbaijan: I went to a physics, math and informatics lyceum in Ganja, spent a year at a high school in Louisiana as a FLEX exchange student, and now study at **Anadolu University**.

### What I build

<details open>
<summary><b>Faydam Loop</b> &nbsp;·&nbsp; analytics platform for fleets of field machines</summary>
<br>

- Turns raw error, usage and telemetry logs into a management dashboard. Every figure drills down to the machine, the day and the original log line.
- Python data pipeline (pandas, statsmodels, DuckDB, Parquet) with tests that check the output against verified reference numbers.
- A persistent cache for intermediate tables cut startup precomputation from 43 s to 3.5 s.
- Multi-project platform: each product has its own data, routes and roles, on one shared base with role-based access, two-factor login and an audit log.
- Streaming CSV and Excel exports up to a million rows, lazy-loaded frontend with a bundle size budget checked in CI, strict security headers.

`Python` `FastAPI` `DuckDB` `pandas` `statsmodels` `React` `TypeScript` `Vite` `ECharts` `GitHub Actions`
</details>

<details open>
<summary><b>Fleet operations platform</b> &nbsp;·&nbsp; routing and live tracking for collection trucks</summary>
<br>

- Vehicle routing with capacity and time-window constraints (Google OR-Tools), including re-planning for a truck already on the road.
- Live vehicle tracking over WebSockets with full-day replay: where each truck was, what it picked up, how far it went.
- QR pickup requests without an app or login, and a WhatsApp Business integration that reads incoming messages and opens requests.
- Multi-tenant roles (admin, operator, sub-operator, driver), bag and seal custody tracking, a mobile driver view, CSV reports.

`Python` `FastAPI` `SQLAlchemy` `OR-Tools` `WebSockets` `React` `TypeScript` `Docker`
</details>

<details open>
<summary><b>Cold-chain monitoring</b> &nbsp;·&nbsp; sensor analytics for temperature-critical storage</summary>
<br>

- Data package built from logger exports: per-unit temperature history, threshold breaches, gaps in measurements and late-arriving batches.
- Each unit is reported on its own, never as an average that could hide one failing unit.

`Python` `DuckDB` `Parquet` `React` `TypeScript`
</details>

<details open>
<summary><b>NeoWeave</b> &nbsp;·&nbsp; self-healing communication network for disaster areas</summary>
<br>

- A standalone ESP32 payload that attaches to any drone. The drones form a mesh over ESP-NOW (MAC-to-MAC) links.
- Multi-hop routing that finds a new path when a node drops out, which is what the animation at the top shows.
- AES-256-GCM encryption. The payload runs separately from the flight controller, so it adds no flight risk.
- 1st place at Anadolu University's "Hayalden Gerçeğe" idea competition and the "Most Creative Solution" award at 26ALTI26.

`C++` `ESP32` `ESP-NOW` `AES-256-GCM`
</details>

<details>
<summary><b>Side projects</b></summary>
<br>

| Project | What it is | Stack |
|---|---|---|
| **HeyPorsuk** | Campus app for university students in Eskişehir: mobile app, admin panel and shared packages in one monorepo | `Expo` `React Native` `Supabase` `PostgreSQL` `TanStack Query` `Zustand` `pnpm` |
| **evcik.az** | Daily rental homes in Azerbaijan: catalog, then online booking with OTP login and payment webhooks | `Next.js` `Prisma` `PostgreSQL` `next-intl` `Vitest` `Docker` |
| **NeoDerslik** | Learning platform for algorithms, AI and cyber security, with math rendering in lessons | `React` `Vite` `Supabase` `Tailwind` `KaTeX` |
| **Depo Evin** | Static site for a storage business, built for search and AI search visibility | `HTML` `CSS` `JavaScript` |

</details>

### Algorithms and teaching

- Competitive programming in **C++** since the lyceum years. Several of my students in Ganja won medals at national informatics olympiads.
- Taught the 5-week *Introduction to Competitive Programming with C++* bootcamp for **GDG on Campus Bilkent University**: from C++ basics through STL, binary search, prefix sums, greedy and recursion to graphs, DFS and BFS, with a live Codeforces problem every lesson.
- Founder and instructor of **NeoCourse**, earlier **NeoDerslik**.

### Security

- Team captain of the 1st place team at the **ACOA international CTF** (2023).
- Three summers of the **ACOA International Cyber Summer Camp** (2021–2023) and the TryHackMe *Junior Penetration Tester* path.

### Awards

| Year | Award | Project |
|---|---|---|
| 2026 | "Most Creative Solution", 26ALTI26, Eskişehir Metropolitan Municipality | NeoWeave |
| 2026 | 1st place, "Hayalden Gerçeğe" idea competition, Anadolu University | NeoWeave |
| 2025 | 3rd place, STARTUPUS Entrepreneurship Workshop, Anadolu University | NeoDerslik |
| 2024 | 2nd place, JunctionX Baku, a 36-hour hackathon on AI in the green economy | Agrochar |
| 2023 | 1st place, international CTF, ACOA Cyber Summer School (team captain) | |
| 2023 | Category winner, Ecocity smart-city competition, ADA University | |
| 2022 | National finalist, Technoxian World Robotics Championship (Azerbaijan) | |

### Certifications

Anthropic Claude Academy: *Model Context Protocol, Advanced Topics* &nbsp;·&nbsp; GDG on Campus Bilkent: *Certificate of Instruction* &nbsp;·&nbsp; Sabancı University: *Machine Learning & AI*, *Creative Coding* &nbsp;·&nbsp; TryHackMe: *Junior Penetration Tester* &nbsp;·&nbsp; freeCodeCamp: *JavaScript Algorithms & Data Structures* &nbsp;·&nbsp; HackerRank: *Python, Problem Solving* &nbsp;·&nbsp; IELTS Academic 7.5 &nbsp;·&nbsp; FLEX Program

### Tech I use

| Area | Tools |
|---|---|
| **Languages** | <img src="https://skillicons.dev/icons?i=python,ts,js,cpp,c,bash&perline=10" height="40" alt="Python, TypeScript, JavaScript, C++, C, Bash"> |
| **Backend and data** | <img src="https://skillicons.dev/icons?i=fastapi,nodejs,postgres,sqlite,supabase,prisma&perline=10" height="40" alt="FastAPI, Node.js, PostgreSQL, SQLite, Supabase, Prisma"> &nbsp; DuckDB, pandas, Parquet |
| **Frontend and mobile** | <img src="https://skillicons.dev/icons?i=react,nextjs,vite,tailwind,html,css&perline=10" height="40" alt="React, Next.js, Vite, Tailwind CSS, HTML, CSS"> &nbsp; Expo, React Native |
| **Infrastructure** | <img src="https://skillicons.dev/icons?i=docker,githubactions,git,linux,cloudflare,vercel&perline=10" height="40" alt="Docker, GitHub Actions, Git, Linux, Cloudflare, Vercel"> |
| **Hardware** | <img src="https://skillicons.dev/icons?i=arduino,raspberrypi&perline=10" height="40" alt="Arduino, Raspberry Pi"> &nbsp; ESP32, ESP-NOW |
| **Also** | OR-Tools, statsmodels, ECharts, WebSockets, SQLAlchemy, Model Context Protocol, Claude Code |

### Activity

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/activity-dark.svg">
  <img src="assets/activity-light.svg" alt="Contribution summary for the last 12 months, including private repositories" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NeoRoyal/NeoRoyal/output/snake-dark.svg">
  <img src="https://raw.githubusercontent.com/NeoRoyal/NeoRoyal/output/snake-light.svg" alt="A snake eating the contribution graph" width="100%">
</picture>

<sub>Most of my work lives in private repositories, so the cards above count those contributions without showing their contents. They refresh every day.</sub>

### Off the keyboard

Guitar, chess, and books: Jung's *Red Book*, Camus' *The Myth of Sisyphus*, Dostoevsky's *The Brothers Karamazov*. Jazz, Azerbaijani estrada and acoustic songs in the background.
