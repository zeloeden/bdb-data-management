import { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, Database, Clock, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { appwriteHelpers } from '@/lib/appwrite';
import { cn } from '@/lib/utils';

interface SearchResult {
  id: string;
  type: 'record' | 'file';
  title: string;
  content: string;
  section?: string;
  created_at: string;
  url?: string;
  data?: Record<string, any>;
}

interface SearchBarProps {
  onResultSelect?: (result: SearchResult) => void;
  className?: string;
}

export default function SearchBar({ onResultSelect, className }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    type: 'all' as 'all' | 'records' | 'files',
    section: 'all' as string
  });

  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load search history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const [recordsResults, filesResults] = await Promise.all([
        appwriteHelpers.searchRecords(searchQuery, filters.section !== 'all' ? filters.section : undefined),
        appwriteHelpers.searchFiles(searchQuery)
      ]);

      const searchResults: SearchResult[] = [];

      // Process records
      if (filters.type === 'all' || filters.type === 'records') {
        recordsResults.forEach(record => {
          try {
            const data = typeof record.data === 'string' ? JSON.parse(record.data) : record.data;
            const content = Object.values(data).join(' ').toLowerCase();
            
            searchResults.push({
              id: record.$id,
              type: 'record',
              title: `Record in ${record.section_id}`,
              content: content.substring(0, 200) + (content.length > 200 ? '...' : ''),
              section: record.section_id,
              created_at: record.$createdAt,
              data: data
            });
          } catch (err) {
            console.error('Error parsing record data:', err);
          }
        });
      }

      // Process files
      if (filters.type === 'all' || filters.type === 'files') {
        filesResults.forEach(file => {
          searchResults.push({
            id: file.$id,
            type: 'file',
            title: file.name,
            content: `File: ${file.type} (${Math.round(file.size / 1024)}KB)`,
            section: file.folder_path || 'Files',
            created_at: file.$createdAt,
            url: file.url
          });
        });
      }

      // Sort by relevance and date
      searchResults.sort((a, b) => {
        const aRelevance = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0;
        const bRelevance = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0;
        
        if (aRelevance !== bRelevance) {
          return bRelevance - aRelevance;
        }
        
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      setResults(searchResults.slice(0, 20)); // Limit to 20 results
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery);
    await performSearch(searchQuery);
    
    // Add to search history
    if (searchQuery.trim() && !searchHistory.includes(searchQuery)) {
      const newHistory = [searchQuery, ...searchHistory].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    
    if (value.trim()) {
      setShowResults(true);
      const timeoutId = setTimeout(() => performSearch(value), 300);
      return () => clearTimeout(timeoutId);
    } else {
      setResults([]);
      setShowResults(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    if (onResultSelect) {
      onResultSelect(result);
    }
    setShowResults(false);
    setQuery('');
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
    inputRef.current?.focus();
  };

  const getResultIcon = (type: string) => {
    return type === 'file' ? <FileText className="h-4 w-4" /> : <Database className="h-4 w-4" />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div ref={searchRef} className={cn("relative w-full max-w-2xl", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search records, files, and content..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowResults(true)}
          className="pl-10 pr-10"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearSearch}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {showResults && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 max-h-96">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Search Results</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={filters.type === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, type: 'all' }))}
                >
                  All
                </Button>
                <Button
                  variant={filters.type === 'records' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, type: 'records' }))}
                >
                  Records
                </Button>
                <Button
                  variant={filters.type === 'files' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, type: 'files' }))}
                >
                  Files
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0">
            <ScrollArea className="max-h-64">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                  <span className="ml-2 text-sm text-gray-600">Searching...</span>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-2">
                  {results.map((result, index) => (
                    <div key={`${result.type}-${result.id}`}>
                      <div
                        className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => handleResultClick(result)}
                      >
                        <div className="flex-shrink-0 mt-1">
                          {getResultIcon(result.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-medium text-gray-900 truncate">
                              {result.title}
                            </h4>
                            <Badge variant="secondary" className="text-xs">
                              {result.type}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                            {result.content}
                          </p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-xs text-gray-500">
                              {formatDate(result.created_at)}
                            </span>
                            {result.section && (
                              <>
                                <span className="text-xs text-gray-300">•</span>
                                <span className="text-xs text-gray-500">
                                  {result.section}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      {index < results.length - 1 && <Separator />}
                    </div>
                  ))}
                </div>
              ) : query ? (
                <div className="text-center py-8">
                  <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No results found for "{query}"</p>
                </div>
              ) : searchHistory.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2">
                    <Clock className="h-3 w-3" />
                    <span>Recent searches</span>
                  </div>
                  {searchHistory.slice(0, 5).map((historyItem, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        setQuery(historyItem);
                        performSearch(historyItem);
                      }}
                    >
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className="text-sm text-gray-600">{historyItem}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Start typing to search...</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
