import type { ContentAnalysisResult } from './content-analyzer';

export interface BlockedContent {
  id: string;
  timestamp: Date;
  contentType: 'text' | 'image' | 'video' | 'audio' | 'mixed';
  originalContent: {
    text?: string;
    imageUrls?: string[];
    videoUrls?: string[];
    metadata?: any;
  };
  analysisResults: ContentAnalysisResult[];
  matchedKeywords: string[];
  confidence: number;
  source: 'twitter' | 'web' | 'extension';
  userId?: number;
  blocked: boolean;
  reason: string;
}

export class ContentLogger {
  private blockedContent: Map<string, BlockedContent> = new Map();
  private logRetentionDays = 30;

  // Log blocked content
  logBlockedContent(
    contentId: string,
    contentType: BlockedContent['contentType'],
    originalContent: BlockedContent['originalContent'],
    analysisResults: ContentAnalysisResult[],
    matchedKeywords: string[],
    source: BlockedContent['source'] = 'web',
    userId?: number
  ): BlockedContent {
    const confidence = Math.max(...analysisResults.map(r => r.confidence));
    const reason = this.generateBlockReason(analysisResults, matchedKeywords);

    const blockedEntry: BlockedContent = {
      id: contentId,
      timestamp: new Date(),
      contentType,
      originalContent,
      analysisResults,
      matchedKeywords,
      confidence,
      source,
      userId,
      blocked: true,
      reason
    };

    this.blockedContent.set(contentId, blockedEntry);
    this.cleanupOldLogs();

    return blockedEntry;
  }

  // Generate human-readable block reason
  private generateBlockReason(results: ContentAnalysisResult[], keywords: string[]): string {
    const detectionSources = results
      .filter(r => r.containsKeywords)
      .map(r => r.contentType);

    const uniqueSources = Array.from(new Set(detectionSources));
    const keywordList = keywords.join(', ');

    if (uniqueSources.length === 1) {
      return `Blocked: Keywords "${keywordList}" detected in ${uniqueSources[0]} content`;
    } else if (uniqueSources.length > 1) {
      return `Blocked: Keywords "${keywordList}" detected in multiple sources: ${uniqueSources.join(', ')}`;
    } else {
      return `Blocked: Content matched filter criteria for keywords: ${keywordList}`;
    }
  }

  // Get blocked content logs
  getBlockedContent(userId?: number, limit = 50): BlockedContent[] {
    const logs = Array.from(this.blockedContent.values())
      .filter(log => !userId || log.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);

    return logs;
  }

  // Get statistics
  getStatistics(userId?: number): {
    totalBlocked: number;
    blockedToday: number;
    blockedByType: Record<string, number>;
    topKeywords: Array<{ keyword: string; count: number }>;
    averageConfidence: number;
  } {
    const logs = Array.from(this.blockedContent.values())
      .filter(log => !userId || log.userId === userId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const blockedToday = logs.filter(log => log.timestamp >= today).length;

    const blockedByType = logs.reduce((acc, log) => {
      acc[log.contentType] = (acc[log.contentType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const keywordCounts = new Map<string, number>();
    logs.forEach(log => {
      log.matchedKeywords.forEach(keyword => {
        keywordCounts.set(keyword, (keywordCounts.get(keyword) || 0) + 1);
      });
    });

    const topKeywords = Array.from(keywordCounts.entries())
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const averageConfidence = logs.length > 0
      ? logs.reduce((sum, log) => sum + log.confidence, 0) / logs.length
      : 0;

    return {
      totalBlocked: logs.length,
      blockedToday,
      blockedByType,
      topKeywords,
      averageConfidence
    };
  }

  // Export logs for analysis
  exportLogs(userId?: number, format: 'json' | 'csv' = 'json'): string {
    const logs = this.getBlockedContent(userId, 1000);

    if (format === 'csv') {
      const headers = 'ID,Timestamp,Type,Keywords,Confidence,Source,Reason\n';
      const rows = logs.map(log => 
        `"${log.id}","${log.timestamp.toISOString()}","${log.contentType}","${log.matchedKeywords.join(';')}",${log.confidence},"${log.source}","${log.reason}"`
      ).join('\n');
      
      return headers + rows;
    }

    return JSON.stringify(logs, null, 2);
  }

  // Clear logs
  clearLogs(userId?: number): number {
    let clearedCount = 0;
    
    if (userId) {
      const entries = Array.from(this.blockedContent.entries());
      for (const [id, log] of entries) {
        if (log.userId === userId) {
          this.blockedContent.delete(id);
          clearedCount++;
        }
      }
    } else {
      clearedCount = this.blockedContent.size;
      this.blockedContent.clear();
    }

    return clearedCount;
  }

  // Cleanup old logs
  private cleanupOldLogs(): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.logRetentionDays);

    const entries = Array.from(this.blockedContent.entries());
    for (const [id, log] of entries) {
      if (log.timestamp < cutoffDate) {
        this.blockedContent.delete(id);
      }
    }
  }

  // Get detailed analysis for specific content
  getContentAnalysis(contentId: string): BlockedContent | null {
    return this.blockedContent.get(contentId) || null;
  }

  // Search logs by keyword
  searchLogs(query: string, userId?: number): BlockedContent[] {
    const logs = this.getBlockedContent(userId, 1000);
    const lowerQuery = query.toLowerCase();

    return logs.filter(log => 
      log.matchedKeywords.some(keyword => keyword.toLowerCase().includes(lowerQuery)) ||
      log.originalContent.text?.toLowerCase().includes(lowerQuery) ||
      log.reason.toLowerCase().includes(lowerQuery)
    );
  }
}

export const contentLogger = new ContentLogger();