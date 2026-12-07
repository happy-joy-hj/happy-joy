# Happy Joy

_A little joy, one game at a time._

Happy Joy is a personal project featuring a growing collection of cozy, playful browser mini-games. It is designed to bring a little happiness to everyday moments through simple interactions, cheerful characters, and warm illustrations.

![Happy Joy — an orange kitten and Mochi enjoying a tea picnic in a sunny garden](public/images/home/hero.webp)

## Live Demo

[Explore Happy Joy](https://happy-joy.vercel.app)

## Games

### Friend Quest

A playful friendship adventure where your choices shape your interactions with a little kitten.

- Interactive yes/no game flow
- Dynamic dialogue and character reactions
- Friendship meter progression
- Animated button interactions and visual feedback
- Randomized friendship endings
- An alternative ending and replay options
- Keyboard-accessible controls and reduced-motion support

[Play Friend Quest](https://happy-joy.vercel.app/games/friend-quest)

### Cozy Tea Corner

A relaxing tea-brewing mini-game where you prepare a cup of sencha for Mochi while learning how brewing choices affect tea flavor.

- Interactive water temperature and steeping time selection
- Celsius and Fahrenheit temperature units
- Brewing outcomes based on selected parameters
- Flavor descriptions and educational feedback
- Expressive Mochi character with animated reactions
- Enlarged character dialog for closer interaction
- Responsive layouts for mobile, tablet, and desktop
- Persistent motion preference and system reduced-motion support

[Play Cozy Tea Corner](https://happy-joy.vercel.app/games/cozy-tea-corner)

## Website Features

- A custom visual identity featuring the Dreamwing butterfly
- Warm color palette, illustrated artwork, and playful typography
- Responsive navigation and game collection
- Accessible interactions and visible keyboard focus indicators
- Optimized WebP artwork and responsive image delivery
- Locally hosted icons and fonts
- Page-specific metadata, canonical URLs, and social sharing previews
- XML sitemap, robots configuration, and a custom illustrated 404 page

## Tech Stack

| Category               | Technologies                |
| ---------------------- | --------------------------- |
| Framework              | Next.js (App Router), React |
| Language               | TypeScript                  |
| Styling                | Tailwind CSS, CSS           |
| Typography             | Baloo 2, Nunito             |
| Icons                  | Font Awesome, SVG           |
| Testing                | Vitest                      |
| Code Quality           | ESLint, Prettier            |
| Continuous Integration | GitHub Actions              |
| Deployment             | Vercel                      |

## Project Structure

```text
happy-joy/
├── .github/workflows/    # Continuous integration
├── public/
│   └── images/           # Brand, website, and game artwork
├── src/
│   ├── app/              # Application routes and page layouts
│   ├── components/       # Reusable UI and character components
│   ├── hooks/            # Reusable interaction and motion hooks
│   ├── lib/              # Game logic, shared data, and types
│   └── styles/           # Global styles and animations
├── package.json
└── README.md
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/happy-joy-hj/happy-joy.git
cd happy-joy
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

Create and run a production build locally:

```bash
npm run build
npm run start
```

## Testing and Quality Checks

Happy Joy uses [Vitest](https://vitest.dev/) for unit testing and GitHub Actions for continuous integration.

### Run Checks Locally

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

### Unit Testing

Tests are colocated with their source files using the `.test.ts` naming convention.

The test suite covers:

- Friend Quest button scaling, illustration progression, dialogue transitions, and ending selection
- Cozy Tea Corner brewing logic, flavor outcomes, and educational feedback
- Responsive layout decision logic
- Mochi character expressions, reactions, and dialog behavior
- Motion preferences and reduced-motion behavior

### Continuous Integration

Pull requests targeting `main` automatically trigger a GitHub Actions workflow that installs dependencies and runs linting, TypeScript checking, unit tests, and a production build.

Browser interactions, visual presentation, keyboard navigation, and screen-reader behavior still require manual verification beyond the current automated test coverage.

## Design and Development

Happy Joy combines creative game design with an emphasis on maintainable software.

The project follows several development principles:

- Keep game logic separate from presentation where practical.
- Build reusable components and interaction hooks.
- Support responsive layouts and accessible interactions.
- Preserve a consistent visual identity across games while allowing each game to have its own personality.
- Use automated tests and continuous integration to support incremental development.

## Project Status

Happy Joy currently features two playable mini-games: Friend Quest and Cozy Tea Corner.

The project is actively evolving, with plans to introduce more games, develop expressive characters, and create new interactive experiences. The primary goal is to make games that are cute and fun, with opportunities for learning along the way.

## Acknowledgements

- Icons provided by [Font Awesome](https://fontawesome.com/). Reused SVG icon artwork is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Typography provided by Baloo 2 and Nunito through Google Fonts.
- Website and game illustrations were generated with ChatGPT.
- ChatGPT has also supported brainstorming, design exploration, implementation guidance, debugging, accessibility improvements, and code review.
