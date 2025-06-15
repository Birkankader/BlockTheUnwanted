import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MessageCircle, Repeat2, CheckCircle } from 'lucide-react';
import type { MockPost } from '@/lib/mock-data';

interface FeedPostProps {
  post: MockPost;
  isFiltered?: boolean;
  onShowAnyway?: () => void;
}

export function FeedPost({ post, isFiltered = false, onShowAnyway }: FeedPostProps) {
  if (isFiltered) {
    return (
      <Card className="p-6 bg-red-50 border-l-4 border-red-400 relative">
        <div className="absolute top-4 right-4">
          <Badge variant="destructive" className="bg-red-200 text-red-800">
            FILTERED
          </Badge>
        </div>
        <div className="flex space-x-3">
          <img 
            src={post.author.avatar} 
            alt={`${post.author.name} profile`}
            className="w-12 h-12 rounded-full opacity-50" 
          />
          <div className="flex-1 opacity-50">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-gray-900">{post.author.name}</h3>
              {post.author.verified && (
                <CheckCircle className="w-4 h-4 text-blue-500" />
              )}
              <span className="text-gray-500 text-sm">@{post.author.username}</span>
            </div>
            <p className="text-gray-700 mb-3">{post.content}</p>
            {post.media && (
              <div className="border border-gray-300 rounded-lg p-3 bg-white/50">
                <p className="text-sm text-gray-600">{post.media.type === 'youtube' ? 'YouTube Video Preview' : 'Media Content'}</p>
              </div>
            )}
          </div>
        </div>
        <div className="mt-3 text-center">
          <Button 
            onClick={onShowAnyway}
            variant="secondary"
            size="sm"
            className="bg-gray-600 text-white hover:bg-gray-700"
          >
            Show Anyway
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex space-x-3">
        <img 
          src={post.author.avatar} 
          alt={`${post.author.name} profile`}
          className="w-12 h-12 rounded-full" 
        />
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-gray-900">{post.author.name}</h3>
            {post.author.verified && (
              <CheckCircle className="w-4 h-4 text-blue-500" />
            )}
            <span className="text-gray-500 text-sm">@{post.author.username}</span>
            <span className="text-gray-500 text-sm">·</span>
            <span className="text-gray-500 text-sm">{post.timestamp}</span>
          </div>
          <p className="text-gray-900 mb-3">{post.content}</p>
          
          {post.media && (
            <div className="border border-gray-300 rounded-lg overflow-hidden mb-3">
              {post.media.type === 'youtube' ? (
                <>
                  <img 
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=450"
                    alt="YouTube video thumbnail"
                    className="w-full h-48 object-cover" 
                  />
                  <div className="p-3 bg-white">
                    <h4 className="font-medium text-gray-900 text-sm">{post.media.title}</h4>
                    <p className="text-gray-600 text-xs mt-1">{post.media.description}</p>
                  </div>
                </>
              ) : (
                <img 
                  src={post.media.url} 
                  alt="Media content"
                  className="w-full h-auto" 
                />
              )}
            </div>
          )}
          
          <div className="flex items-center space-x-6 text-gray-500">
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex items-center space-x-2 hover:text-blue-500 transition-colors p-0 h-auto"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm">{post.engagement.comments}</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex items-center space-x-2 hover:text-green-500 transition-colors p-0 h-auto"
            >
              <Repeat2 className="w-4 h-4" />
              <span className="text-sm">{post.engagement.retweets}</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex items-center space-x-2 hover:text-red-500 transition-colors p-0 h-auto"
            >
              <Heart className="w-4 h-4" />
              <span className="text-sm">{post.engagement.likes}</span>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
