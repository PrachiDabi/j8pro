'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, RefreshCw, TrendingUp, TrendingDown, Star, Share2, 
  Clock, AlertTriangle, ChevronUp, ChevronDown,
  BarChart3, Activity, Menu, Newspaper, Palette, Lock, LogOut, Shield
} from 'lucide-react';
import { toast } from 'sonner';

// Types
interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  pChange: number;
  prevOpen: number;
  prevHigh: number;
  prevLow: number;
  prevClose: number;
  todayOpen: number;
  todayHigh: number;
  todayLow: number;
  todayClose: number;
  prevMonthHigh: number;
  prevMonthLow: number;
  prevMonthClose: number;
  week52High: number;
  week52Low: number;
  lifetimeHigh: number;
  lifetimeLow: number;
  volume: number;
}

interface NewsItem {
  id: number;
  title: string;
  url: string;
  description: string;
  source: string;
  date: string;
}

interface Favorite {
  id: string;
  symbol: string;
  name: string | null;
}

interface Session {
  id: string;
  type: string;
  expiresAt: string;
}

// Gann calculation steps
const GANN_STEPS = {
  buy: { up: 0.333, avg: 0.250, sl: 0.166, t1: 0.416, t2: 0.500, t3: 0.666 },
  sell: { below: -0.333, avg: -0.250, sl: -0.166, t1: -0.416, t2: -0.500, t3: -0.666 }
};

function calculateGann(price: number, multiplier: number) {
  const baseSqrt = Math.sqrt(price);
  const step = (val: number) => Math.pow(baseSqrt + (val * multiplier), 2);
  
  return {
    buy: { entry: step(GANN_STEPS.buy.up), avg: step(GANN_STEPS.buy.avg), sl: step(GANN_STEPS.buy.sl), t1: step(GANN_STEPS.buy.t1), t2: step(GANN_STEPS.buy.t2), t3: step(GANN_STEPS.buy.t3) },
    sell: { entry: step(GANN_STEPS.sell.below), avg: step(GANN_STEPS.sell.avg), sl: step(GANN_STEPS.sell.sl), t1: step(GANN_STEPS.sell.t1), t2: step(GANN_STEPS.sell.t2), t3: step(GANN_STEPS.sell.t3) }
  };
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price);
}

function formatVolume(vol: number): string {
  if (vol >= 10000000) return (vol / 10000000).toFixed(2) + ' Cr';
  if (vol >= 100000) return (vol / 100000).toFixed(2) + ' L';
  if (vol >= 1000) return (vol / 1000).toFixed(2) + ' K';
  return vol.toString();
}

function getTradingViewSymbol(symbol: string): string {
  const name = symbol.replace('.NS', '').replace('^', '');
  if (name === 'NSEI') return 'NSE:NIFTY';
  if (name === 'NSEBANK') return 'NSE:BANKNIFTY';
  if (name === 'NIFTYFIN') return 'NSE:FINNIFTY';
  return `NSE:${name}`;
}

function shareBuyOnWhatsApp(symbol: string, levels: ReturnType<typeof calculateGann>['buy']) {
  const message = `📊 *${symbol} - J8PRO BUY LEVELS*

🟢 *BUY SIGNAL*
━━━━━━━━━━━━━━━
📍 *Entry:* ₹${formatPrice(levels.entry)}
📊 *Avg:* ₹${formatPrice(levels.avg)}
🛑 *Stoploss:* ₹${formatPrice(levels.sl)}
━━━━━━━━━━━━━━━
🎯 *Target 1:* ₹${formatPrice(levels.t1)}
🎯 *Target 2:* ₹${formatPrice(levels.t2)}
🎯 *Target 3:* ₹${formatPrice(levels.t3)}
━━━━━━━━━━━━━━━
⚠️ *Disclaimer: Educational purpose only*`.trim();
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}

function shareSellOnWhatsApp(symbol: string, levels: ReturnType<typeof calculateGann>['sell']) {
  const message = `📊 *${symbol} - J8PRO SELL LEVELS*

🔴 *SELL SIGNAL*
━━━━━━━━━━━━━━━
📍 *Entry:* ₹${formatPrice(levels.entry)}
📊 *Avg:* ₹${formatPrice(levels.avg)}
🛑 *Stoploss:* ₹${formatPrice(levels.sl)}
━━━━━━━━━━━━━━━
🎯 *Target 1:* ₹${formatPrice(levels.t1)}
🎯 *Target 2:* ₹${formatPrice(levels.t2)}
🎯 *Target 3:* ₹${formatPrice(levels.t3)}
━━━━━━━━━━━━━━━
⚠️ *Disclaimer: Educational purpose only*`.trim();
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}

