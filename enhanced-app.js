// Enhanced Social Media AI Application
class EnhancedSocialMediaAI extends SocialMediaAI {
    
    async generatePost() {
        const topic = document.getElementById('topic').value;
        const selectedPlatforms = Array.from(document.querySelectorAll('input[name="platforms"]:checked')).map(cb => cb.value);
        const style = document.querySelector('input[name="style"]:checked').value;

        if (!topic || selectedPlatforms.length === 0) {
            alert('Please enter a topic and select at least one platform');
            return;
        }

        this.showLoading();

        try {
            // Generate image once for all platforms
            const imageUrl = await this.generateImage(topic, style);
            
            // Generate platform-specific content
            const results = {};
            for (const platform of selectedPlatforms) {
                const [caption, hashtags] = await Promise.all([
                    this.generateCaption(topic, platform, style),
                    this.generateHashtags(topic, platform)
                ]);
                
                results[platform] = { caption, hashtags };
            }

            this.showMultiPreview(imageUrl, results, { topic, platforms: selectedPlatforms, style });
        } catch (error) {
            console.error('Error generating post:', error);
            alert('Error generating post. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    showMultiPreview(imageUrl, platformResults, postData) {
        document.getElementById('preview').style.display = 'none';
        
        const multiPreview = document.getElementById('multiPreview');
        document.getElementById('generatedImg').src = imageUrl;
        
        // Generate platform previews
        const platformPreviews = document.getElementById('platformPreviews');
        platformPreviews.innerHTML = '';
        
        Object.entries(platformResults).forEach(([platform, content]) => {
            const previewDiv = document.createElement('div');
            previewDiv.className = `platform-preview ${platform}`;
            previewDiv.innerHTML = `
                <h4>
                    <i class="fab fa-${platform}"></i>
                    ${platform.charAt(0).toUpperCase() + platform.slice(1)}
                </h4>
                <div class="caption">${content.caption}</div>
                <div class="hashtags">${content.hashtags}</div>
            `;
            platformPreviews.appendChild(previewDiv);
        });
        
        multiPreview.style.display = 'block';
        
        // Store current post data
        this.currentPost = { ...postData, imageUrl, platformResults, createdAt: new Date() };
    }

    async postToAllPlatforms() {
        if (!this.currentPost || !this.currentPost.platformResults) return;
        
        const platforms = this.currentPost.platforms;
        const results = [];
        
        for (const platform of platforms) {
            try {
                const content = {
                    imageUrl: this.currentPost.imageUrl,
                    caption: this.currentPost.platformResults[platform].caption,
                    text: this.currentPost.platformResults[platform].caption,
                    message: this.currentPost.platformResults[platform].caption
                };
                
                const response = await fetch(`/api/social/${platform}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(content)
                });
                
                const result = await response.json();
                results.push({ platform, success: result.success, data: result });
                
            } catch (error) {
                console.error(`Error posting to ${platform}:`, error);
                results.push({ platform, success: false, error: error.message });
            }
        }
        
        // Show results
        const successful = results.filter(r => r.success).length;
        const total = results.length;
        
        if (successful === total) {
            alert(`🎉 Successfully posted to all ${total} platforms!`);
        } else {
            alert(`📊 Posted to ${successful}/${total} platforms. Check console for details.`);
            console.log('Posting results:', results);
        }
        
        // Save successful posts
        results.filter(r => r.success).forEach(result => {
            const post = {
                ...this.currentPost,
                platform: result.platform,
                postedAt: new Date(),
                status: 'published',
                postId: result.data.postId,
                id: Date.now() + Math.random()
            };
            this.posts.push(post);
        });
        
        this.saveData();
        this.updateStats();
        this.resetForm();
    }
    
    async scheduleAllPosts() {
        if (!this.currentPost) return;
        
        const scheduleTime = prompt('Enter schedule time (e.g., "2024-01-15 14:30"):');
        if (!scheduleTime) return;
        
        this.currentPost.platforms.forEach(platform => {
            const scheduledPost = {
                ...this.currentPost,
                platform,
                scheduledFor: new Date(scheduleTime),
                status: 'scheduled',
                id: Date.now() + Math.random()
            };
            this.scheduledPosts.push(scheduledPost);
        });
        
        this.saveData();
        this.renderScheduledPosts();
        this.updateStats();
        
        alert(`📅 Scheduled ${this.currentPost.platforms.length} posts for ${scheduleTime}`);
    }
    
    saveAsDraft() {
        if (!this.currentPost) return;
        
        const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
        drafts.push({
            ...this.currentPost,
            status: 'draft',
            savedAt: new Date()
        });
        
        localStorage.setItem('drafts', JSON.stringify(drafts));
        alert('💾 Post saved as draft!');
    }
    
    async regenerateImage() {
        if (!this.currentPost) return;
        
        try {
            const newImageUrl = await this.generateImage(this.currentPost.topic, this.currentPost.style);
            document.getElementById('generatedImg').src = newImageUrl;
            this.currentPost.imageUrl = newImageUrl;
        } catch (error) {
            console.error('Error regenerating image:', error);
            alert('Error regenerating image. Please try again.');
        }
    }
    
    resetForm() {
        document.getElementById('postForm').reset();
        document.getElementById('multiPreview').style.display = 'none';
        document.getElementById('preview').style.display = 'block';
        this.currentPost = null;
    }
}

// Global functions for enhanced features
window.scheduleAllPosts = () => app.scheduleAllPosts();
window.postToAllPlatforms = () => app.postToAllPlatforms();
window.saveAsDraft = () => app.saveAsDraft();
window.regenerateImage = () => app.regenerateImage();

// Enhanced UI interactions
document.addEventListener('DOMContentLoaded', () => {
    // Advanced options toggle
    const toggleBtn = document.querySelector('.toggle-advanced');
    const advancedContent = document.querySelector('.advanced-content');
    
    if (toggleBtn && advancedContent) {
        toggleBtn.addEventListener('click', () => {
            const isVisible = advancedContent.style.display !== 'none';
            advancedContent.style.display = isVisible ? 'none' : 'block';
            toggleBtn.innerHTML = `<i class="fas fa-cog"></i> ${isVisible ? 'Show' : 'Hide'} Advanced Options`;
        });
    }
    
    // Tab functionality
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const platform = btn.dataset.platform;
            const previews = document.querySelectorAll('.platform-preview');
            
            if (platform === 'all') {
                previews.forEach(p => p.style.display = 'block');
            } else {
                previews.forEach(p => {
                    p.style.display = p.classList.contains(platform) ? 'block' : 'none';
                });
            }
        });
    });
});

// Initialize enhanced app
const app = new EnhancedSocialMediaAI();