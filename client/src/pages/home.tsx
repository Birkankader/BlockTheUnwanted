import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, Code, Loader2, Eye, EyeOff, Search, Activity } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FilterSidebar } from '@/components/filter-sidebar';
import { PerformanceMonitor } from '@/components/performance-monitor';
import { FeedPost } from '@/components/feed-post';
import { ContentAnalyzer } from '@/components/content-analyzer';
import { BlockedContentLogs } from '@/components/blocked-content-logs';
import { useContentFilter } from '@/hooks/use-content-filter';
import { mockPosts } from '@/lib/mock-data';
import OCRTest from './ocr-test';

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
        <Tabs defaultValue="demo" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="demo" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Live Demo
            </TabsTrigger>
            <TabsTrigger value="analyzer" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Content Analyzer
            </TabsTrigger>
            <TabsTrigger value="ocr-test" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              OCR Test
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Blocked Logs
            </TabsTrigger>
            <TabsTrigger value="extension" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              Extension
            </TabsTrigger>
          </TabsList>

          {/* Live Demo Tab */}
          <TabsContent value="demo" className="space-y-6">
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
          </TabsContent>

          {/* Content Analyzer Tab */}
          <TabsContent value="analyzer" className="space-y-6">
            <ContentAnalyzer />
          </TabsContent>

          {/* OCR Test Tab */}
          <TabsContent value="ocr-test" className="space-y-6">
            <OCRTest />
          </TabsContent>

          {/* Blocked Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <BlockedContentLogs />
          </TabsContent>

          {/* Extension Tab */}
          <TabsContent value="extension" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-blue-600" />
                  Chrome Extension Installation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Quick Installation Steps:</h4>
                  <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                    <li>Download all files from the extension folder</li>
                    <li>Open Chrome and go to chrome://extensions/</li>
                    <li>Enable "Developer mode" (toggle in top-right)</li>
                    <li>Click "Load unpacked" and select the extension folder</li>
                    <li>Visit twitter.com or x.com to start filtering</li>
                  </ol>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-2">Enhanced Features:</h4>
                  <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
                    <li>Real-time OCR analysis for images containing text</li>
                    <li>Speech-to-text processing for video content</li>
                    <li>Multi-language keyword detection</li>
                    <li>Performance monitoring with sub-5ms processing</li>
                    <li>Comprehensive logging of blocked content</li>
                  </ul>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">Example Use Cases:</h4>
                  <div className="text-sm text-yellow-800 space-y-2">
                    <p><strong>Text Filtering:</strong> Direct mentions of "Mustafa Kadir" in tweets</p>
                    <p><strong>Image OCR:</strong> Screenshots containing the blocked keyword</p>
                    <p><strong>Video Analysis:</strong> YouTube videos where the name appears in title/description</p>
                    <p><strong>Mixed Content:</strong> Posts combining text, images, and videos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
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
