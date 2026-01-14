'use strict';

/**
 * Lambda@Edge function for SEO and OGP meta tag injection
 *
 * This function runs at CloudFront viewer-response event to:
 * 1. Detect bot traffic via User-Agent header
 * 2. Inject Open Graph Protocol meta tags for bots
 * 3. Return original SPA shell for human users
 */

// Bot detection patterns (comprehensive list for 2026)
const BOT_USER_AGENTS = [
  /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot/i,
  /facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot/i,
  /discordbot|whatsapp|telegrambot|pinterestbot|redditbot|applebot/i
];

// Metadata configuration - customize for your site
const METADATA_MAP = {
  '/': {
    title: 'My SPA - Home',
    description: 'Welcome to my modern single-page application',
    image: 'https://cdn.example.com/images/og-home.jpg',
    url: 'https://example.com/'
  },
  '/blog/lambda-edge-seo': {
    title: 'Solving SPA SEO with Lambda@Edge',
    description: 'Learn how to fix SPA SEO using AWS Lambda@Edge',
    image: 'https://cdn.example.com/images/blog/lambda-edge.jpg',
    url: 'https://example.com/blog/lambda-edge-seo',
    type: 'article'
  },
  '/about': {
    title: 'About Us - My SPA',
    description: 'Learn more about our company and mission',
    image: 'https://cdn.example.com/images/og-about.jpg',
    url: 'https://example.com/about'
  }
};

// Default fallback metadata
const DEFAULT_METADATA = {
  title: 'My SPA Site',
  description: 'A modern single-page application',
  image: 'https://cdn.example.com/images/og-default.jpg',
  url: 'https://example.com',
  type: 'website',
  siteName: 'My SPA'
};

/**
 * Lambda@Edge handler
 * @param {Object} event - CloudFront event object
 * @returns {Object} - Modified or original CloudFront response
 */
exports.handler = async (event) => {
  const { request, response } = event.Records[0].cf;

  try {
    // Extract User-Agent header
    const userAgent = request.headers['user-agent']?.[0]?.value || '';

    // Detect if request is from a bot
    const isBotRequest = isBot(userAgent);

    // Log request (visible in CloudWatch Logs)
    console.log(JSON.stringify({
      timestamp: Date.now(),
      path: request.uri,
      userAgent: userAgent.substring(0, 100),
      isBot: isBotRequest
    }));

    // Return original response if not a bot
    if (!isBotRequest) {
      return response;
    }

    // Get metadata for this path
    const metadata = getMetadata(request.uri);

    // Inject meta tags and return modified response
    return injectMetaTags(response, metadata);

  } catch (error) {
    console.error('Lambda@Edge error:', error);
    // Always return response on error (graceful degradation)
    return response;
  }
};

/**
 * Detect if User-Agent is a bot
 * @param {string} userAgent - User-Agent header value
 * @returns {boolean} - True if bot detected
 */
function isBot(userAgent) {
  if (!userAgent || typeof userAgent !== 'string') {
    return false;
  }
  return BOT_USER_AGENTS.some(pattern => pattern.test(userAgent));
}

/**
 * Get metadata for a given path
 * @param {string} path - Request URI path
 * @returns {Object} - Metadata object with title, description, image, url
 */
function getMetadata(path) {
  // Direct match from metadata map
  if (METADATA_MAP[path]) {
    return { ...DEFAULT_METADATA, ...METADATA_MAP[path] };
  }

  // Dynamic route handling for blog posts
  if (path.startsWith('/blog/')) {
    const slug = path.split('/blog/')[1];
    return {
      ...DEFAULT_METADATA,
      title: `${formatTitle(slug)} - My Blog`,
      description: `Read about ${formatTitle(slug)}`,
      image: `https://cdn.example.com/images/blog/${slug}.jpg`,
      url: `https://example.com${path}`,
      type: 'article'
    };
  }

  // Return default for unknown paths
  return DEFAULT_METADATA;
}

/**
 * Format URL slug into title case
 * @param {string} slug - URL slug (e.g., "my-post-title")
 * @returns {string} - Title case string (e.g., "My Post Title")
 */
function formatTitle(slug) {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generate OGP meta tags HTML
 * @param {Object} metadata - Metadata object
 * @returns {string} - HTML meta tags
 */
function generateMetaTags(metadata) {
  // HTML escape function to prevent XSS
  const escape = (str) => {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const {
    title,
    description,
    image,
    url,
    type = 'website',
    siteName = 'My SPA'
  } = metadata;

  return `
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="${escape(type)}">
    <meta property="og:url" content="${escape(url)}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:image" content="${escape(image)}">
    <meta property="og:site_name" content="${escape(siteName)}">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:url" content="${escape(url)}">
    <meta name="twitter:title" content="${escape(title)}">
    <meta name="twitter:description" content="${escape(description)}">
    <meta name="twitter:image" content="${escape(image)}">

    <!-- Standard Meta Tags -->
    <meta name="description" content="${escape(description)}">
    <title>${escape(title)}</title>
  `.trim();
}

/**
 * Inject meta tags into HTML response
 * @param {Object} response - CloudFront response object
 * @param {Object} metadata - Metadata object
 * @returns {Object} - Modified response object
 */
function injectMetaTags(response, metadata) {
  // Check if response is HTML
  const contentType = response.headers['content-type']?.[0]?.value || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  try {
    let html = response.body;
    const isBase64 = response.bodyEncoding === 'base64';

    // Decode if base64 encoded
    if (isBase64) {
      html = Buffer.from(html, 'base64').toString('utf8');
    }

    // Generate meta tags
    const metaTags = generateMetaTags(metadata);

    // Find </head> tag and inject before it
    const headCloseIndex = html.indexOf('</head>');
    if (headCloseIndex === -1) {
      console.warn('No </head> tag found in HTML');
      return response;
    }

    // Inject meta tags
    const modifiedHtml =
      html.slice(0, headCloseIndex) +
      metaTags + '\n' +
      html.slice(headCloseIndex);

    // Re-encode if necessary
    if (isBase64) {
      response.body = Buffer.from(modifiedHtml).toString('base64');
      response.bodyEncoding = 'base64';
    } else {
      response.body = modifiedHtml;
    }

    // Update Content-Length header
    response.headers['content-length'] = [{
      key: 'Content-Length',
      value: Buffer.byteLength(modifiedHtml, 'utf8').toString()
    }];

    return response;

  } catch (error) {
    console.error('Meta tag injection error:', error);
    return response; // Return original on error
  }
}
