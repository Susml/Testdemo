import { useState, useEffect } from 'react';

export interface WatchListStock {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  rating: number; // 32角色评级
}

export interface WatchListSector {
  code: string;
  name: string;
  changePercent: number;
  rating: number;
}

export function useWatchList() {
  const [stocks, setStocks] = useState<WatchListStock[]>([]);
  const [sectors, setSectors] = useState<WatchListSector[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedStocks = localStorage.getItem('watchlist_stocks');
    const savedSectors = localStorage.getItem('watchlist_sectors');
    
    if (savedStocks) setStocks(JSON.parse(savedStocks));
    else {
        // Default Mock Data
        setStocks([
            { code: '600519', name: '贵州茅台', price: 1485.30, changePercent: -0.09, rating: 5 },
            { code: '300750', name: '宁德时代', price: 158.20, changePercent: 1.25, rating: 4 },
            { code: '002594', name: '比亚迪', price: 289.50, changePercent: 0.56, rating: 5 },
        ]);
    }

    if (savedSectors) setSectors(JSON.parse(savedSectors));
    else {
        // Default Mock Data
        setSectors([
            { code: 'BK0473', name: '半导体', changePercent: 2.34, rating: 5 },
            { code: 'BK0475', name: '新能源', changePercent: -0.45, rating: 4 },
        ]);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('watchlist_stocks', JSON.stringify(stocks));
    }
  }, [stocks, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('watchlist_sectors', JSON.stringify(sectors));
    }
  }, [sectors, isLoaded]);

  const toggleStock = (stock: WatchListStock) => {
    setStocks(prev => {
      const exists = prev.some(s => s.code === stock.code);
      if (exists) return prev.filter(s => s.code !== stock.code);
      return [stock, ...prev];
    });
  };

  const toggleSector = (sector: WatchListSector) => {
    setSectors(prev => {
      const exists = prev.some(s => s.code === sector.code);
      if (exists) return prev.filter(s => s.code !== sector.code);
      return [sector, ...prev];
    });
  };

  const isStockWatched = (code: string) => stocks.some(s => s.code === code);
  const isSectorWatched = (code: string) => sectors.some(s => s.code === code);

  return {
    stocks,
    sectors,
    toggleStock,
    toggleSector,
    isStockWatched,
    isSectorWatched,
    isLoaded
  };
}