const express = require('express');
const OpenAI = require('openai');
const Replicate = require('replicate');
const router = express.Router();

// Initialize AI services
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN
});

// Banana.dev alternative
const axios = require('axios');
const useBanana = !process.env.REPLICATE_API_TOKEN && process.env.BANANA_API_KEY;
const useGemini = process.env.GEMINI_API_KEY;

// Generate image using DALL-E, Banana.dev or Replicate
router.post('/generate-image', async (req, res) => {
    try {
        const { prompt, style = 'professional' } = req.body;
        
        const stylePrompts = {
            professional: 'professional, clean, corporate style, high quality',
            casual: 'casual, friendly, approachable style, vibrant',
            creative: 'creative, artistic, vibrant colors, unique',
            motivational: 'inspiring, energetic, motivational style, powerful'
        };
        
        const fullPrompt = `${prompt}, ${stylePrompts[style]}, 4k, detailed`;
        let imageUrl;
        let provider;
        
        if (process.env.OPENAI_API_KEY && !process.env.REPLICATE_API_TOKEN && !useBanana) {
            // Use OpenAI DALL-E
            const response = await openai.images.generate({
                model: "dall-e-3",
                prompt: fullPrompt,
                n: 1,
                size: "1024x1024"
            });
            imageUrl = response.data[0].url;
            provider = 'dall-e';
        } else if (useBanana) {
            // Use Banana.dev
            const response = await axios.post('https://api.banana.dev/start/v4/', {
                apiKey: process.env.BANANA_API_KEY,
                modelKey: process.env.BANANA_MODEL_KEY,
                modelInputs: {
                    prompt: fullPrompt,
                    num_inference_steps: 20,
                    guidance_scale: 7.5,
                    width: 512,
                    height: 512
                }
            });
            imageUrl = response.data.modelOutputs[0].image_base64;
            provider = 'banana';
        } else {
            // Use Replicate
            const output = await replicate.run(
                "stability-ai/stable-diffusion:27b93a2413e7f36cd83da926f3656280b2931564ff050bf9575f1fdf9bcd7478",
                {
                    input: {
                        prompt: fullPrompt,
                        width: 512,
                        height: 512,
                        num_inference_steps: 20,
                        guidance_scale: 7.5
                    }
                }
            );
            imageUrl = output[0];
            provider = 'replicate';
        }
        
        res.json({ 
            success: true, 
            imageUrl: imageUrl,
            prompt: fullPrompt,
            provider: provider
        });
        
    } catch (error) {
        console.error('Image generation error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to generate image',
            details: error.message 
        });
    }
});

// Generate caption using OpenAI
router.post('/generate-caption', async (req, res) => {
    try {
        const { topic, platform, style, customMessage } = req.body;
        
        const platformSpecs = {
            instagram: 'Instagram post with emojis, engaging and visual, 150-200 words',
            twitter: 'Twitter post, concise, under 280 characters, engaging',
            linkedin: 'LinkedIn post, professional tone, business-focused, 200-300 words',
            facebook: 'Facebook post, conversational and engaging, 100-150 words'
        };
        
        const styleGuides = {
            professional: 'Use professional language, focus on expertise and value',
            casual: 'Use friendly, conversational tone with personality',
            creative: 'Be creative, use metaphors and storytelling',
            motivational: 'Be inspiring and encouraging, focus on growth'
        };
        
        let prompt = `Create a ${style} ${platformSpecs[platform]} about "${topic}". 
        ${styleGuides[style]}. Make it engaging and shareable.`;
        
        if (customMessage) {
            prompt += ` Also incorporate this custom message or context: "${customMessage}"`;
        }
        
        let completion;
        
        if (useGemini) {
            const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
                contents: [{
                    parts: [{
                        text: `You are an expert social media content creator. ${prompt}`
                    }]
                }]
            });
            completion = { choices: [{ message: { content: response.data.candidates[0].content.parts[0].text } }] };
        } else {
            completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert social media content creator. Create engaging, platform-appropriate content that drives engagement."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 300,
                temperature: 0.7
            });
        }
        
        res.json({ 
            success: true, 
            caption: completion.choices[0].message.content.trim()
        });
        
    } catch (error) {
        console.error('Caption generation error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to generate caption',
            details: error.message 
        });
    }
});

// Generate hashtags using OpenAI
router.post('/generate-hashtags', async (req, res) => {
    try {
        const { topic, platform } = req.body;
        
        const prompt = `Generate 8-10 relevant, trending hashtags for a ${platform} post about "${topic}". 
        Include a mix of popular and niche hashtags. Return only hashtags separated by spaces, starting with #.`;
        
        let completion;
        
        if (useGemini) {
            const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
                contents: [{
                    parts: [{
                        text: `You are a hashtag expert. ${prompt}`
                    }]
                }]
            });
            completion = { choices: [{ message: { content: response.data.candidates[0].content.parts[0].text } }] };
        } else {
            completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a hashtag expert. Generate relevant, trending hashtags that will maximize reach and engagement."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 100,
                temperature: 0.5
            });
        }
        
        res.json({ 
            success: true, 
            hashtags: completion.choices[0].message.content.trim()
        });
        
    } catch (error) {
        console.error('Hashtag generation error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to generate hashtags',
            details: error.message 
        });
    }
});

// Generate complete post (image + caption + hashtags)
router.post('/generate-complete-post', async (req, res) => {
    try {
        const { topic, platform, style } = req.body;
        
        // Generate image
        let imagePromise;
        if (useBanana) {
            imagePromise = axios.post('https://api.banana.dev/start/v4/', {
                apiKey: process.env.BANANA_API_KEY,
                modelKey: process.env.BANANA_MODEL_KEY,
                modelInputs: {
                    prompt: `${topic}, ${style} style, high quality, 4k`,
                    num_inference_steps: 20,
                    width: 512,
                    height: 512
                }
            });
        } else {
            imagePromise = replicate.run(
                "stability-ai/stable-diffusion:27b93a2413e7f36cd83da926f3656280b2931564ff050bf9575f1fdf9bcd7478",
                {
                    input: {
                        prompt: `${topic}, ${style} style, high quality, 4k`,
                        width: 512,
                        height: 512,
                        num_inference_steps: 20
                    }
                }
            );
        }
        
        // Generate all content in parallel
        const [imageResult, captionResult, hashtagsResult] = await Promise.all([
            imagePromise,
            
            // Caption generation
            openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "Create engaging social media content."
                    },
                    {
                        role: "user",
                        content: `Create a ${style} ${platform} post about "${topic}"`
                    }
                ],
                max_tokens: 200,
                temperature: 0.7
            }),
            
            // Hashtags generation
            openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "user",
                        content: `Generate 8 hashtags for ${platform} about "${topic}"`
                    }
                ],
                max_tokens: 80,
                temperature: 0.5
            })
        ]);
        
        const imageUrl = useBanana ? imageResult.data.modelOutputs[0].image_base64 : imageResult[0];
        
        res.json({
            success: true,
            post: {
                imageUrl: imageUrl,
                caption: captionResult.choices[0].message.content.trim(),
                hashtags: hashtagsResult.choices[0].message.content.trim(),
                topic,
                platform,
                style,
                provider: useBanana ? 'banana' : 'replicate',
                createdAt: new Date().toISOString()
            }
        });
        
    } catch (error) {
        console.error('Complete post generation error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to generate complete post',
            details: error.message 
        });
    }
});

module.exports = router;