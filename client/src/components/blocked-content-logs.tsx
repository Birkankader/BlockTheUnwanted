import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, FileText, Image, Video, Mic, Search, Download, Trash2, Clock, Target } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';

interface BlockedContent {
  id: string;
  timestamp: string;
  contentType: 'text' | 'image' | 'video' | 'audio' | 'mixed';
  originalContent: {
    text?: string;
    imageUrls?: string[];
    videoUrls?: string[];
    metadata?: any;
  };
  matchedKeywords: string[];
  confidence: number;
  source: 'twitter' | 'web' | 'extension';
  blocked: boolean;
  reason: string;
}

interface ContentStats {
  totalBlocked: number;
  blockedToday: number;
  blockedByType: Record<string, number>;
  topKeywords: Array<{ keyword: string; count: number }>;
  averageConfidence: number;
}

export function BlockedContentLogs() {
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  // Fetch blocked content logs
  const { data: blockedContent = [], isLoading: logsLoading } = useQuery<BlockedContent[]>({
    queryKey: ['/api/blocked-content'],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // Fetch content statistics
  const { data: stats, isLoading: statsLoading } = useQuery<ContentStats>({
    queryKey: ['/api/content-stats'],
    refetchInterval: 10000,
  });

  // Search logs mutation
  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest('GET', `/api/search-logs?q=${encodeURIComponent(query)}`);
      return response.json();
    },
  });

  // Clear logs mutation
  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('DELETE', '/api/blocked-content');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/blocked-content'] });
      queryClient.invalidateQueries({ queryKey: ['/api/content-stats'] });
    },
  });

  // Export logs mutation
  const exportMutation = useMutation({
    mutationFn: async (format: 'json' | 'csv') => {
      const response = await apiRequest('GET', `/api/export-logs?format=${format}`);
      return { data: await response.text(), format };
    },
    onSuccess: ({ data, format }) => {
      const blob = new Blob([data], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `blocked-content.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchMutation.mutate(searchQuery);
    }
  };

  const displayedContent = searchMutation.data || blockedContent;

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'text': return <FileText className="w-4 h-4" />;
      case 'image': return <Image className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'audio': return <Mic className="w-4 h-4" />;
      case 'mixed': return <Target className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-red-100 text-red-800';
    if (confidence >= 0.6) return 'bg-orange-100 text-orange-800';
    if (confidence >= 0.4) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-6">
      {/* Statistics Overview */}
      {stats && !statsLoading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Blocked</p>
                  <p className="text-2xl font-bold text-red-600">{stats.totalBlocked}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Blocked Today</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.blockedToday}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Confidence</p>
                  <p className="text-2xl font-bold text-blue-600">{Math.round(stats.averageConfidence * 100)}%</p>
                </div>
                <Target className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Top Keyword</p>
                  <p className="text-lg font-bold text-purple-600 truncate">
                    {stats.topKeywords[0]?.keyword || 'None'}
                  </p>
                </div>
                <Search className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Blocked Content Logs
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => exportMutation.mutate('json')}
                disabled={exportMutation.isPending}
                variant="outline"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Export JSON
              </Button>
              <Button
                onClick={() => exportMutation.mutate('csv')}
                disabled={exportMutation.isPending}
                variant="outline"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button
                onClick={() => clearLogsMutation.mutate()}
                disabled={clearLogsMutation.isPending}
                variant="destructive"
                size="sm"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="flex gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search logs by keyword, content, or reason..."
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={searchMutation.isPending}>
              <Search className="w-4 h-4" />
            </Button>
          </div>

          {/* Content Type Breakdown */}
          {stats && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Content Types Blocked</h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {Object.entries(stats.blockedByType).map(([type, count]) => (
                  <div key={type} className="flex items-center gap-2">
                    {getContentTypeIcon(type)}
                    <span className="text-sm capitalize">{type}:</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Logs Display */}
          <Tabs defaultValue="recent" className="w-full">
            <TabsList>
              <TabsTrigger value="recent">Recent Blocks</TabsTrigger>
              <TabsTrigger value="keywords">Top Keywords</TabsTrigger>
            </TabsList>
            
            <TabsContent value="recent" className="space-y-4">
              <ScrollArea className="h-96 w-full">
                {logsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : displayedContent.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    No blocked content logs found
                  </div>
                ) : (
                  <div className="space-y-3">
                    {displayedContent.map((item: BlockedContent) => (
                      <Card key={item.id} className="border-red-200">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {getContentTypeIcon(item.contentType)}
                              <span className="font-medium capitalize">{item.contentType}</span>
                              <Badge variant="outline" className="text-xs">
                                {item.source}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <Badge className={getConfidenceColor(item.confidence)}>
                                {Math.round(item.confidence * 100)}% confidence
                              </Badge>
                              <p className="text-xs text-gray-500 mt-1">
                                {format(new Date(item.timestamp), 'MMM dd, HH:mm:ss')}
                              </p>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <p className="text-sm text-gray-700">{item.reason}</p>
                            
                            <div className="flex flex-wrap gap-1">
                              {item.matchedKeywords.map((keyword, i) => (
                                <Badge key={i} variant="destructive" className="text-xs">
                                  {keyword}
                                </Badge>
                              ))}
                            </div>
                            
                            {item.originalContent.text && (
                              <div className="bg-gray-50 rounded p-2 mt-2">
                                <p className="text-xs text-gray-600 mb-1">Original Text:</p>
                                <p className="text-sm text-gray-800 italic">
                                  "{item.originalContent.text.substring(0, 200)}..."
                                </p>
                              </div>
                            )}
                            
                            {item.originalContent.imageUrls && item.originalContent.imageUrls.length > 0 && (
                              <div className="bg-gray-50 rounded p-2 mt-2">
                                <p className="text-xs text-gray-600 mb-1">Images Analyzed:</p>
                                <div className="flex flex-wrap gap-1">
                                  {item.originalContent.imageUrls.map((url, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      Image {i + 1}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {item.originalContent.videoUrls && item.originalContent.videoUrls.length > 0 && (
                              <div className="bg-gray-50 rounded p-2 mt-2">
                                <p className="text-xs text-gray-600 mb-1">Videos Analyzed:</p>
                                <div className="flex flex-wrap gap-1">
                                  {item.originalContent.videoUrls.map((url, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      Video {i + 1}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="keywords" className="space-y-4">
              {stats?.topKeywords && stats.topKeywords.length > 0 ? (
                <div className="space-y-3">
                  {stats.topKeywords.slice(0, 10).map((item, index) => (
                    <div key={item.keyword} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-semibold text-gray-500">#{index + 1}</span>
                        <span className="font-medium">{item.keyword}</span>
                      </div>
                      <Badge variant="outline" className="bg-red-100 text-red-800">
                        {item.count} blocks
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  No keyword statistics available
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}