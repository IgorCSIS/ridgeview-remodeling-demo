\[\!\[Ridgeview Remodeling, East County San Diego flagship contractor showcase built by Nifty Studio\](assets/banner.svg)\](https://ridgeview-demo.pages.dev/)  
  
\# Ridgeview Remodeling  
  
\!\[The Ridgeview model home at golden hour, with an upper studio, a terracotta wall, olive trees, and a pool\](public/hero/house-golden.webp)  
  
A flagship contractor showcase for local trades and service businesses. The live site puts honest East County price ranges on the page, lets a homeowner size a Kitchen, Bath, ADU, or Whole Home project, and sends the lead through a quote form that actually delivers.  
  
Ridgeview Remodeling is a fictional East County San Diego brand built by Igor Lima / Nifty Studio. It is a portfolio demonstration. The company does not exist, holds no license, and has never built a project. Sample reviews on the site are labeled as samples.  
  
\#\# Live links  
  
| Destination | Link |  
| --- | --- |  
| Live Demo | \[https://ridgeview-demo.pages.dev/\](https://ridgeview-demo.pages.dev/) |  
| Built by Nifty Studio | \[https://niftystudio.pages.dev/\](https://niftystudio.pages.dev/) |  
| Reusable Client Starter Kit | \[https://github.com/IgorCSIS/nifty-studio-starter\](https://github.com/IgorCSIS/nifty-studio-starter) |  
| Portfolio & GitHub Profile | \[https://github.com/IgorCSIS\](https://github.com/IgorCSIS) |  
  
\#\# Features and architecture  
  
| Area | What this showcase demonstrates |  
| --- | --- |  
| Daylight hero | A 3D model home that visitors move from dawn to noon, golden hour, and dusk, with separate images for phones |  
| Custom buttons | Six 3D objects that move: a tape measure, blueprint, kitchen drawer, wet tile, garage door, and light switch |  
| Before and after rooms | A 3D kitchen, bathroom, and garage that visitors drag from before to after, each beside its price range |  
| Motion | GSAP 3.15 and Lenis, with reduced-motion and no-JS fallbacks so every section stays visible |  
| Estimator | Interactive Kitchen, Bath, ADU, and Whole Home remodel estimator with quote-form prefill |  
| Structured data | LocalBusiness, Service, and FAQPage JSON-LD, including a fictional-brand disclosure |  
| Lead capture | Web3Forms quote form, with a native HTML post when scripting is off |  
| Hosting | Cloudflare Pages root deploy, configured with \`SITE\_URL\` and \`BASE\_PATH\` |  
  
\#\# Local development  
  
Requires Node 18 or newer. This repository is built on Node 22.  
  
\`\`\`bash  
npm ci  
cp .env.example .env  
\`\`\`  
  
Set \`PUBLIC\_WEB3FORMS\_ACCESS\_KEY\` in \`.env\`, then start the dev server:  
  
\`\`\`bash  
npm run dev  
\`\`\`  
  
Production build:  
  
\`\`\`bash  
SITE\_URL=https://ridgeview-demo.pages.dev BASE\_PATH=/ npm run build  
npm run preview  
\`\`\`  
  
\`SITE\_URL\` defaults to \`https://ridgeview-demo.pages.dev\`. \`BASE\_PATH\` defaults to \`/\`. Set either value when a build needs a different origin or a subpath.  
  
\#\# Cloudflare Pages deploy  
  
1\. Connect this repository in Cloudflare Pages.  
2\. Build command: \`npm ci && npm run build\`  
3\. Output directory: \`dist\`  
4\. Environment variables:  
 - \`PUBLIC\_WEB3FORMS\_ACCESS\_KEY\` for the quote form  
 - \`SITE\_URL\` set to the live origin  
 - \`BASE\_PATH\` set to \`/\`  
  
The default build already emits asset URLs, the sitemap, and \`robots.txt\` for the domain root.  
  
\#\# License  
  
MIT. See \[LICENSE\](LICENSE). The code is free to reuse. The Ridgeview name and mark are demo material, so use your own for a real business.  