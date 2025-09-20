const axios = require('axios');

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

    const path = event.path.replace('/.netlify/functions/social', '');
    const body = JSON.parse(event.body || '{}');

    try {
        // For demo purposes, return success without actual posting
        // In production, implement actual social media API calls
        
        const platform = path.replace('/', '');
        
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                platform: platform,
                postId: `demo_${Date.now()}`,
                message: `Demo: Would post to ${platform} successfully`
            })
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