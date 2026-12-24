# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Deploy to Cloudflare Workers

From your computer (needs Node.js 22+ and a free Cloudflare account):

```sh
npm install
npx wrangler login
npm run deploy
```

Or connect the Git repository in Cloudflare (Workers & Pages → Create → Import a repository) with:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

The Worker is named `market-pal` (change it in `wrangler.jsonc`). After the first deploy, add
`marketbar.com.ng` under the Worker's Settings → Domains & Routes.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
