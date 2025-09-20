// API Configuration for Social Media AI
// Replace with your actual API keys

const API_CONFIG = {
    // OpenAI Configuration
    openai: {
        apiKey: 'your-openai-api-key-here',
        baseUrl: 'https://api.openai.com/v1',
        model: 'gpt-3.5-turbo'
    },
    
    // Replicate Configuration (for image generation)
    replicate: {
        apiKey: 'your-replicate-api-key-here',
        baseUrl: 'https://api.replicate.com/v1',
        model: 'stability-ai/stable-diffusion:27b93a2413e7f36cd83da926f3656280b2931564ff050bf9575f1fdf9bcd7478'
    },
    
    // Social Media APIs
    instagram: {
        accessToken: 'your-instagram-access-token',
        businessAccountId: 'your-business-account-id'
    },
    
    twitter: {
        apiKey: 'your-twitter-api-key',
        apiSecret: 'your-twitter-api-secret',
        accessToken: 'your-twitter-access-token',
        accessTokenSecret: 'your-twitter-access-token-secret'
    },
    
    linkedin: {
        accessToken: 'your-linkedin-access-token',
        organizationId: 'your-organization-id'
    }
};

// Real API Integration Functions
class RealAPIIntegration {
    
    // Generate image using Replicate API
    async generateImage(prompt, style = 'professional') {
        const stylePrompts = {
            professional: 'professional, clean, corporate style',
            casual: 'casual, friendly, approachable style',
            creative: 'creative, artistic, vibrant colors',
            motivational: 'inspiring, energetic, motivational style'
        };
        
        const fullPrompt = `${prompt}, ${stylePrompts[style]}, high quality, 4k`;
        
        try {
            const response = await fetch('https://api.replicate.com/v1/predictions', {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${API_CONFIG.replicate.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    version: API_CONFIG.replicate.model,
                    input: {
                        prompt: fullPrompt,
                        width: 512,
                        height: 512,
                        num_inference_steps: 20
                    }
                })
            });
            
            const prediction = await response.json();
            
            // Poll for completion
            return await this.pollForCompletion(prediction.urls.get);
            
        } catch (error) {
            console.error('Image generation error:', error);
            throw error;
        }
    }
    
    // Generate caption using OpenAI
    async generateCaption(topic, platform, style) {
        const platformSpecs = {
            instagram: 'Instagram post with emojis, engaging and visual',
            twitter: 'Twitter post, concise, under 280 characters',
            linkedin: 'LinkedIn post, professional tone, business-focused',
            facebook: 'Facebook post, conversational and engaging'
        };
        
        const prompt = `Create a ${style} ${platformSpecs[platform]} about ${topic}. Make it engaging and relevant.`;
        
        try {
            const response = await fetch(`${API_CONFIG.openai.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${API_CONFIG.openai.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: API_CONFIG.openai.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a social media content creator. Create engaging, platform-appropriate content.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 200,
                    temperature: 0.7
                })
            });
            
            const data = await response.json();
            return data.choices[0].message.content.trim();
            
        } catch (error) {
            console.error('Caption generation error:', error);
            throw error;
        }
    }
    
    // Generate hashtags using OpenAI
    async generateHashtags(topic, platform) {
        const prompt = `Generate 8-10 relevant hashtags for a ${platform} post about ${topic}. Return only hashtags separated by spaces.`;
        
        try {
            const response = await fetch(`${API_CONFIG.openai.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${API_CONFIG.openai.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: API_CONFIG.openai.model,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 100,
                    temperature: 0.5
                })
            });
            
            const data = await response.json();
            return data.choices[0].message.content.trim();
            
        } catch (error) {
            console.error('Hashtag generation error:', error);
            throw error;
        }
    }
    
    // Post to Instagram
    async postToInstagram(imageUrl, caption) {
        try {
            // Step 1: Create media object
            const mediaResponse = await fetch(`https://graph.facebook.com/v18.0/${API_CONFIG.instagram.businessAccountId}/media`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    image_url: imageUrl,
                    caption: caption,
                    access_token: API_CONFIG.instagram.accessToken
                })
            });
            
            const mediaData = await mediaResponse.json();
            
            // Step 2: Publish media
            const publishResponse = await fetch(`https://graph.facebook.com/v18.0/${API_CONFIG.instagram.businessAccountId}/media_publish`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    creation_id: mediaData.id,
                    access_token: API_CONFIG.instagram.accessToken
                })
            });
            
            return await publishResponse.json();
            
        } catch (error) {
            console.error('Instagram posting error:', error);
            throw error;
        }
    }
    
    // Helper function to poll for image completion
    async pollForCompletion(url) {
        const maxAttempts = 30;
        let attempts = 0;
        
        while (attempts < maxAttempts) {
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Token ${API_CONFIG.replicate.apiKey}`
                }
            });
            
            const prediction = await response.json();
            
            if (prediction.status === 'succeeded') {
                return prediction.output[0];
            }
            
            if (prediction.status === 'failed') {
                throw new Error('Image generation failed');
            }
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            attempts++;
        }
        
        throw new Error('Image generation timeout');
    }
}

// Export for use in main app
window.RealAPIIntegration = RealAPIIntegration;