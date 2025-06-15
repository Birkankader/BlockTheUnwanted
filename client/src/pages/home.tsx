import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, Code, Loader2, Eye, EyeOff } from 'lucide-react';
import { FilterSidebar } from '@/components/filter-sidebar';
import { PerformanceMonitor } from '@/components/performance-monitor';
import { FeedPost } from '@/components/feed-post';
import { useContentFilter } from '@/hooks/use-content-filter';
import { mockPosts } from '@/lib/mock-data';

export default function Home() {
  const [showTemporaryContent, setShowTemporaryContent] = useState<string[]>([]);
  
  const {
    filteringEnabled,
    showHiddenContent,
    debugMode,
    filterPosts,
    toggleDebugMode,
  } = useContentFilter();

  const { filteredPosts, hiddenPosts } = filterPosts(mockPosts);

  const handleShowAnyway = (postId: string) => {
    setShowTemporaryContent(prev => [...prev, postId]);
  };

  const allVisiblePosts = [
    ...filteredPosts,
    ...hiddenPosts.filter(post => showHiddenContent || showTemporaryContent.includes(post.id))
  ].sort((a, b) => parseInt(a.id) - parseInt(b.id));

  const remainingHiddenCount = hiddenPosts.filter(
    post => !showHiddenContent && !showTemporaryContent.includes(post.id)
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-twitter-blue rounded-lg flex items-center justify-center">
              <Filter className="text-white w-4 h-4" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Content Filter</h1>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              Demo v1.0
            </Badge>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={toggleDebugMode}
              variant="ghost"
              className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              <Code className="mr-2 w-4 h-4" />
              Developer Mode
            </Button>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Extension Status:</span>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-600">Active</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <FilterSidebar />
            <PerformanceMonitor />
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-3">
            <Card>
              {/* Feed Header */}
              <CardHeader className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Mock Twitter Feed</h2>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Filtered:</span>
                      <Badge variant="destructive" className="bg-red-100 text-red-800">
                        {hiddenPosts.length}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Visible:</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {filteredPosts.length}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>

              {/* Feed Content */}
              <CardContent className="p-0">
                <div className="divide-y divide-gray-200">
                  {allVisiblePosts.map((post) => {
                    const isHidden = hiddenPosts.some(hp => hp.id === post.id);
                    const isTemporarilyShown = showTemporaryContent.includes(post.id);
                    
                    return (
                      <div key={post.id} className={isHidden && !isTemporarilyShown ? "bg-red-50" : ""}>
                        <FeedPost
                          post={post}
                          isFiltered={isHidden && !showHiddenContent && !isTemporarilyShown}
                          onShowAnyway={() => handleShowAnyway(post.id)}
                        />
                      </div>
                    );
                  })}

                  {/* Hidden Content Notification */}
                  {remainingHiddenCount > 0 && (
                    <div className="p-6 bg-yellow-50 border-l-4 border-yellow-400">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <EyeOff className="text-yellow-600 w-5 h-5" />
                          <div>
                            <p className="font-medium text-yellow-800">
                              {remainingHiddenCount} post{remainingHiddenCount !== 1 ? 's' : ''} hidden by content filters
                            </p>
                            <p className="text-sm text-yellow-700">
                              Contains blocked keywords
                            </p>
                          </div>
                        </div>
                        <Button
                          onClick={() => setShowTemporaryContent(hiddenPosts.map(p => p.id))}
                          className="bg-yellow-200 text-yellow-800 hover:bg-yellow-300"
                        >
                          <Eye className="mr-2 w-4 h-4" />
                          Show Hidden Posts
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Load More */}
                <div className="p-6 border-t border-gray-200 text-center">
                  <Button
                    variant="secondary"
                    className="bg-gray-100 text-gray-700 hover:bg-gray-200"
                  >
                    <Loader2 className="mr-2 w-4 h-4" />
                    Load More Posts
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Debug Panel */}
      {debugMode && (
        <div className="fixed bottom-6 right-6 bg-dark-navy text-white rounded-lg p-4 shadow-2xl max-w-sm">
          <h4 className="font-semibold mb-3 text-sm">Debug Console</h4>
          <div className="space-y-2 text-xs font-mono">
            <div className="text-green-400">✓ Content filtering active</div>
            <div className="text-green-400">✓ DOM scanning: 2.3ms</div>
            <div className="text-yellow-400">⚠ {hiddenPosts.length} elements filtered</div>
            <div className="text-blue-400">ℹ Local storage: 2.1KB used</div>
            <div className="text-blue-400">ℹ Filtering enabled: {filteringEnabled ? 'Yes' : 'No'}</div>
          </div>
          <Button
            onClick={() => console.clear()}
            size="sm"
            className="mt-3 bg-gray-600 text-white hover:bg-gray-500"
          >
            Clear Log
          </Button>
        </div>
      )}
    </div>
  );
}
