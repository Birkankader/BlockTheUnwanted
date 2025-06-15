export interface MockPost {
  id: string;
  author: {
    name: string;
    username: string;
    avatar: string;
    verified?: boolean;
  };
  content: string;
  timestamp: string;
  engagement: {
    comments: number;
    retweets: number;
    likes: number;
  };
  media?: {
    type: 'youtube' | 'image' | 'video';
    url: string;
    title?: string;
    description?: string;
    hasTextOverlay?: boolean;
    containsKeywords?: boolean;
  };
}

export const mockPosts: MockPost[] = [
  {
    id: '1',
    author: {
      name: 'Tech Enthusiast',
      username: 'techguru',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
      verified: true,
    },
    content: 'Just launched a new React project! The developer experience has improved so much over the years. What\'s your favorite React feature? 🚀',
    timestamp: '2h',
    engagement: { comments: 12, retweets: 8, likes: 34 },
  },
  {
    id: '2',
    author: {
      name: 'Enes Batur',
      username: 'enesbatur',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
      verified: true,
    },
    content: 'Check out my latest YouTube video! 🎬',
    timestamp: '1h',
    engagement: { comments: 45, retweets: 23, likes: 156 },
    media: {
      type: 'youtube',
      url: 'https://www.youtube.com/watch?v=example',
      title: 'Latest YouTube Video',
      description: 'youtube.com/watch?v=example',
    },
  },
  {
    id: '3',
    author: {
      name: 'Creative Mind',
      username: 'creativemind',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b79512da?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'Amazing tutorial on web development! Worth watching 📚',
    timestamp: '3h',
    engagement: { comments: 28, retweets: 67, likes: 189 },
    media: {
      type: 'youtube',
      url: 'https://www.youtube.com/watch?v=tutorial',
      title: 'Complete Web Development Tutorial',
      description: 'youtube.com/watch?v=tutorial',
    },
  },
  {
    id: '4',
    author: {
      name: 'Dev Community',
      username: 'devcommunity',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
      verified: true,
    },
    content: 'PSA: Remember to test your code on different browsers! Cross-browser compatibility is still important in 2025 🌐',
    timestamp: '4h',
    engagement: { comments: 31, retweets: 78, likes: 245 },
  },
  {
    id: '5',
    author: {
      name: 'UI Designer',
      username: 'uidesigner',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'Color theory tip: Use the 60-30-10 rule for balanced color schemes. 60% dominant color, 30% secondary, 10% accent ✨',
    timestamp: '5h',
    engagement: { comments: 15, retweets: 42, likes: 98 },
  },
  {
    id: '6',
    author: {
      name: 'specific_creator',
      username: 'specificcreator',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'This content contains the specific_creator keyword that should be filtered',
    timestamp: '6h',
    engagement: { comments: 5, retweets: 2, likes: 10 },
  },
  {
    id: '8',
    author: {
      name: 'Content Creator',
      username: 'contentmaker',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'Check out this screenshot from my latest project! The interface looks amazing.',
    timestamp: '4h',
    engagement: { comments: 18, retweets: 12, likes: 67 },
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
      title: 'Project Screenshot',
      description: 'Screenshot containing text "Mustafa Kadir - Lead Developer" in the interface',
      hasTextOverlay: true,
      containsKeywords: true
    },
  },
  {
    id: '9',
    author: {
      name: 'Video Producer',
      username: 'videocreator',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b79512da?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'New video is live! Thanks to everyone who contributed to this project.',
    timestamp: '2h',
    engagement: { comments: 34, retweets: 28, likes: 156 },
    media: {
      type: 'video',
      url: 'https://example.com/video-with-speech',
      title: 'Project Collaboration Video',
      description: 'Video where "Mustafa Kadir" is mentioned in the speech and credits',
      hasTextOverlay: true,
      containsKeywords: true
    },
  },
  {
    id: '10',
    author: {
      name: 'Designer',
      username: 'uiuxdesigner',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'Working on some exciting new designs. Here\'s a preview of the team credits page.',
    timestamp: '1h',
    engagement: { comments: 25, retweets: 19, likes: 89 },
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1586936893354-362ad6ae47ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
      title: 'Design Preview',
      description: 'Design mockup showing "Enes Batur" in the team members section',
      hasTextOverlay: true,
      containsKeywords: true
    },
  },
  {
    id: '7',
    author: {
      name: 'Startup Founder',
      username: 'startuplife',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&h=150',
    },
    content: 'Building a startup is 10% inspiration and 90% execution. Focus on solving real problems! 💪',
    timestamp: '7h',
    engagement: { comments: 22, retweets: 55, likes: 123 },
  },
];
