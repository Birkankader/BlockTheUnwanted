import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { FilterKeyword, FilterStats } from '@shared/schema';
import type { MockPost } from '@/lib/mock-data';

export function useContentFilter() {
  const [filteringEnabled, setFilteringEnabled] = useState(true);
  const [showHiddenContent, setShowHiddenContent] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const queryClient = useQueryClient();

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('contentFilterSettings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        setFilteringEnabled(settings.filteringEnabled ?? true);
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('contentFilterSettings', JSON.stringify({
      filteringEnabled,
    }));
  }, [filteringEnabled]);

  // Fetch keywords
  const { data: keywords = [], isLoading: keywordsLoading } = useQuery<FilterKeyword[]>({
    queryKey: ['/api/filter-keywords'],
  });

  // Fetch stats
  const { data: stats, isLoading: statsLoading } = useQuery<FilterStats>({
    queryKey: ['/api/filter-stats'],
  });

  // Add keyword mutation
  const addKeywordMutation = useMutation({
    mutationFn: async (keyword: string) => {
      const response = await apiRequest('POST', '/api/filter-keywords', {
        keyword,
        userId: null,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/filter-keywords'] });
    },
  });

  // Remove keyword mutation
  const removeKeywordMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('DELETE', `/api/filter-keywords/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/filter-keywords'] });
    },
  });

  // Update stats mutation
  const updateStatsMutation = useMutation({
    mutationFn: async (statsUpdate: Partial<FilterStats>) => {
      const response = await apiRequest('PATCH', '/api/filter-stats', statsUpdate);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/filter-stats'] });
    },
  });

  // Filter posts based on keywords
  const filterPosts = useMemo(() => {
    return (posts: MockPost[]) => {
      if (!filteringEnabled) {
        return { filteredPosts: posts, hiddenPosts: [] };
      }

      const keywordList = keywords.map(k => k.keyword.toLowerCase());
      const filteredPosts: MockPost[] = [];
      const hiddenPosts: MockPost[] = [];

      posts.forEach(post => {
        const searchText = `${post.author.name} ${post.author.username} ${post.content}`.toLowerCase();
        const isFiltered = keywordList.some(keyword => searchText.includes(keyword));

        if (isFiltered) {
          hiddenPosts.push(post);
        } else {
          filteredPosts.push(post);
        }
      });

      return { filteredPosts, hiddenPosts };
    };
  }, [keywords, filteringEnabled]);

  const addKeyword = async (keyword: string) => {
    if (keyword.trim() && !keywords.find(k => k.keyword.toLowerCase() === keyword.toLowerCase())) {
      await addKeywordMutation.mutateAsync(keyword.trim());
    }
  };

  const removeKeyword = async (id: number) => {
    await removeKeywordMutation.mutateAsync(id);
  };

  const clearAllKeywords = async () => {
    for (const keyword of keywords) {
      await removeKeywordMutation.mutateAsync(keyword.id);
    }
  };

  const toggleFiltering = () => {
    setFilteringEnabled(!filteringEnabled);
  };

  const toggleShowHidden = () => {
    setShowHiddenContent(!showHiddenContent);
  };

  const toggleDebugMode = () => {
    setDebugMode(!debugMode);
  };

  return {
    // State
    filteringEnabled,
    showHiddenContent,
    debugMode,
    keywords,
    stats,
    
    // Loading states
    keywordsLoading,
    statsLoading,
    addingKeyword: addKeywordMutation.isPending,
    removingKeyword: removeKeywordMutation.isPending,
    
    // Functions
    filterPosts,
    addKeyword,
    removeKeyword,
    clearAllKeywords,
    toggleFiltering,
    toggleShowHidden,
    toggleDebugMode,
    updateStats: updateStatsMutation.mutateAsync,
  };
}
