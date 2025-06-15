import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Plus, X, Eye, Trash, Download } from 'lucide-react';
import { useContentFilter } from '@/hooks/use-content-filter';

export function FilterSidebar() {
  const [newKeyword, setNewKeyword] = useState('');
  const {
    filteringEnabled,
    keywords,
    keywordsLoading,
    addingKeyword,
    addKeyword,
    removeKeyword,
    clearAllKeywords,
    toggleFiltering,
    toggleShowHidden,
    toggleDebugMode,
  } = useContentFilter();

  const handleAddKeyword = async () => {
    if (newKeyword.trim()) {
      await addKeyword(newKeyword);
      setNewKeyword('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddKeyword();
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Filter Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Master Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="enable-filtering" className="text-sm font-medium text-gray-700">
              Enable Filtering
            </Label>
            <Switch
              id="enable-filtering"
              checked={filteringEnabled}
              onCheckedChange={toggleFiltering}
              className="data-[state=checked]:bg-twitter-blue"
            />
          </div>

          {/* Add New Filter */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Add Creator/Keyword</Label>
            <div className="flex space-x-2">
              <Input
                type="text"
                placeholder="e.g., Enes Batur"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button 
                onClick={handleAddKeyword}
                disabled={addingKeyword || !newKeyword.trim()}
                size="sm"
                className="bg-twitter-blue hover:bg-blue-600"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Blocked Keywords List */}
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-3 block">Blocked Keywords</Label>
            <div className="space-y-2">
              {keywordsLoading ? (
                <div className="text-sm text-gray-500">Loading keywords...</div>
              ) : keywords.length === 0 ? (
                <div className="text-sm text-gray-500">No keywords blocked</div>
              ) : (
                keywords.map((keyword) => (
                  <div key={keyword.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">{keyword.keyword}</span>
                    <Button
                      onClick={() => removeKeyword(keyword.id)}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-red-500 p-1 h-auto"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={toggleShowHidden}
            variant="ghost"
            className="w-full justify-start text-sm font-medium text-gray-700 hover:text-twitter-blue hover:bg-blue-50"
          >
            <Eye className="mr-3 w-4 h-4 text-gray-400" />
            Show Hidden Content
          </Button>
          
          <Button
            onClick={clearAllKeywords}
            variant="ghost"
            className="w-full justify-start text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-red-50"
            disabled={keywords.length === 0}
          >
            <Trash className="mr-3 w-4 h-4 text-gray-400" />
            Clear All Filters
          </Button>
          
          <Button
            onClick={toggleDebugMode}
            variant="ghost"
            className="w-full justify-start text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
          >
            <Download className="mr-3 w-4 h-4 text-gray-400" />
            Developer Mode
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
