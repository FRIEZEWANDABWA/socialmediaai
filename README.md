# Social Media AI - Automated Content Creation

A complete AI-powered social media automation system that generates images, captions, and hashtags, then posts to multiple platforms.

## 🚀 Features

- **AI Image Generation** - Creates custom images using Stable Diffusion
- **Smart Caption Writing** - Generates platform-specific captions with GPT
- **Hashtag Optimization** - AI-generated relevant hashtags
- **Multi-Platform Posting** - Instagram, Twitter, LinkedIn, Facebook
- **Scheduling System** - Plan posts in advance
- **Analytics Dashboard** - Track performance and engagement
- **n8n Integration** - Fully automated workflows

## 🛠 Setup Instructions

### 1. API Keys Required

Get these API keys and add them to `api-config.js`:

```javascript
// OpenAI (for text generation)
openai: {
    apiKey: 'sk-your-openai-key-here'
}

// Replicate (for image generation)
replicate: {
    apiKey: 'r8_your-replicate-key-here'
}

// Social Media APIs
instagram: {
    accessToken: 'your-instagram-token',
    businessAccountId: 'your-business-id'
}
```

### 2. Cost Estimates

**Monthly costs for 100 posts:**
- OpenAI GPT-3.5: ~$1-2
- Replicate Images: ~$2-10
- **Total: $3-12/month**

### 3. Local Development

```bash
# Open the project
cd "C:\websites\SOCIAL MEDIA"

# Open in browser
start index.html
```

### 4. n8n Automation Setup

1. Import `n8n-workflow.json` into your n8n instance
2. Add your API credentials
3. Set up scheduling (daily at 9 AM by default)
4. Test the workflow

## 📱 Platform Setup

### Instagram Business API
1. Create Facebook Developer account
2. Set up Instagram Business account
3. Get access token and business account ID

### Twitter API v2
1. Apply for Twitter Developer account
2. Create app and get API keys
3. Set up OAuth 2.0

### LinkedIn API
1. Create LinkedIn Developer app
2. Get access token for organization
3. Set up posting permissions

## 🎯 Usage

### Manual Posting
1. Enter topic/theme
2. Select platform and style
3. Click "Generate Post"
4. Review and edit if needed
5. Schedule or post immediately

### Automated Posting
1. Configure n8n workflow
2. Set topics and schedules
3. Let AI handle everything automatically

## 🔧 Customization

### Image Styles
Edit prompts in `api-config.js`:
```javascript
const stylePrompts = {
    professional: 'clean, corporate, minimalist',
    creative: 'artistic, colorful, abstract',
    // Add your own styles
};
```

### Caption Templates
Modify platform-specific templates:
```javascript
const platformSpecs = {
    instagram: 'Visual storytelling with emojis',
    linkedin: 'Professional insights and tips',
    // Customize for your brand
};
```

## 📊 Analytics & Monitoring

- Track post performance
- Monitor engagement rates
- A/B test different styles
- Optimize posting times

## 🔒 Security

- Store API keys securely
- Use environment variables in production
- Implement rate limiting
- Monitor API usage

## 🚀 Deployment Options

### Option 1: Local Server
- Run on your computer
- Use for testing and development

### Option 2: Cloud Hosting
- Deploy to Netlify/Vercel for frontend
- Use serverless functions for API calls

### Option 3: VPS Integration
- Host alongside your existing projects
- Full control over automation

## 📈 Scaling Up

### For Higher Volume:
1. **Self-hosted Stable Diffusion** - Reduce image costs
2. **Batch Processing** - Generate multiple posts at once
3. **Content Calendar** - Plan weeks/months ahead
4. **Team Collaboration** - Multiple users and approval workflows

## 🤖 AI Models Used

- **GPT-3.5/4** - Caption and hashtag generation
- **Stable Diffusion** - Image creation
- **Custom prompts** - Brand-specific content

## 📞 Support

For questions or issues:
- Check the console for error messages
- Verify API keys are correct
- Test individual components first
- Monitor API rate limits

## 🔄 Updates

The system is designed to be easily updated:
- New AI models can be swapped in
- Additional platforms can be added
- Custom features can be integrated

---

**Ready to automate your social media? Start with the demo and then add your API keys!**