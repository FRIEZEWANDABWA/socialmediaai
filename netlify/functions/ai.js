const OpenAI = require('openai');
const Replicate = require('replicate');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN
});

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, headers, body: 'Method Not Allowed' };
    }

    const path = event.path.replace('/.netlify/functions/ai', '');
    const body = JSON.parse(event.body || '{}');

    try {
        if (path === '/generate-image') {
            const { prompt, style = 'professional' } = body;
            
            const stylePrompts = {
                professional: 'professional, clean, corporate style, high quality',
                casual: 'casual, friendly, approachable style, vibrant',
                creative: 'creative, artistic, vibrant colors, unique',
                motivational: 'inspiring, energetic, motivational style, powerful'
            };
            
            const fullPrompt = `${prompt}, ${stylePrompts[style]}, 4k, detailed`;
            
            const output = await replicate.run(
                "stability-ai/stable-diffusion:27b93a2413e7f36cd83da926f3656280b2931564ff050bf9575f1fdf9bcd7478",
                {
                    input: {
                        prompt: fullPrompt,
                        width: 512,
                        height: 512,
                        num_inference_steps: 20
                    }
                }
            );
            
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    imageUrl: output[0],
                    prompt: fullPrompt,
                    provider: 'replicate'
                })
            };
        }

        if (path === '/generate-caption') {
            const { topic, platform, style } = body;
            
            const platformSpecs = {
                instagram: 'Instagram post with emojis, engaging and visual, 150-200 words',
                twitter: 'Twitter post, concise, under 280 characters, engaging',
                linkedin: 'LinkedIn post, professional tone, business-focused, 200-300 words',
                facebook: 'Facebook post, conversational and engaging, 100-150 words'
            };
            
            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [{
                    role: "user",
                    content: `Create a ${style} ${platformSpecs[platform]} about "${topic}"`
                }],
                max_tokens: 300,
                temperature: 0.7
            });
            
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    caption: completion.choices[0].message.content.trim()
                })
            };
        }

        if (path === '/generate-hashtags') {
            const { topic, platform } = body;
            
            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [{
                    role: "user",
                    content: `Generate 8-10 relevant hashtags for a ${platform} post about "${topic}". Return only hashtags separated by spaces.`
                }],
                max_tokens: 100,
                temperature: 0.5
            });
            
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    hashtags: completion.choices[0].message.content.trim()
                })
            };
        }

        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Not Found' })
        };

    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: error.message
            })
        };
    }
};