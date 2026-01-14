// Example SPA JavaScript

// Simple SPA router
const routes = {
  '/': homePage,
  '/about': aboutPage,
  '/blog/test-post': blogPage
};

// Detect if we're a bot (for display purposes)
function detectBot() {
  const userAgent = navigator.userAgent.toLowerCase();
  const botPatterns = [
    'googlebot', 'bingbot', 'slurp', 'duckduckbot',
    'facebookexternalhit', 'twitterbot', 'linkedinbot'
  ];

  const isBot = botPatterns.some(pattern => userAgent.includes(pattern));
  document.getElementById('bot-status').textContent =
    isBot ? '🤖 Bot Detected' : '👤 Human User';

  return isBot;
}

// Page templates
function homePage() {
  return `
    <div class="page">
      <h2>Welcome Home</h2>
      <p>This content is rendered client-side via JavaScript.</p>
      <p>Bots will see injected meta tags in the HTML head, while humans see this SPA.</p>

      <div class="info">
        <h3>How it works:</h3>
        <ol>
          <li>Lambda@Edge detects bot via User-Agent</li>
          <li>Injects OGP meta tags into HTML response</li>
          <li>Bots get rich previews, humans get fast SPA</li>
        </ol>
      </div>

      <div class="info">
        <h3>Test it yourself:</h3>
        <p>Run: <code>curl -H "User-Agent: facebookexternalhit/1.1" https://YOUR-DOMAIN/</code></p>
        <p>You'll see <code>&lt;meta property="og:title"&gt;</code> tags injected!</p>
      </div>
    </div>
  `;
}

function aboutPage() {
  return `
    <div class="page">
      <h2>About This Demo</h2>
      <p>This is a demonstration of Lambda@Edge solving SPA SEO issues.</p>

      <h3>Features:</h3>
      <ul>
        <li>✅ Bot detection via User-Agent</li>
        <li>✅ Dynamic meta tag injection</li>
        <li>✅ Framework-agnostic solution</li>
        <li>✅ Production-ready code</li>
        <li>✅ Infrastructure as Code (Terraform)</li>
      </ul>
    </div>
  `;
}

function blogPage() {
  return `
    <div class="page">
      <h2>Test Blog Post</h2>
      <p>This demonstrates dynamic route handling.</p>
      <p>When a bot visits <code>/blog/test-post</code>, Lambda@Edge:</p>
      <ol>
        <li>Extracts "test-post" from the URL</li>
        <li>Generates metadata with title "Test Post"</li>
        <li>Injects appropriate OGP tags</li>
      </ol>

      <div class="info">
        <h3>Try it:</h3>
        <p><code>curl -H "User-Agent: Googlebot/2.1" https://YOUR-DOMAIN/blog/my-awesome-post</code></p>
        <p>The title will be dynamically generated as "My Awesome Post"!</p>
      </div>
    </div>
  `;
}

// Simple router
function router() {
  const path = window.location.pathname;
  const route = routes[path] || homePage;
  document.getElementById('app').innerHTML = route();
}

// Handle browser back/forward
window.addEventListener('popstate', router);

// Initialize
detectBot();
router();

// Update meta tags client-side (for demonstration - bots won't see this)
document.title = 'Example SPA - Lambda@Edge SEO';

// Log that JavaScript executed
console.log('✅ JavaScript executed - SPA hydrated');
console.log('ℹ️  Bots won\'t execute this JavaScript');
console.log('ℹ️  They see meta tags injected by Lambda@Edge instead');
