import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, Image, Video, Mic, Search, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface AnalysisResult {
  containsKeywords: boolean;
  detectedKeywords: string[];
  confidence: number;
  contentType: string;
  analysisDetails: string;
}

interface MultiAnalysisResult {
  overallMatch: boolean;
  results: AnalysisResult[];
  highestConfidence: number;
  matchingSources: string[];
}

export function ContentAnalyzer() {
  const [textContent, setTextContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [keywords, setKeywords] = useState('Mustafa Kadir, Enes Batur');
  const [results, setResults] = useState<MultiAnalysisResult | null>(null);

  const analyzeContentMutation = useMutation({
    mutationFn: async (data: { text: string; imageUrls: string[]; videoUrls: string[]; keywords: string[] }) => {
      const response = await apiRequest('POST', '/api/analyze-multi-content', data);
      return response.json();
    },
    onSuccess: (data) => {
      setResults(data);
    },
  });

  const handleAnalyze = () => {
    const keywordList = keywords.split(',').map(k => k.trim()).filter(k => k);
    const imageUrls = imageUrl ? [imageUrl] : [];
    const videoUrls = videoUrl ? [videoUrl] : [];

    analyzeContentMutation.mutate({
      text: textContent,
      imageUrls,
      videoUrls,
      keywords: keywordList
    });
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-red-600';
    if (confidence >= 0.6) return 'text-orange-600';
    if (confidence >= 0.4) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'Very High';
    if (confidence >= 0.6) return 'High';
    if (confidence >= 0.4) return 'Medium';
    return 'Low';
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="w-5 h-5 text-blue-600" />
          Comprehensive Content Analyzer
        </CardTitle>
        <p className="text-sm text-gray-600">
          Test OCR for images, speech-to-text for videos, and text analysis with AI-powered keyword detection
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords to Filter (comma-separated)
            </label>
            <Input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g., Mustafa Kadir, Enes Batur, specific keywords"
              className="w-full"
            />
          </div>

          <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="text" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Text
              </TabsTrigger>
              <TabsTrigger value="image" className="flex items-center gap-2">
                <Image className="w-4 h-4" />
                Image OCR
              </TabsTrigger>
              <TabsTrigger value="video" className="flex items-center gap-2">
                <Video className="w-4 h-4" />
                Video/Audio
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="text" className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Text Content
                </label>
                <Textarea
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Enter text content to analyze for keywords..."
                  rows={4}
                  className="w-full"
                />
              </div>
            </TabsContent>
            
            <TabsContent value="image" className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL (for OCR analysis)
                </label>
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  AI will extract and analyze all visible text in the image
                </p>
              </div>
              {imageUrl && (
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-2">Preview:</p>
                  <img 
                    src={imageUrl} 
                    alt="Preview" 
                    className="max-w-full h-48 object-contain border rounded"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="video" className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video URL (for content analysis)
                </label>
                <Input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=example or video URL"
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  AI will analyze video content, titles, and potential speech content
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Analyze Button */}
        <Button 
          onClick={handleAnalyze}
          disabled={analyzeContentMutation.isPending || (!textContent && !imageUrl && !videoUrl)}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {analyzeContentMutation.isPending ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Analyzing Content...
            </>
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Analyze Content
            </>
          )}
        </Button>

        {/* Results Section */}
        {results && (
          <div className="space-y-4 border-t pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Analysis Results</h3>
              <div className="flex items-center gap-2">
                {results.overallMatch ? (
                  <>
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <Badge variant="destructive">Content Would Be Blocked</Badge>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <Badge variant="secondary" className="bg-green-100 text-green-800">Content Allowed</Badge>
                  </>
                )}
              </div>
            </div>

            {results.overallMatch && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span className="font-medium text-red-800">Blocking Triggered</span>
                </div>
                <p className="text-sm text-red-700">
                  Keywords detected in: {results.matchingSources.join(', ')}
                </p>
                <div className="mt-2">
                  <div className="flex justify-between text-sm">
                    <span>Confidence Level: {getConfidenceText(results.highestConfidence)}</span>
                    <span>{Math.round(results.highestConfidence * 100)}%</span>
                  </div>
                  <Progress 
                    value={results.highestConfidence * 100} 
                    className="mt-1 h-2"
                  />
                </div>
              </div>
            )}

            <div className="space-y-3">
              {results.results.map((result, index) => (
                <Card key={index} className={`${result.containsKeywords ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {result.contentType === 'text' && <FileText className="w-4 h-4" />}
                        {result.contentType === 'image' && <Image className="w-4 h-4" />}
                        {result.contentType === 'video' && <Video className="w-4 h-4" />}
                        {result.contentType === 'audio' && <Mic className="w-4 h-4" />}
                        <span className="font-medium capitalize">{result.contentType} Analysis</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {result.containsKeywords ? (
                          <Badge variant="destructive">Keywords Found</Badge>
                        ) : (
                          <Badge variant="secondary">Clean</Badge>
                        )}
                        <span className={`text-sm font-medium ${getConfidenceColor(result.confidence)}`}>
                          {Math.round(result.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                    
                    {result.detectedKeywords.length > 0 && (
                      <div className="mb-2">
                        <span className="text-sm text-gray-600">Detected Keywords: </span>
                        {result.detectedKeywords.map((keyword, i) => (
                          <Badge key={i} variant="outline" className="mr-1 text-red-600 border-red-300">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <p className="text-sm text-gray-600">{result.analysisDetails}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Error Display */}
        {analyzeContentMutation.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="font-medium text-red-800">Analysis Failed</span>
            </div>
            <p className="text-sm text-red-700 mt-1">
              {(analyzeContentMutation.error as any)?.message || 'An error occurred during analysis'}
            </p>
          </div>
        )}

        {/* Usage Examples */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">Example Test Cases:</h4>
          <div className="text-sm text-blue-800 space-y-1">
            <p><strong>Text:</strong> "Check out this video by Mustafa Kadir about programming"</p>
            <p><strong>Image:</strong> Screenshot containing visible text with target keywords</p>
            <p><strong>Video:</strong> YouTube links where the creator name appears in title/description</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}