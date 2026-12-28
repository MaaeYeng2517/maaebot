import { useState } from 'react';
import { Search as SearchIcon, Loader2, ExternalLink, Sparkles } from 'lucide-react';
import { apiService } from '../services/api';
import type { SearchResponse } from '../services/api';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResults(null);

    try {
      const response = await apiService.search(query);
      setResults(response);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">ค้นหาข้อมูล</h2>
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="พิมพ์คำที่ต้องการค้นหา..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <SearchIcon className="w-5 h-5" />}
            ค้นหา
          </button>
        </form>
      </div>

      {results && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">การวิเคราะห์ผลการค้นหา</h3>
                <p className="text-gray-700 mb-3">{results.analysis.summary}</p>
                <div className="flex flex-wrap gap-2">
                  {results.analysis.keywords.map((keyword, index) => (
                    <span key={index} className="px-3 py-1 bg-white rounded-full text-sm text-blue-700 border border-blue-200">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <p className="text-sm text-gray-600">พบผลการค้นหาทั้งหมด {results.analysis.total_results} รายการ</p>
            </div>
            <div className="divide-y divide-gray-100">
              {results.results.map((result, index) => (
                <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                  <a href={result.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 group">
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-sm font-medium text-gray-500">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-blue-600 group-hover:underline flex items-center gap-1">
                        {result.title}
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h4>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{result.snippet}</p>
                      <p className="text-xs text-green-600 mt-1 truncate">{result.url}</p>
                    </div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;