const themeStyles = {
  black: { bg: 'bg-black', card: 'bg-gray-900', border: 'border-gray-800', text: 'text-white', muted: 'text-white', sidebar: 'bg-gray-900' },
  blue: { bg: 'bg-blue-950', card: 'bg-blue-900', border: 'border-blue-800', text: 'text-white', muted: 'text-blue-100', sidebar: 'bg-blue-900' },
  orange: { bg: 'bg-orange-950', card: 'bg-orange-900', border: 'border-orange-800', text: 'text-white', muted: 'text-orange-100', sidebar: 'bg-orange-900' }
};

// Login Component
function LoginScreen({ onLogin }: { onLogin: (session: Session) => void }) {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Check if demo has expired
      const demoExpired = localStorage.getItem('j8pro_demo_expired') === 'true';
      
      const response = await fetch('/api/weblock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, demoExpired })
      });

      const result = await response.json();

      if (result.success) {
        // Don't save to storage - session only in memory
        onLogin(result.session);
        toast.success('Access granted!');
      } else {
        // Use API error message (no password hints)
        setError(result.error || 'Invalid password. Please try again.');
        toast.error(result.error || 'Invalid password');
      }
    } catch {
      setError('Server error. Please try again.');
      toast.error('Server error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">🪄 J8PRO DASHBOARD</CardTitle>
            <p className="text-gray-400 mt-2">Enter password to access</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Input
                  type="password"
                  placeholder="Enter password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-black border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
                  autoFocus
                />
              </div>
              {error && (
                <p className="text-red-400 text-sm text-center">{error}</p>
              )}
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                disabled={isLoading || !password}
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    Unlock Access
                  </>
                )}
              </Button>
            </form>
            
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-xs text-gray-500 text-center">
                Contact admin for access credentials
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Main Dashboard Component
function TradingDashboard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [gainers, setGainers] = useState<StockData[]>([]);
  const [losers, setLosers] = useState<StockData[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [selectedStock, setSelectedStock] = useState<StockData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'favorites'>('buy');
  const [calcPrice, setCalcPrice] = useState<number>(0);
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [baseSource, setBaseSource] = useState<string>('prevClose');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [theme, setTheme] = useState<'black' | 'blue' | 'orange'>('black');
  const [remainingTime, setRemainingTime] = useState<string | null>(null);

  const themeStyle = themeStyles[theme];

  // Update remaining time every second
  useEffect(() => {
    const updateTime = () => {
      if (!session.expiresAt || session.expiresAt === 'never') {
        setRemainingTime(null);
        return;
      }
      const expiryTime = new Date(session.expiresAt).getTime();
      const diff = expiryTime - Date.now();
      if (diff <= 0) {
        setRemainingTime('EXPIRED');
      } else {
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setRemainingTime(`${mins}:${secs.toString().padStart(2, '0')}`);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [session.expiresAt]);

  const fetchStocks = useCallback(async (forceRefresh = false) => {
    try {
      setIsRefreshing(true);
      const url = forceRefresh ? '/api/stocks?refresh=true' : '/api/stocks';
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);
      
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      const result = await response.json();
      
      if (result.success) {
        const allStocks = (result.data.all || []).filter((stock: StockData, index: number, self: StockData[]) => 
          index === self.findIndex((s) => s.symbol === stock.symbol)
        );
        const gainersData = (result.data.gainers || []).filter((stock: StockData, index: number, self: StockData[]) => 
          index === self.findIndex((s) => s.symbol === stock.symbol)
        );
        const losersData = (result.data.losers || []).filter((stock: StockData, index: number, self: StockData[]) => 
          index === self.findIndex((s) => s.symbol === stock.symbol)
        );
        
        setStocks(allStocks);
        setGainers(gainersData);
        setLosers(losersData);
        setLastUpdate(new Date());
        
        setSelectedStock((current) => current ?? gainersData[0] ?? allStocks[0] ?? null);
      }
    } catch {
      toast.error('Failed to fetch stock data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const fetchFavorites = useCallback(async () => {
    try {
      const response = await fetch('/api/favorites');
      const result = await response.json();
      if (result.success) setFavorites(result.data || []);
    } catch {}
  }, []);

  const fetchNews = useCallback(async (symbol: string) => {
    try {
      const response = await fetch(`/api/news?symbol=${symbol}`);
      const result = await response.json();
      if (result.success) setNews(result.data.news || []);
    } catch {}
  }, []);

  const addToFavorites = async (stock: StockData) => {
    try {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: stock.symbol, name: stock.name })
      });
      if ((await response.json()).success) {
        toast.success(`${stock.name} added to favorites`);
        fetchFavorites();
      }
    } catch { toast.error('Failed to add favorite'); }
  };

  const removeFromFavorites = async (symbol: string) => {
    try {
      if ((await (await fetch(`/api/favorites?symbol=${symbol}`, { method: 'DELETE' })).json()).success) {
        toast.success('Removed from favorites');
        fetchFavorites();
      }
    } catch { toast.error('Failed to remove favorite'); }
  };

  const isFavorite = useCallback((symbol: string) => favorites.some(f => f.symbol === symbol), [favorites]);

  const getPriceFromSource = useCallback(() => {
    if (!selectedStock) return 0;
    const sources: Record<string, number> = {
      prevClose: selectedStock.prevClose, prevHigh: selectedStock.prevHigh, prevLow: selectedStock.prevLow,
      todayOpen: selectedStock.todayOpen, todayHigh: selectedStock.todayHigh, todayLow: selectedStock.todayLow, todayClose: selectedStock.todayClose,
      prevMonthHigh: selectedStock.prevMonthHigh, prevMonthLow: selectedStock.prevMonthLow, prevMonthClose: selectedStock.prevMonthClose,
      live: selectedStock.price, custom: customPrice
    };
    return sources[baseSource] ?? selectedStock.prevClose;
  }, [selectedStock, baseSource, customPrice]);

  const calculatedLevels = useMemo(() => calcPrice > 0 ? calculateGann(calcPrice, multiplier) : null, [calcPrice, multiplier]);

  const filteredGainers = useMemo(() => searchQuery ? gainers.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.symbol.toLowerCase().includes(searchQuery.toLowerCase())) : gainers, [gainers, searchQuery]);
  const filteredLosers = useMemo(() => searchQuery ? losers.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.symbol.toLowerCase().includes(searchQuery.toLowerCase())) : losers, [losers, searchQuery]);

  const relatedStocks = useMemo(() => {
    if (!selectedStock) return [];
    return stocks.filter(s => {
      if (s.symbol === selectedStock.symbol) return false;
      const isBanking = selectedStock.name.includes('BANK') || selectedStock.symbol.includes('BANK');
      const isIT = ['INFY', 'TCS', 'WIPRO', 'HCL', 'TECHM'].some(x => selectedStock.symbol.includes(x));
      const isMetal = ['TATASTEEL', 'HINDALCO', 'JSWSTEEL', 'VEDL', 'SAIL'].some(x => selectedStock.symbol.includes(x));
      if (isBanking) return s.name.includes('BANK') || s.symbol.includes('BANK');
      if (isIT) return ['INFY', 'TCS', 'WIPRO', 'HCL', 'TECHM'].some(x => s.symbol.includes(x));
      if (isMetal) return ['TATASTEEL', 'HINDALCO', 'JSWSTEEL', 'VEDL', 'SAIL'].some(x => s.symbol.includes(x));
      return false;
    }).slice(0, 5);
  }, [stocks, selectedStock]);

  const handleSelectStock = (stock: StockData) => { setSelectedStock(stock); setShowMobileMenu(false); fetchNews(stock.name); };

  useEffect(() => { if (selectedStock) setCalcPrice(getPriceFromSource()); }, [selectedStock, baseSource, getPriceFromSource]);
  useEffect(() => { fetchStocks(); fetchFavorites(); }, [fetchStocks, fetchFavorites]);
  useEffect(() => { setCurrentTime(new Date()); const t = setInterval(() => setCurrentTime(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { const c = () => setIsLargeScreen(window.innerWidth >= 1024); c(); window.addEventListener('resize', c); return () => window.removeEventListener('resize', c); }, []);
  useEffect(() => { if (selectedStock) fetchNews(selectedStock.name); }, [selectedStock, fetchNews]);
  useEffect(() => { const i = setInterval(() => fetchStocks(), 60000); return () => clearInterval(i); }, [fetchStocks]);

  const favoriteStocks = useMemo(() => stocks.filter(s => favorites.some(f => f.symbol === s.symbol)), [stocks, favorites]);

  const basePriceTabs = [
    { value: 'prevClose', label: 'Y.Close' }, { value: 'prevHigh', label: 'Y.High' }, { value: 'prevLow', label: 'Y.Low' },
    { value: 'todayOpen', label: 'T.Open' }, { value: 'todayHigh', label: 'T.High' }, { value: 'todayLow', label: 'T.Low' },
    { value: 'prevMonthHigh', label: 'PM.High' }, { value: 'prevMonthLow', label: 'PM.Low' }, { value: 'live', label: 'Live' },
    { value: 'custom', label: 'Custom' }
  ];

  return (
    <div className={`min-h-screen ${themeStyle.bg} ${themeStyle.text} flex flex-col`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 ${themeStyle.card} border-b ${themeStyle.border} px-4 py-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="lg:hidden p-2 hover:bg-gray-800 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-cyan-400 via-purple-500 to-red-400 bg-clip-text text-transparent">
              🪄 J8PRO MAGIC DASHBOARD
            </h1>
            <Badge variant="outline" className="text-xs border-purple-500 text-purple-400">
              {session.type.toUpperCase()}
            </Badge>
            {remainingTime && (
              <Badge variant="outline" className={`text-xs animate-pulse ${remainingTime === 'EXPIRED' ? 'border-red-500 text-red-400 bg-red-500/20' : 'border-yellow-500 text-yellow-400 bg-yellow-500/20'}`}>
                ⏱️ {remainingTime}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            {/* Theme Selector */}
            <div className="flex items-center gap-1">
              <Palette className="w-4 h-4 text-gray-200" />
              <div className="flex gap-1">
                <button onClick={() => setTheme('black')} className={`w-6 h-6 rounded-full bg-black border-2 ${theme === 'black' ? 'border-purple-500' : 'border-gray-600'}`} />
                <button onClick={() => setTheme('blue')} className={`w-6 h-6 rounded-full bg-blue-600 border-2 ${theme === 'blue' ? 'border-purple-500' : 'border-gray-600'}`} />
                <button onClick={() => setTheme('orange')} className={`w-6 h-6 rounded-full bg-orange-600 border-2 ${theme === 'orange' ? 'border-purple-500' : 'border-gray-600'}`} />
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-2 text-sm text-white">
              <Clock className="w-4 h-4" />
              <span>{currentTime?.toLocaleTimeString('en-IN') ?? '--:--:--'}</span>
              <span className="text-gray-300">|</span>
              <span>{currentTime?.toLocaleDateString('en-IN') ?? '--/--/----'}</span>
            </div>
            
            <Button variant="outline" size="sm" onClick={() => fetchStocks(true)} disabled={isRefreshing} className="border-gray-600 hover:border-purple-500">
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>

            <Button variant="outline" size="sm" onClick={onLogout} className="border-red-600 hover:border-red-500 text-red-400">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="md:hidden flex items-center gap-2 text-xs text-white mt-2">
          <Clock className="w-3 h-3" />
          <span>{currentTime?.toLocaleTimeString('en-IN') ?? '--:--:--'} | {currentTime?.toLocaleDateString('en-IN') ?? '--/--/----'}</span>
        </div>
        
        {/* Mobile Search Bar - Always visible on mobile */}
        <div className="md:hidden mt-3 px-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              type="text" 
              placeholder="Search stocks..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="pl-10 bg-black/50 border-gray-700 focus:border-purple-500 text-white w-full" 
            />
          </div>
          
          {/* Mobile Tabs - Buy/Sell/Fav */}
          <div className="flex gap-2 mt-3">
            <Button 
              size="sm" 
              onClick={() => setActiveTab('buy')}
              className={`flex-1 ${activeTab === 'buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-800 hover:bg-gray-700'}`}
            >
              <TrendingUp className="w-4 h-4 mr-1" />Buy ({filteredGainers.length})
            </Button>
            <Button 
              size="sm" 
              onClick={() => setActiveTab('sell')}
              className={`flex-1 ${activeTab === 'sell' ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-800 hover:bg-gray-700'}`}
            >
              <TrendingDown className="w-4 h-4 mr-1" />Sell ({filteredLosers.length})
            </Button>
            <Button 
              size="sm" 
              onClick={() => setActiveTab('favorites')}
              className={`flex-1 ${activeTab === 'favorites' ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-gray-800 hover:bg-gray-700'}`}
            >
              <Star className="w-4 h-4 mr-1" />Fav ({favoriteStocks.length})
            </Button>
          </div>
          
          {/* Mobile Stock List */}
          <div className="mt-3 max-h-64 overflow-y-auto space-y-2">
            {activeTab === 'buy' && filteredGainers.slice(0, 10).map((stock) => (
              <div key={stock.symbol} onClick={() => handleSelectStock(stock)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStock?.symbol === stock.symbol ? 'bg-gray-800 border-green-500' : 'bg-gray-900/50 border-gray-700 hover:bg-gray-800'}`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Star onClick={(e) => { e.stopPropagation(); if (isFavorite(stock.symbol)) removeFromFavorites(stock.symbol); else addToFavorites(stock); }}
                      className={`w-4 h-4 cursor-pointer ${isFavorite(stock.symbol) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`} />
                    <div>
                      <div className="font-semibold text-sm">{stock.name}</div>
                      <div className="text-xs text-gray-400">₹{formatPrice(stock.price)}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-400 border-green-400/30">+{stock.pChange.toFixed(2)}%</Badge>
                </div>
              </div>
            ))}
            {activeTab === 'sell' && filteredLosers.slice(0, 10).map((stock) => (
              <div key={stock.symbol} onClick={() => handleSelectStock(stock)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStock?.symbol === stock.symbol ? 'bg-gray-800 border-red-500' : 'bg-gray-900/50 border-gray-700 hover:bg-gray-800'}`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Star onClick={(e) => { e.stopPropagation(); if (isFavorite(stock.symbol)) removeFromFavorites(stock.symbol); else addToFavorites(stock); }}
                      className={`w-4 h-4 cursor-pointer ${isFavorite(stock.symbol) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`} />
                    <div>
                      <div className="font-semibold text-sm">{stock.name}</div>
                      <div className="text-xs text-gray-400">₹{formatPrice(stock.price)}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-red-400 border-red-400/30">{stock.pChange.toFixed(2)}%</Badge>
                </div>
              </div>
            ))}
            {activeTab === 'favorites' && favoriteStocks.slice(0, 10).map((stock) => (
              <div key={stock.symbol} onClick={() => handleSelectStock(stock)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStock?.symbol === stock.symbol ? 'bg-gray-800 border-yellow-500' : 'bg-gray-900/50 border-gray-700 hover:bg-gray-800'}`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Star onClick={(e) => { e.stopPropagation(); removeFromFavorites(stock.symbol); }}
                      className="w-4 h-4 cursor-pointer text-yellow-400 fill-yellow-400" />
                    <div>
                      <div className="font-semibold text-sm">{stock.name}</div>
                      <div className="text-xs text-gray-400">₹{formatPrice(stock.price)}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className={stock.pChange >= 0 ? "text-green-400 border-green-400/30" : "text-red-400 border-red-400/30"}>
                    {stock.pChange >= 0 ? '+' : ''}{stock.pChange.toFixed(2)}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar */}
        <aside className={`${showMobileMenu ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} fixed lg:relative inset-y-0 left-0 z-40 w-80 lg:w-72 xl:w-80 ${themeStyle.sidebar} border-r ${themeStyle.border} transition-transform duration-300 pt-16 lg:pt-0`}>
          <div className={`p-3 border-b ${themeStyle.border}`}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-200" />
              <Input type="text" placeholder="Search stocks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-black/50 border-gray-700 focus:border-purple-500 text-white" />
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'buy' | 'sell' | 'favorites')} className="flex-1 flex flex-col">
            <TabsList className={`grid w-full grid-cols-3 ${themeStyle.card} rounded-none border-b ${themeStyle.border}`}>
              <TabsTrigger value="buy" className="data-[state=active]:text-green-400 data-[state=active]:border-b-2 data-[state=active]:border-green-400"><TrendingUp className="w-4 h-4 mr-1" />Buy</TabsTrigger>
              <TabsTrigger value="sell" className="data-[state=active]:text-red-400 data-[state=active]:border-b-2 data-[state=active]:border-red-400"><TrendingDown className="w-4 h-4 mr-1" />Sell</TabsTrigger>
              <TabsTrigger value="favorites" className="data-[state=active]:text-yellow-400 data-[state=active]:border-b-2 data-[state=active]:border-yellow-400"><Star className="w-4 h-4 mr-1" />Fav</TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              {isLoading ? (
                <div className="p-4 text-center text-gray-200">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                  Loading stocks...
                  <p className="text-xs text-gray-400 mt-2">First load can take 15-30 seconds</p>
                </div>
              ) : (
                <>
                  <TabsContent value="buy" className="mt-0">
                    {filteredGainers.map((stock) => (
                      <div key={stock.symbol} onClick={() => handleSelectStock(stock)}
                        className={`p-3 border-b ${themeStyle.border} cursor-pointer transition-colors hover:bg-gray-800/50 flex justify-between items-start ${selectedStock?.symbol === stock.symbol ? 'bg-gray-800/50 border-l-2 border-l-green-500' : ''}`}>
                        <div className="flex items-center gap-2">
                          <Star onClick={(e) => { e.stopPropagation(); if (isFavorite(stock.symbol)) removeFromFavorites(stock.symbol); else addToFavorites(stock); }}
                            className={`w-4 h-4 cursor-pointer ${isFavorite(stock.symbol) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`} />
                          <div>
                            <div className="font-semibold text-sm">{stock.name}</div>
                            <div className="text-xs text-gray-200">₹{formatPrice(stock.price)}</div>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-green-400 border-green-400/30 bg-green-400/10"><ChevronUp className="w-3 h-3 mr-1" />{stock.pChange.toFixed(2)}%</Badge>
                      </div>
                    ))}
                    {filteredGainers.length === 0 && <div className="p-4 text-center text-gray-200">No gainers found</div>}
                  </TabsContent>

                  <TabsContent value="sell" className="mt-0">
                    {filteredLosers.map((stock) => (
                      <div key={stock.symbol} onClick={() => handleSelectStock(stock)}
                        className={`p-3 border-b ${themeStyle.border} cursor-pointer transition-colors hover:bg-gray-800/50 flex justify-between items-start ${selectedStock?.symbol === stock.symbol ? 'bg-gray-800/50 border-l-2 border-l-red-500' : ''}`}>
                        <div className="flex items-center gap-2">
                          <Star onClick={(e) => { e.stopPropagation(); if (isFavorite(stock.symbol)) removeFromFavorites(stock.symbol); else addToFavorites(stock); }}
                            className={`w-4 h-4 cursor-pointer ${isFavorite(stock.symbol) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`} />
                          <div>
                            <div className="font-semibold text-sm">{stock.name}</div>
                            <div className="text-xs text-gray-200">₹{formatPrice(stock.price)}</div>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-red-400 border-red-400/30 bg-red-400/10"><ChevronDown className="w-3 h-3 mr-1" />{Math.abs(stock.pChange).toFixed(2)}%</Badge>
                      </div>
                    ))}
                    {filteredLosers.length === 0 && <div className="p-4 text-center text-gray-200">No losers found</div>}
                  </TabsContent>

                  <TabsContent value="favorites" className="mt-0">
                    {favoriteStocks.map((stock) => (
                      <div key={stock.symbol} onClick={() => handleSelectStock(stock)}
                        className={`p-3 border-b ${themeStyle.border} cursor-pointer transition-colors hover:bg-gray-800/50 flex justify-between items-start ${selectedStock?.symbol === stock.symbol ? 'bg-gray-800/50 border-l-2 border-l-yellow-500' : ''}`}>
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <div>
                            <div className="font-semibold text-sm">{stock.name}</div>
                            <div className="text-xs text-gray-200">₹{formatPrice(stock.price)}</div>
                          </div>
                        </div>
                        <Badge variant="outline" className={stock.pChange >= 0 ? "text-green-400 border-green-400/30 bg-green-400/10" : "text-red-400 border-red-400/30 bg-red-400/10"}>
                          {stock.pChange >= 0 ? <ChevronUp className="w-3 h-3 mr-1" /> : <ChevronDown className="w-3 h-3 mr-1" />}{Math.abs(stock.pChange).toFixed(2)}%
                        </Badge>
                      </div>
                    ))}
                    {favoriteStocks.length === 0 && <div className="p-4 text-center text-gray-200"><Star className="w-6 h-6 mx-auto mb-2 opacity-50" />No favorites yet</div>}
                  </TabsContent>
                </>
              )}
            </ScrollArea>
          </Tabs>
          
          {lastUpdate && <div className={`p-2 text-xs text-gray-200 text-center border-t ${themeStyle.border}`}>Last updated: {lastUpdate.toLocaleTimeString('en-IN')}</div>}
        </aside>

        {showMobileMenu && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setShowMobileMenu(false)} />}

        {/* Main Dashboard */}
        <main className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4">
          {selectedStock ? (
            <>
              {/* Stock Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl md:text-2xl font-bold">{selectedStock.name}</h2>
                  <Badge variant="outline" className={selectedStock.pChange >= 0 ? "text-green-400 border-green-400/30 bg-green-400/10" : "text-red-400 border-red-400/30 bg-red-400/10"}>
                    ₹{formatPrice(selectedStock.price)}{selectedStock.pChange >= 0 ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}{Math.abs(selectedStock.pChange).toFixed(2)}%
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => isFavorite(selectedStock.symbol) ? removeFromFavorites(selectedStock.symbol) : addToFavorites(selectedStock)}
                    className={isFavorite(selectedStock.symbol) ? "border-yellow-500 text-yellow-400" : "border-gray-600"}>
                    <Star className={`w-4 h-4 ${isFavorite(selectedStock.symbol) ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=${getTradingViewSymbol(selectedStock.symbol)}`, '_blank')} className="border-gray-600 hover:border-cyan-500">
                    <BarChart3 className="w-4 h-4 mr-1" /><span className="hidden sm:inline">TradingView</span>
                  </Button>
                </div>
              </div>

              {/* OHLC Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-2">
                {[{ l: 'Y.Open', v: selectedStock.prevOpen, c: 'text-purple-400' }, { l: 'Y.High', v: selectedStock.prevHigh, c: 'text-green-400' }, { l: 'Y.Low', v: selectedStock.prevLow, c: 'text-red-400' }, { l: 'Y.Close', v: selectedStock.prevClose, c: 'text-cyan-400' },
                  { l: 'T.Open', v: selectedStock.todayOpen, c: 'text-cyan-400', b: 'border-l-2 border-l-cyan-500' }, { l: 'T.High', v: selectedStock.todayHigh, c: 'text-green-400', b: 'border-l-2 border-l-green-500' }, { l: 'T.Low', v: selectedStock.todayLow, c: 'text-red-400', b: 'border-l-2 border-l-red-500' }, { l: 'T.Close', v: selectedStock.todayClose, c: 'text-purple-400', b: 'border-l-2 border-l-purple-500' },
                  { l: '52W High', v: selectedStock.week52High, c: 'text-emerald-400', b: 'border-l-2 border-l-emerald-500' }, { l: '52W Low', v: selectedStock.week52Low, c: 'text-rose-400', b: 'border-l-2 border-l-rose-500' },
                  { l: 'Lifetime High', v: selectedStock.lifetimeHigh, c: 'text-teal-400', b: 'border-l-2 border-l-teal-500' }, { l: 'Lifetime Low', v: selectedStock.lifetimeLow, c: 'text-pink-400', b: 'border-l-2 border-l-pink-500' },
                  { l: 'PM High', v: selectedStock.prevMonthHigh, c: 'text-amber-400', b: 'border-l-2 border-l-amber-500' }, { l: 'PM Low', v: selectedStock.prevMonthLow, c: 'text-orange-400', b: 'border-l-2 border-l-orange-500' }
                ].map((item, i) => (
                  <Card key={i} className={`${themeStyle.card} ${themeStyle.border} ${item.b || ''}`}><CardContent className="p-3">
                    <div className="text-xs text-gray-200 uppercase">{item.l}</div>
                    <div className={`text-lg font-bold ${item.c}`}>{typeof item.v === 'number' ? `₹${formatPrice(item.v)}` : item.v}</div>
                  </CardContent></Card>
                ))}
              </div>

              {/* Magic Levels */}
              <Card className={`${themeStyle.card} ${themeStyle.border}`}>
                <CardHeader className="pb-2"><CardTitle className="text-lg flex items-center gap-2">🔮 J8PRO MAGIC LEVELS</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-xs text-white uppercase mb-2 block">Base Price Source</label>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {basePriceTabs.map((tab) => (
                        <Button key={tab.value} variant={baseSource === tab.value ? 'default' : 'outline'} size="sm" onClick={() => setBaseSource(tab.value)}
                          className={`text-xs px-2 py-1 h-7 ${baseSource === tab.value ? 'bg-purple-600 hover:bg-purple-700' : 'border-gray-600'}`}>{tab.label}</Button>
                      ))}
                    </div>
                    {baseSource === 'custom' && (
                      <Input type="number" placeholder="Enter custom price..." value={customPrice || ''} onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)} className="bg-black/50 border-gray-600 mb-3 text-white placeholder:text-gray-200" step="0.05" />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-white uppercase">Calculation Price</label>
                      <Input type="number" value={calcPrice} onChange={(e) => setCalcPrice(parseFloat(e.target.value) || 0)} className="bg-black/50 border-gray-600 mt-1 text-white" step="0.05" />
                    </div>
                    <div>
                      <label className="text-xs text-white uppercase">Volatility</label>
                      <Select value={multiplier.toString()} onValueChange={(v) => setMultiplier(parseFloat(v))}>
                        <SelectTrigger className="bg-green-900/50 border-green-600 mt-1 text-white"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-green-900 border-green-600">
                          {[0.25, 0.50, 1, 2, 3, 4, 5, 8, 10, 12, 16, 24, 32, 64, 100].map(m => <SelectItem key={m} value={m.toString()} className="text-white hover:bg-green-800 focus:bg-green-800">{m}x</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {calculatedLevels && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
                      {/* Buy Levels */}
                      <div className="bg-gray-800/50 rounded-lg p-4 border border-green-500/30">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-green-400 flex items-center gap-2"><TrendingUp className="w-4 h-4" />BUY</h3>
                          <Button variant="ghost" size="sm" onClick={() => shareBuyOnWhatsApp(selectedStock.name, calculatedLevels.buy)} className="text-green-400 h-7"><Share2 className="w-4 h-4" /></Button>
                        </div>
                        <div className="space-y-2 text-sm">
                          {[['Entry', calculatedLevels.buy.entry, 'text-green-400'], ['Avg', calculatedLevels.buy.avg, 'text-white'], ['SL', calculatedLevels.buy.sl, 'text-red-400'], ['T1', calculatedLevels.buy.t1, 'text-cyan-400'], ['T2', calculatedLevels.buy.t2, 'text-cyan-400'], ['T3', calculatedLevels.buy.t3, 'text-cyan-400']].map(([l, v, c], i) => (
                            <div key={i} className="flex justify-between py-1 border-b border-gray-700"><span className="text-white">{l}</span><span className={`font-semibold ${c}`}>₹{formatPrice(v as number)}</span></div>
                          ))}
                        </div>
                      </div>

                      {/* Sell Levels */}
                      <div className="bg-gray-800/50 rounded-lg p-4 border border-red-500/30">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-red-400 flex items-center gap-2"><TrendingDown className="w-4 h-4" />SELL</h3>
                          <Button variant="ghost" size="sm" onClick={() => shareSellOnWhatsApp(selectedStock.name, calculatedLevels.sell)} className="text-red-400 h-7"><Share2 className="w-4 h-4" /></Button>
                        </div>
                        <div className="space-y-2 text-sm">
                          {[['Entry', calculatedLevels.sell.entry, 'text-red-400'], ['Avg', calculatedLevels.sell.avg, 'text-white'], ['SL', calculatedLevels.sell.sl, 'text-green-400'], ['T1', calculatedLevels.sell.t1, 'text-cyan-400'], ['T2', calculatedLevels.sell.t2, 'text-cyan-400'], ['T3', calculatedLevels.sell.t3, 'text-cyan-400']].map(([l, v, c], i) => (
                            <div key={i} className="flex justify-between py-1 border-b border-gray-700"><span className="text-white">{l}</span><span className={`font-semibold ${c}`}>₹{formatPrice(v as number)}</span></div>
                          ))}
                        </div>
                      </div>

                      {/* News */}
                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-white flex items-center gap-2"><Newspaper className="w-4 h-4" />NEWS</h3>
                        </div>
                        <ScrollArea className="h-48">
                          {news.length > 0 ? (
                            <div className="space-y-2">
                              {news.slice(0, 5).map((item) => (
                                <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="block p-2 bg-gray-700/50 rounded hover:bg-gray-700 transition-colors">
                                  <div className="font-medium text-xs line-clamp-2 text-white">{item.title}</div>
                                  <div className="text-xs text-gray-200 mt-1">{item.source}</div>
                                </a>
                              ))}
                            </div>
                          ) : (<div className="text-center text-gray-200 py-4"><Newspaper className="w-6 h-6 mx-auto mb-2 opacity-50" />Loading...</div>)}
                        </ScrollArea>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Related Stocks */}
              {relatedStocks.length > 0 && (
                <Card className={`${themeStyle.card} ${themeStyle.border}`}>
                  <CardHeader className="pb-2"><CardTitle className="text-lg flex items-center gap-2"><Activity className="w-5 h-5" />Related Stocks</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                      {relatedStocks.map((stock) => (
                        <div key={stock.symbol} onClick={() => handleSelectStock(stock)} className="flex flex-col items-center justify-center p-2 bg-gray-800/50 rounded-lg hover:bg-gray-700 cursor-pointer transition-colors">
                          <div className="font-medium text-sm">{stock.name}</div>
                          <div className="text-xs text-gray-200">₹{formatPrice(stock.price)}</div>
                          <Badge variant="outline" className={`mt-1 text-xs ${stock.pChange >= 0 ? "text-green-400 border-green-400/30 bg-green-400/10" : "text-red-400 border-red-400/30 bg-red-400/10"}`}>
                            {stock.pChange >= 0 ? '+' : ''}{stock.pChange.toFixed(2)}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Disclaimer */}
              <Card className="bg-yellow-500/10 border-yellow-500/30">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="font-semibold text-yellow-500">Disclaimer:</span>
                      <span className="text-white"> This dashboard is for educational purposes only. Magic levels are based on Gann theory calculations. Not financial advice. Always do your own research before investing.</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-200">
              <BarChart3 className="w-12 h-12 mb-4 opacity-50" />
              <p>Select a stock to view details</p>
            </div>
          )}
        </main>
      </div>

      <footer className={`${themeStyle.card} border-t ${themeStyle.border} px-4 py-3 text-center text-xs text-gray-200`}>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span>🪄 J8PRO Magic Dashboard</span><span>•</span><span>Real-time Market Data</span><span>•</span><span>Lifetime High & Low</span><span>•</span><span>Educational Only</span>
        </div>
      </footer>
    </div>
  );
}

// Main Export
export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [showExpiredModal, setShowExpiredModal] = useState(false);

  // Always clear session on mount - login required every time
  useEffect(() => {
    localStorage.removeItem('weblock_session');
    sessionStorage.removeItem('weblock_session');
  }, []);

  // Check session expiry every 5 seconds
  useEffect(() => {
    if (!session || session.expiresAt === 'never') return;

    const checkExpiry = () => {
      const expiryTime = new Date(session.expiresAt).getTime();
      const now = Date.now();
      
      if (now >= expiryTime) {
        // If demo session expired, set flag to block future demo logins
        if (session.type === 'demo') {
          localStorage.setItem('j8pro_demo_expired', 'true');
        }
        setShowExpiredModal(true);
      }
    };

    // Check immediately and every 5 seconds
    checkExpiry();
    const interval = setInterval(checkExpiry, 5000);

    return () => clearInterval(interval);
  }, [session]);

  const handleLogin = (newSession: Session) => {
    setSession(newSession);
    setShowExpiredModal(false);
  };

  const handleLogout = async () => {
    if (session) {
      try {
        await fetch(`/api/weblock?sessionId=${session.id}`, { method: 'DELETE' });
      } catch {}
    }
    setSession(null);
    toast.success('Logged out successfully');
  };

  const handleExpiredOk = () => {
    setShowExpiredModal(false);
    setSession(null);
  };

  // Check if current session is demo
  const isDemoSession = session?.type === 'demo';

  // Show expired modal overlay
  if (showExpiredModal) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <Card className="bg-gray-900 border-red-500 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-500/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <CardTitle className="text-xl font-bold text-white">⏰ Session Expired</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            {isDemoSession ? (
              <>
                <p className="text-gray-300 mb-2">Your demo session has expired.</p>
                <p className="text-yellow-400 font-semibold mb-4">Please contact admin for full access.</p>
              </>
            ) : (
              <p className="text-gray-300 mb-4">Your session has expired. Please login again to continue.</p>
            )}
            <Button onClick={handleExpiredOk} className="w-full bg-red-600 hover:bg-red-700">
              OK - Login Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <TradingDashboard session={session} onLogout={handleLogout} />;
}
