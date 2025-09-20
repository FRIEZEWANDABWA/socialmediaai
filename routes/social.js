const express = require('express');
const axios = require('axios');
const router = express.Router();

// Post to Instagram
router.post('/instagram', async (req, res) => {
    try {
        const { imageUrl, caption } = req.body;
        const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
        const businessAccountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
        
        // Step 1: Create media object
        const mediaResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${businessAccountId}/media`,
            {
                image_url: imageUrl,
                caption: caption,
                access_token: accessToken
            }
        );
        
        const mediaId = mediaResponse.data.id;
        
        // Step 2: Publish media
        const publishResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${businessAccountId}/media_publish`,
            {
                creation_id: mediaId,
                access_token: accessToken
            }
        );
        
        res.json({
            success: true,
            platform: 'instagram',
            postId: publishResponse.data.id,
            message: 'Posted to Instagram successfully'
        });
        
    } catch (error) {
        console.error('Instagram posting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to post to Instagram',
            details: error.response?.data || error.message
        });
    }
});

// Post to Twitter/X
router.post('/twitter', async (req, res) => {
    try {
        const { text, imageUrl } = req.body;
        const bearerToken = process.env.TWITTER_BEARER_TOKEN;
        
        let mediaId = null;
        
        // Upload image if provided
        if (imageUrl) {
            // First download the image
            const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
            const imageBuffer = Buffer.from(imageResponse.data);
            
            // Upload to Twitter
            const mediaUpload = await axios.post(
                'https://upload.twitter.com/1.1/media/upload.json',
                {
                    media_data: imageBuffer.toString('base64')
                },
                {
                    headers: {
                        'Authorization': `Bearer ${bearerToken}`,
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );
            
            mediaId = mediaUpload.data.media_id_string;
        }
        
        // Create tweet
        const tweetData = { text };
        if (mediaId) {
            tweetData.media = { media_ids: [mediaId] };
        }
        
        const tweetResponse = await axios.post(
            'https://api.twitter.com/2/tweets',
            tweetData,
            {
                headers: {
                    'Authorization': `Bearer ${bearerToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        res.json({
            success: true,
            platform: 'twitter',
            postId: tweetResponse.data.data.id,
            message: 'Posted to Twitter successfully'
        });
        
    } catch (error) {
        console.error('Twitter posting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to post to Twitter',
            details: error.response?.data || error.message
        });
    }
});

// Post to LinkedIn
router.post('/linkedin', async (req, res) => {
    try {
        const { text, imageUrl } = req.body;
        const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
        const organizationId = process.env.LINKEDIN_ORGANIZATION_ID;
        
        const postData = {
            author: `urn:li:organization:${organizationId}`,
            lifecycleState: 'PUBLISHED',
            specificContent: {
                'com.linkedin.ugc.ShareContent': {
                    shareCommentary: {
                        text: text
                    },
                    shareMediaCategory: imageUrl ? 'IMAGE' : 'NONE'
                }
            },
            visibility: {
                'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
            }
        };
        
        // Add image if provided
        if (imageUrl) {
            postData.specificContent['com.linkedin.ugc.ShareContent'].media = [{
                status: 'READY',
                description: {
                    text: 'Generated content'
                },
                media: imageUrl,
                title: {
                    text: 'AI Generated Post'
                }
            }];
        }
        
        const response = await axios.post(
            'https://api.linkedin.com/v2/ugcPosts',
            postData,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                    'X-Restli-Protocol-Version': '2.0.0'
                }
            }
        );
        
        res.json({
            success: true,
            platform: 'linkedin',
            postId: response.data.id,
            message: 'Posted to LinkedIn successfully'
        });
        
    } catch (error) {
        console.error('LinkedIn posting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to post to LinkedIn',
            details: error.response?.data || error.message
        });
    }
});

// Post to Facebook
router.post('/facebook', async (req, res) => {
    try {
        const { message, imageUrl } = req.body;
        const accessToken = process.env.FACEBOOK_ACCESS_TOKEN;
        const pageId = process.env.FACEBOOK_PAGE_ID;
        
        const postData = {
            message: message,
            access_token: accessToken
        };
        
        if (imageUrl) {
            postData.url = imageUrl;
        }
        
        const response = await axios.post(
            `https://graph.facebook.com/v18.0/${pageId}/feed`,
            postData
        );
        
        res.json({
            success: true,
            platform: 'facebook',
            postId: response.data.id,
            message: 'Posted to Facebook successfully'
        });
        
    } catch (error) {
        console.error('Facebook posting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to post to Facebook',
            details: error.response?.data || error.message
        });
    }
});

// Multi-platform posting
router.post('/multi-post', async (req, res) => {
    try {
        const { platforms, content } = req.body;
        const results = [];
        
        for (const platform of platforms) {
            try {
                let result;
                
                switch (platform) {
                    case 'instagram':
                        result = await axios.post('/api/social/instagram', content);
                        break;
                    case 'twitter':
                        result = await axios.post('/api/social/twitter', { text: content.caption });
                        break;
                    case 'linkedin':
                        result = await axios.post('/api/social/linkedin', { text: content.caption, imageUrl: content.imageUrl });
                        break;
                    case 'facebook':
                        result = await axios.post('/api/social/facebook', { message: content.caption, imageUrl: content.imageUrl });
                        break;
                }
                
                results.push({
                    platform,
                    success: true,
                    data: result.data
                });
                
            } catch (error) {
                results.push({
                    platform,
                    success: false,
                    error: error.message
                });
            }
        }
        
        res.json({
            success: true,
            results: results,
            message: `Posted to ${results.filter(r => r.success).length}/${platforms.length} platforms`
        });
        
    } catch (error) {
        console.error('Multi-platform posting error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to post to multiple platforms',
            details: error.message
        });
    }
});

// Get posting analytics
router.get('/analytics', async (req, res) => {
    try {
        // This would typically fetch from your database
        // For now, return mock analytics
        res.json({
            success: true,
            analytics: {
                totalPosts: 45,
                platformBreakdown: {
                    instagram: 15,
                    twitter: 12,
                    linkedin: 10,
                    facebook: 8
                },
                engagement: {
                    likes: 1250,
                    comments: 89,
                    shares: 156
                },
                topPerformingPosts: [
                    { platform: 'instagram', engagement: 245, topic: 'AI Innovation' },
                    { platform: 'linkedin', engagement: 189, topic: 'Business Growth' }
                ]
            }
        });
        
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch analytics'
        });
    }
});

module.exports = router;