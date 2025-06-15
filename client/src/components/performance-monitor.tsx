import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useContentFilter } from '@/hooks/use-content-filter';

export function PerformanceMonitor() {
  const { stats, statsLoading } = useContentFilter();

  if (statsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Performance Monitor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-500">Loading stats...</div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Performance Monitor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-500">No stats available</div>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score: string) => {
    switch (score.toLowerCase()) {
      case 'excellent':
        return 'text-green-600';
      case 'good':
        return 'text-blue-600';
      case 'fair':
        return 'text-yellow-600';
      default:
        return 'text-red-600';
    }
  };

  const getProgressValue = (score: string) => {
    switch (score.toLowerCase()) {
      case 'excellent':
        return 95;
      case 'good':
        return 75;
      case 'fair':
        return 50;
      default:
        return 25;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">Performance Monitor</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Content Filtered Today</span>
          <Badge variant="outline" className="text-lg font-semibold text-twitter-blue border-twitter-blue">
            {stats.filteredToday}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Processing Time</span>
          <span className="text-sm font-medium text-green-600">{stats.processingTime}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">CPU Usage</span>
          <span className="text-sm font-medium text-gray-700">{stats.cpuUsage}</span>
        </div>

        <div className="pt-2 border-t border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Performance Score</span>
            <span className={`text-sm font-semibold ${getScoreColor(stats.performanceScore)}`}>
              {stats.performanceScore}
            </span>
          </div>
          <Progress 
            value={getProgressValue(stats.performanceScore)} 
            className="w-full h-2"
          />
        </div>
      </CardContent>
    </Card>
  );
}
