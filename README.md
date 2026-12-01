# Japan Highly Skilled Professional Visa Calculator

A comprehensive web application for calculating eligibility points for Japan's "Points-based Preferential Immigration Treatment for Highly Skilled Foreign Professionals" system, focused on Advanced Specialized/Technical Activities (高度専門職 1号 ロ).

![Japan Visa Calculator](https://example.com/screenshot.png) <!-- Add an actual screenshot when available -->

## 🌟 Features

- **Points Calculator:** Accurate calculation of visa eligibility points
- **Detailed Breakdown:** See points awarded for each category
- **Responsive Design:** Works on desktop and mobile devices
- **Bilingual Elements:** Includes key terms in both Korean and Japanese
- **Official References:** Based on Japan's official immigration criteria
- **Real-time Updates:** Instantly see how different selections affect your total score

## 📋 About the Points System

This application implements Japan's points-based immigration system for highly skilled professionals. The system evaluates candidates based on:

- Academic background
- Professional experience
- Annual income
- Age
- Japanese language proficiency
- Additional achievements (patents, research, etc.)

A score of 70 points is required for eligibility, with additional benefits for those scoring 80+ points.

## 🚀 Getting Started

### Development

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/japan-visa-calculator.git
   cd japan-visa-calculator
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Production Build

Create a production build:
```bash
npm run build
```

The build output will be in the `dist` directory.

### Localized URLs and SEO

Korean pages use `/` and `/guide/`; other languages use `/en/`, `/ja/`,
`/zh-cn/`, and `/zh-tw/` prefixes. All page URLs end with a slash to match
GitHub Pages directory serving. The URL determines the language, even when
the browser has a different saved preference.

The build generates translated HTML, canonical tags, reciprocal `hreflang`
links, and a sitemap from `src/lib/seo.ts` and the shared content. Guide articles
are published only in Korean, English, and Japanese; Chinese index pages link
to the Korean articles rather than advertise unavailable translations.

Existing `?lang=` links remain supported through a client-side replacement
that preserves calculation inputs, other query parameters, and fragments.
This is not an HTTP redirect: GitHub Pages cannot route by query string.
Keep the existing HTTPS and non-www redirects. Search Console may continue
to list their source URLs as redirected; inspect the final canonical URLs.

## 🌐 Deployment

For detailed deployment instructions, see the [Deployment Guide](./src/deployment-guide.md).

Common deployment options:
- GitHub Pages
- Netlify
- Vercel
- Docker with Nginx
- Traditional web hosting

## 🛠️ Technologies

- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library

## 📚 Documentation

- [Product Requirements Document](./src/prd.md)
- [Deployment Guide](./src/deployment-guide.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

## 🤝 Contributing

Contributions are welcome! Please see our [Contributing Guidelines](./CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 📚 Official Resources

- [Japan Immigration Services Agency](https://www.moj.go.jp/isa/index.html) - Official information about Japan's immigration policies
- [Points-based System for Highly Skilled Professionals](https://www.moj.go.jp/isa/publications/materials/newimmiact_3_index.html) - Official documentation on the points system

---

*Note: This calculator is for informational purposes only. For official evaluation, please consult with the Immigration Services Agency of Japan or a qualified immigration lawyer.*