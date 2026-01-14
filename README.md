# Lambda@Edge SPA SEO Solution

Production-ready solution for adding SEO and Open Graph Protocol (OGP) support to Single Page Applications using AWS Lambda@Edge.

## 🎯 Problem

Single Page Applications (SPAs) render content client-side via JavaScript. Search engine crawlers and social media bots don't execute JavaScript properly, so they see empty HTML with no meta tags. This results in:
- Poor SEO rankings
- Broken social media preview cards (Facebook, Twitter, LinkedIn)
- Generic link previews with no images

## ✨ Solution

This project uses AWS Lambda@Edge to:
1. Detect bot traffic at CloudFront edge locations
2. Dynamically inject meta tags into HTML responses
3. Serve optimized content to bots while preserving SPA experience for users

**Key Benefits:**
- ✅ Cost-effective: ~$1-2/month vs $99-249/month for pre-rendering services
- ✅ Low-latency: 8-15ms execution time at the edge
- ✅ Framework-agnostic: Works with any SPA (React, Vue, Angular, Svelte)
- ✅ Non-invasive: No changes to existing SPA code
- ✅ Production-ready: Complete with error handling and monitoring

## 📚 Full Guide

Read the complete implementation guide: [Solving SPA SEO and OGP with Lambda@Edge](https://khuonglab.dev/posts/lambda-edge-spa-seo-ogp/)

## 🚀 Quick Start

### Prerequisites

- AWS Account
- Terraform >= 1.0
- AWS CLI configured

### 1. Clone Repository

```bash
git clone https://github.com/khuongdo/lambda-edge-spa-seo.git
cd lambda-edge-spa-seo
```

### 2. Configure Variables

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your settings
```

### 3. Deploy Infrastructure

```bash
terraform init
terraform plan
terraform apply
```

### 4. Deploy SPA Files

```bash
# Replace with your SPA build output
aws s3 sync ../example-spa/dist s3://YOUR-BUCKET-NAME/ --delete
```

### 5. Test

```bash
# Get CloudFront URL
DOMAIN=$(terraform output -raw cloudfront_domain_name)

# Test bot detection
curl -H "User-Agent: facebookexternalhit/1.1" https://$DOMAIN/ | grep "og:title"
```

## 📁 Project Structure

```
lambda-edge-spa-seo/
├── lambda/
│   └── index.js              # Lambda@Edge function
├── terraform/
│   ├── main.tf               # Infrastructure configuration
│   ├── variables.tf          # Input variables
│   ├── outputs.tf            # Output values
│   └── terraform.tfvars.example
├── example-spa/
│   ├── index.html            # Sample SPA
│   └── app.js                # Sample JS
├── tests/
│   └── test-lambda-edge.sh   # Automated tests
└── README.md
```

## 🔧 Customization

### Update Metadata

Edit `lambda/index.js` and update the `METADATA_MAP` object:

```javascript
const METADATA_MAP = {
  '/': {
    title: 'Your Site - Home',
    description: 'Your site description',
    image: 'https://your-cdn.com/og-home.jpg',
    url: 'https://your-site.com/'
  },
  '/blog/your-post': {
    title: 'Your Blog Post Title',
    description: 'Post description',
    image: 'https://your-cdn.com/blog/post.jpg',
    url: 'https://your-site.com/blog/your-post',
    type: 'article'
  }
};
```

### Add Custom Domain

Update `terraform/main.tf`:

```hcl
viewer_certificate {
  acm_certificate_arn      = "arn:aws:acm:us-east-1:ACCOUNT:certificate/ID"
  ssl_support_method       = "sni-only"
  minimum_protocol_version = "TLSv1.2_2021"
}

aliases = ["www.example.com", "example.com"]
```

## 🧪 Testing

### Manual Testing

```bash
# Test Facebook bot
curl -H "User-Agent: facebookexternalhit/1.1" \
  https://YOUR-DOMAIN.cloudfront.net/ | grep "og:title"

# Test Googlebot
curl -H "User-Agent: Googlebot/2.1" \
  https://YOUR-DOMAIN.cloudfront.net/ | grep "og:title"

# Test normal browser (should NOT have injected tags)
curl -H "User-Agent: Mozilla/5.0 Chrome/120.0" \
  https://YOUR-DOMAIN.cloudfront.net/ | grep "og:title"
```

### Automated Testing

```bash
chmod +x tests/test-lambda-edge.sh
./tests/test-lambda-edge.sh YOUR-DOMAIN.cloudfront.net
```

### Social Media Validators

- **Facebook**: [Sharing Debugger](https://developers.facebook.com/tools/debug/)
- **Twitter**: [Card Validator](https://cards-dev.twitter.com/validator)
- **LinkedIn**: [Post Inspector](https://www.linkedin.com/post-inspector/)

## 💰 Cost Breakdown

For 1 million requests/month:

| Service | Monthly Cost |
|---------|--------------|
| CloudFront | $0.75-1.00 |
| Lambda@Edge | $0.40-0.60 |
| S3 Storage | $0.10-0.20 |
| **Total** | **~$1.25-1.80** |

Compare to:
- Prerender.io Basic: $99/month
- Prerender.io Pro: $249/month

**Savings: 98%+**

## 📊 Architecture

```
Client Request
    ↓
CloudFront (CDN)
    ↓
Lambda@Edge (viewer-response)
    ├─ Detect Bot? ──→ Inject Meta Tags ──→ Modified HTML
    └─ Human? ──────→ Original SPA ──────→ SPA Shell
```

## 🔍 Monitoring

### CloudWatch Logs

```bash
# View logs (appear in edge regions)
aws logs tail /aws/lambda/us-east-1.FUNCTION-NAME --follow

# Query bot detection stats
aws logs insights query \
  --log-group-name /aws/lambda/us-east-1.FUNCTION-NAME \
  --query-string 'fields @timestamp, userAgent, isBot | filter isBot = true | stats count() by userAgent'
```

### Key Metrics

- Lambda invocations (should be ~2% due to 98% cache hit ratio)
- Error rate (should be < 0.1%)
- Execution duration (should be < 15ms)
- CloudFront cache hit ratio (target: 98%+)

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Meta tags not appearing | Check CloudFront forwards User-Agent header |
| Old content cached | Invalidate CloudFront cache: `aws cloudfront create-invalidation --distribution-id XXX --paths "/*"` |
| Lambda not executing | Ensure `publish = true` in Terraform |
| 403 errors | Verify S3 bucket policy allows CloudFront OAI |

## 📖 Resources

- [Full Blog Post](https://khuonglab.dev/posts/lambda-edge-spa-seo-ogp/)
- [AWS Lambda@Edge Documentation](https://docs.aws.amazon.com/lambda/latest/dg/lambda-edge.html)
- [Open Graph Protocol](https://ogp.me/)
- [CloudFront Developer Guide](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/)

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - see [LICENSE](LICENSE) file

## 👤 Author

**Khuong Do**
- Blog: [khuonglab.dev](https://khuonglab.dev)
- GitHub: [@khuongdo](https://github.com/khuongdo)
- LinkedIn: [khuong-do](https://www.linkedin.com/in/khuong-do/)

## ⭐ Show Your Support

Give a ⭐️ if this project helped you improve your SPA's SEO!
