import fetch from 'node-fetch';

export async function getTrendingReddit() {
    const res = await fetch('https://www.reddit.com/r/all/hot.json?limit=20', {
        headers: { 'User-Agent': 'TrendMarketApp/1.0' }
    });
    const data = await res.json();
    return data.data.children.map(post => ({
        postId: post.data.id,
        title: post.data.title,
        subreddit: post.data.subreddit,
        ups: post.data.ups
    }));
}

export default getTrendingReddit;
getTrendingReddit().then(console.log);