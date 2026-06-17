import { NextResponse } from 'next/server';

// Cache for news data
let cachedNews: { symbol: string; data: NewsItem[]; timestamp: number } | null = null;
const CACHE_DURATION = 300000; // 5 minutes cache

interface NewsItem {
  id: number;
  title: string;
  url: string;
  description: string;
  source: string;
  date: string;
}

// Generate stock-specific news links
function generateStockNews(symbol: string): NewsItem[] {
  const cleanSymbol = symbol.replace('.NS', '').replace('=F', '').replace('^', '');
  const encodedSymbol = encodeURIComponent(cleanSymbol);
  
  return [
    {
      id: 1,
      title: `${cleanSymbol} Stock Latest News & Updates`,
      url: `https://www.google.com/search?q=${encodedSymbol}+stock+news+India+today`,
      description: `Search for latest ${cleanSymbol} stock news, updates and announcements.`,
      source: 'Google News',
      date: new Date().toLocaleDateString('en-IN')
    },
    {
      id: 2,
      title: `${cleanSymbol} Share Price Today - Live Market Updates`,
      url: `https://www.moneycontrol.com/india/stockpricequote/${encodedSymbol.toLowerCase()}`,
      description: `Check ${cleanSymbol} share price, live market updates and technical analysis.`,
      source: 'Moneycontrol',
      date: new Date().toLocaleDateString('en-IN')
    },
    {
      id: 3,
      title: `${cleanSymbol} Technical Analysis & Charts`,
      url: `https://www.tradingview.com/symbols/${encodedSymbol}`,
      description: `View ${cleanSymbol} technical analysis, chart patterns and indicators.`,
      source: 'TradingView',
      date: new Date().toLocaleDateString('en-IN')
    },
    {
      id: 4,
      title: 'NIFTY 50 Market Today - Live Updates',
      url: 'https://www.nseindia.com/',
      description: 'Visit NSE India for live market data, NIFTY updates and trading info.',
      source: 'NSE India',
      date: new Date().toLocaleDateString('en-IN')
    },
    {
      id: 5,
      title: 'Stock Market Live: Sensex, Nifty Updates',
      url: 'https://economictimes.indiatimes.com/markets',
      description: 'Live stock market updates, Sensex, Nifty movements and expert analysis.',
      source: 'Economic Times',
      date: new Date().toLocaleDateString('en-IN')
    },
    {
      id: 6,
      title: `${cleanSymbol} Stock Financials & Research`,
      url: `https://www.screener.in/screens/${encodedSymbol}/`,
      description: `View ${cleanSymbol} financial statements, ratios and company research.`,
      source: 'Screener.in',
      date: new Date().toLocaleDateString('en-IN')
    }
  ];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol') || 'NIFTY';
  const forceRefresh = searchParams.get('refresh') === 'true';
  
  // Check cache
  if (!forceRefresh && cachedNews && cachedNews.symbol === symbol && Date.now() - cachedNews.timestamp < CACHE_DURATION) {
    return NextResponse.json({
      success: true,
      cached: true,
      data: {
        news: cachedNews.data,
        query: symbol,
        timestamp: new Date(cachedNews.timestamp).toISOString()
      }
    });
  }
  
  // Generate stock-specific news
  const newsData = generateStockNews(symbol);
  
  // Update cache
  cachedNews = { symbol, data: newsData, timestamp: Date.now() };
  
  return NextResponse.json({
    success: true,
    cached: false,
    data: {
      news: newsData,
      query: symbol,
      timestamp: new Date().toISOString()
    }
  });
}
