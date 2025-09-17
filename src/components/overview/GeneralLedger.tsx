import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabaseHelpers } from '@/lib/supabase';
import { AppUser } from '@/hooks/useSupabaseAuth';
import { Search, Filter, Download, Eye, Calendar, User, Database, FileText, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

interface GeneralLedgerProps {
  currentUser: AppUser;
  sections: any[];
}

interface SearchResult {
  id: string;
  section_name: string;
  section_icon: string;
  data: any;
  created_at: string;
  created_by: string;
}

export default function GeneralLedger({ currentUser, sections }: GeneralLedgerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [stats, setStats] = useState({
    totalSections: 0,
    totalRecords: 0,
    recentActivity: 0
  });

  // Load overview stats
  useEffect(() => {
    loadOverviewStats();
  }, [sections]);

  const loadOverviewStats = async () => {
    try {
      let totalRecordsCount = 0;
      
      // Get record count for each section
      for (const section of sections) {
        if (section.name !== 'General Ledger') {
          const records = await supabaseHelpers.getSectionRecords(section.id);
          totalRecordsCount += records.length;
        }
      }

      setStats({
        totalSections: sections.filter(s => s.name !== 'General Ledger').length,
        totalRecords: totalRecordsCount,
        recentActivity: Math.floor(totalRecordsCount * 0.3) // Mock recent activity
      });

      setTotalRecords(totalRecordsCount);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      toast.error('Please enter a search term');
      return;
    }

    setLoading(true);
    try {
      const results: SearchResult[] = [];
      
      // Search across all sections except General Ledger
      for (const section of sections) {
        if (section.name === 'General Ledger') continue;
        
        try {
          const records = await supabaseHelpers.getSectionRecords(section.id);
          
          // Filter records that match search term
          const matchingRecords = records.filter(record => {
            const dataStr = JSON.stringify(record.data).toLowerCase();
            return dataStr.includes(searchTerm.toLowerCase());
          });

          // Add to results with section info
          matchingRecords.forEach(record => {
            results.push({
              id: record.id,
              section_name: section.name,
              section_icon: section.icon,
              data: record.data,
              created_at: record.created_at,
              created_by: record.created_by
            });
          });
        } catch (err) {
          console.warn(`Error searching in ${section.name}:`, err);
        }
      }

      // Sort by creation date (newest first)
      results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      setSearchResults(results);
      
      if (results.length === 0) {
        toast.info(`No results found for "${searchTerm}"`);
      } else {
        toast.success(`Found ${results.length} results`);
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const exportResults = () => {
    if (searchResults.length === 0) {
      toast.error('No results to export');
      return;
    }

    const csvContent = [
      ['Section', 'Created Date', 'Data'].join(','),
      ...searchResults.map(result => [
        result.section_name,
        new Date(result.created_at).toLocaleDateString(),
        JSON.stringify(result.data).replace(/"/g, '""')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `search-results-${searchTerm}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success('Results exported successfully');
  };

  const renderDataPreview = (data: any) => {
    const entries = Object.entries(data).slice(0, 3);
    return entries.map(([key, value]) => (
      <div key={key} className="text-sm">
        <span className="font-medium text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
        <span className="ml-2 text-gray-900">
          {typeof value === 'string' && value.length > 50 
            ? `${value.substring(0, 50)}...` 
            : String(value)
          }
        </span>
      </div>
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl">
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
          General Ledger
        </h2>
        <p className="text-gray-600 mt-2">Search and overview of all your data across sections</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Total Sections</p>
                <p className="text-3xl font-bold text-blue-900">{stats.totalSections}</p>
              </div>
              <Database className="h-12 w-12 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Total Records</p>
                <p className="text-3xl font-bold text-green-900">{stats.totalRecords}</p>
              </div>
              <FileText className="h-12 w-12 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Recent Activity</p>
                <p className="text-3xl font-bold text-purple-900">{stats.recentActivity}</p>
              </div>
              <BarChart3 className="h-12 w-12 text-purple-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Section */}
      <Card className="bg-gradient-to-r from-gray-50 to-white border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Across All Sections
          </CardTitle>
          <CardDescription>
            Find records across all your data sections in one place
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search for anything across all sections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="h-12 text-lg"
              />
            </div>
            <Button 
              onClick={handleSearch} 
              disabled={loading}
              size="lg"
              className="px-8"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Searching...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Search
                </div>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Search Results ({searchResults.length})
                </CardTitle>
                <CardDescription>
                  Results for "{searchTerm}"
                </CardDescription>
              </div>
              <Button variant="outline" onClick={exportResults}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {searchResults.map((result, index) => (
                <div key={result.id}>
                  <div className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl">{result.section_icon}</span>
                        <Badge variant="secondary" className="text-xs">
                          {result.section_name}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="h-3 w-3" />
                          {new Date(result.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {renderDataPreview(result.data)}
                      </div>
                    </div>
                    
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                  {index < searchResults.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sections
              .filter(section => section.name !== 'General Ledger')
              .slice(0, 4)
              .map(section => (
                <Button
                  key={section.id}
                  variant="outline"
                  className="h-20 flex flex-col gap-2 hover:bg-gradient-to-br hover:from-gray-50 hover:to-gray-100"
                  onClick={() => {
                    // This would navigate to the section
                    toast.info(`Navigate to ${section.name}`);
                  }}
                >
                  <span className="text-2xl">{section.icon}</span>
                  <span className="text-xs font-medium">{section.name}</span>
                </Button>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Empty State */}
      {searchResults.length === 0 && searchTerm && !loading && (
        <Card>
          <CardContent className="p-12 text-center">
            <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
            <p className="text-gray-500 mb-4">
              No records found for "{searchTerm}". Try different keywords or check your spelling.
            </p>
            <Button variant="outline" onClick={() => setSearchTerm('')}>
              Clear Search
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
