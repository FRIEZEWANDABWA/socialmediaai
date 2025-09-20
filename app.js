class SocialMediaAI {
    constructor() {
        this.posts = JSON.parse(localStorage.getItem('socialMediaPosts')) || [];
        this.scheduledPosts = JSON.parse(localStorage.getItem('scheduledPosts')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateStats();
        this.renderScheduledPosts();
    }

    setupEventListeners() {
        document.getElementById('postForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.generatePost();
        });
    }

    async generatePost() {
        const topic = document.getElementById('topic').value;
        const platform = document.getElementById('platform').value;
        const style = document.getElementById('style').value;

        if (!topic || !platform) {
            alert('Please fill in all required fields');
            return;
        }

        this.showLoading();

        try {
            // Simulate API calls (replace with real APIs)
            const [imageUrl, caption, hashtags] = await Promise.all([
                this.generateImage(topic, style),
                this.generateCaption(topic, platform, style),
                this.generateHashtags(topic, platform)
            ]);

            this.showPreview(imageUrl, caption, hashtags, { topic, platform, style });
        } catch (error) {
            console.error('Error generating post:', error);
            alert('Error generating post. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    async generateImage(topic, style) {
        try {
            const response = await fetch('/api/ai/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: topic, style })
            });
            const data = await response.json();
            return data.success ? data.imageUrl : `https://picsum.photos/400/400?random=${Date.now()}`;
        } catch (error) {
            console.error('Image generation error:', error);
            return `https://picsum.photos/400/400?random=${Date.now()}`;
        }
    }

    async generateCaption(topic, platform, style) {
        try {
            const response = await fetch('/api/ai/generate-caption', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, platform, style })
            });
            const data = await response.json();
            return data.success ? data.caption : `Exploring ${topic} - innovation at its finest! 🚀`;
        } catch (error) {
            console.error('Caption generation error:', error);
            return `Exploring ${topic} - innovation at its finest! 🚀`;
        }
    }

    async generateHashtags(topic, platform) {
        try {
            const response = await fetch('/api/ai/generate-hashtags', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, platform })
            });
            const data = await response.json();
            return data.success ? data.hashtags : '#innovation #technology #business';
        } catch (error) {
            console.error('Hashtag generation error:', error);
            return '#innovation #technology #business';
        }
    }

    showPreview(imageUrl, caption, hashtags, postData) {
        document.getElementById('preview').style.display = 'none';
        
        const previewContent = document.getElementById('previewContent');
        document.getElementById('generatedImg').src = imageUrl;
        document.getElementById('generatedCaption').textContent = caption;
        document.getElementById('generatedHashtags').textContent = hashtags;
        
        previewContent.style.display = 'block';
        
        // Store current post data
        this.currentPost = { ...postData, imageUrl, caption, hashtags, createdAt: new Date() };
    }

    showLoading() {
        const preview = document.getElementById('preview');
        preview.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p style="margin-left: 15px; color: #667eea;">Generating content...</p>
            </div>
        `;
    }

    hideLoading() {
        const preview = document.getElementById('preview');
        preview.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-image"></i>
                <p>Generated content will appear here</p>
            </div>
        `;
    }

    schedulePost() {
        if (!this.currentPost) return;
        
        const scheduleTime = prompt('Enter schedule time (e.g., "2024-01-15 14:30"):');
        if (!scheduleTime) return;
        
        const scheduledPost = {
            ...this.currentPost,
            scheduledFor: new Date(scheduleTime),
            status: 'scheduled',
            id: Date.now()
        };
        
        this.scheduledPosts.push(scheduledPost);
        this.saveData();
        this.renderScheduledPosts();
        this.updateStats();
        
        alert('Post scheduled successfully!');
    }

    async postNow() {
        if (!this.currentPost) return;
        
        try {
            const platform = this.currentPost.platform;
            const content = {
                imageUrl: this.currentPost.imageUrl,
                caption: this.currentPost.caption,
                text: this.currentPost.caption,
                message: this.currentPost.caption
            };
            
            const response = await fetch(`/api/social/${platform}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(content)
            });
            
            const result = await response.json();
            
            if (result.success) {
                const post = {
                    ...this.currentPost,
                    postedAt: new Date(),
                    status: 'published',
                    postId: result.postId,
                    id: Date.now()
                };
                
                this.posts.push(post);
                this.saveData();
                this.updateStats();
                
                alert(`✅ Post published to ${platform} successfully!`);
            } else {
                alert(`❌ Failed to post to ${platform}: ${result.error}`);
            }
            
        } catch (error) {
            console.error('Posting error:', error);
            alert('❌ Error posting to social media. Check console for details.');
        }
        
        // Reset form
        document.getElementById('postForm').reset();
        document.getElementById('previewContent').style.display = 'none';
        document.getElementById('preview').style.display = 'block';
    }

    renderScheduledPosts() {
        const container = document.getElementById('scheduledPosts');
        
        if (this.scheduledPosts.length === 0) {
            container.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-calendar-times"></i>
                    <p>No scheduled posts</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.scheduledPosts.map(post => `
            <div class="scheduled-item">
                <h4>${post.topic} - ${post.platform}</h4>
                <p>Scheduled for: ${new Date(post.scheduledFor).toLocaleString()}</p>
                <p style="margin-top: 8px; font-size: 13px;">${post.caption.substring(0, 100)}...</p>
            </div>
        `).join('');
    }

    updateStats() {
        document.getElementById('totalPosts').textContent = this.posts.length;
        document.getElementById('scheduledCount').textContent = this.scheduledPosts.length;
        document.getElementById('publishedCount').textContent = this.posts.filter(p => p.status === 'published').length;
    }

    saveData() {
        localStorage.setItem('socialMediaPosts', JSON.stringify(this.posts));
        localStorage.setItem('scheduledPosts', JSON.stringify(this.scheduledPosts));
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Global functions for button clicks
window.schedulePost = () => app.schedulePost();
window.postNow = () => app.postNow();

// Initialize app
const app = new SocialMediaAI();