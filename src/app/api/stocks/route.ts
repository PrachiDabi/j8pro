import { NextResponse } from 'next/server';

// FAST LOADING - All FNO stocks (unique, no duplicates)
const PRIORITY_TICKERS = [
  // Indices
  "^NSEI", "^NSEBANK", "^NIFTYFIN",
  
  // MCX Commodities (Indian ETFs - INR prices)
  "GOLDBEES.NS",      // MCX Gold
  "SILVERBEES.NS",    // MCX Silver
  "HINDZINC.NS",      // MCX Zinc
  "HINDALCO.NS",      // MCX Aluminium
  "JSWSTEEL.NS",      // MCX Steel
  "CL=F",             // MCX Crude Oil (International reference)
  
  // Nifty 50
  "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS", 
  "SBIN.NS", "BAJFINANCE.NS", "BHARTIARTL.NS", "ITC.NS", "KOTAKBANK.NS",
  "LT.NS", "AXISBANK.NS", "HCLTECH.NS", "ASIANPAINT.NS", "MARUTI.NS",
  "SUNPHARMA.NS", "TITAN.NS", "BAJAJFINSV.NS", "DMART.NS", "WIPRO.NS",
  "ADANIENT.NS", "TATAMOTORS.NS", "NTPC.NS", "ONGC.NS", "POWERGRID.NS",
  "ULTRACEMCO.NS", "M&M.NS", "HINDUNILVR.NS", "CIPLA.NS", "DRREDDY.NS",
  "COALINDIA.NS", "GRASIM.NS", "BPCL.NS", "ADANIPORTS.NS",
  
  // NEW STOCKS - RALLIES and more
  "RALLIS.NS", "TMCV.NS", "TMPV.NS", "ABCAPITAL.NS", "ALKEM.NS",
  "APLLTD.NS", "BALRAMCHIN.NS", "BATAINDIA.NS", "BAYERCROP.NS",
  "BERGEPAINT.NS", "BLUEDART.NS", "CENTURYTEX.NS", "CUMMINSIND.NS",
  "DALBHARAT.NS", "GEPIL.NS", "INDIACEM.NS", "KEI.NS", "KPRMILL.NS",
  "MFSL.NS", "MIDHANI.NS", "NIACL.NS", "OIL.NS", "POLYCAB.NS",
  "PRAJIND.NS", "RAMCOCEM.NS", "REDINGTON.NS", "SUNDRMFAST.NS", 
  "SYMPHONY.NS", "TTKPRESTIG.NS", "VSTIND.NS", "PAGEIND.NS", "UBL.NS",
  
  // Banking & Finance
  "INDUSINDBK.NS", "BANDHANBNK.NS", "AUBANK.NS", "FEDERALBNK.NS",
  "IDFCFIRSTB.NS", "PNB.NS", "BANKBARODA.NS", "CANBK.NS",
  "CHOLAFIN.NS", "BAJAJHLDNG.NS", "MUTHOOTFIN.NS", "HDFC.NS",
  "ICICIGI.NS", "HDFCLIFE.NS", "SBILIFE.NS", "LICHSGFIN.NS",
  "PFC.NS", "RECLTD.NS", "SRF.NS", "MOTHERSON.NS", "MANAPPURAM.NS",
  "RBLBANK.NS", "YESBANK.NS", "IDBI.NS", "IOB.NS", "UCOBANK.NS",
  "UNIONBANK.NS", "INDIANB.NS", "BANKINDIA.NS", "MAHABANK.NS",
  "J&KBANK.NS", "KARNATAKA.NS", "PSB.NS", "SOUTHBANK.NS",
  
  // Metal
  "HINDALCO.NS", "TATASTEEL.NS", "JSWSTEEL.NS", "VEDL.NS", "SAIL.NS",
  "JINDALSTEL.NS", "NMDC.NS", "MOIL.NS", "WELCORP.NS", "APLAPOLLO.NS",
  "RATNAMANI.NS", "HEG.NS", "GRAPHITE.NS", "NATIONALUM.NS", "HIMATSEIDE.NS",
  "JSL.NS", "JINDALSAW.NS", "SARDAEN.NS", "SHYAMCENT.NS", "LLOYDSMET.NS",
  
  // Auto
  "HEROMOTOCO.NS", "BAJAJ-AUTO.NS", "EICHERMOT.NS", "TVSMOTOR.NS",
  "ASHOKLEY.NS", "BOSCHLTD.NS", "ESCORTS.NS", "TATAMTRDVR.NS",
  "MRF.NS", "APOLLOTYRE.NS", "CEATLTD.NS", "JKTYRE.NS",
  "BHARATFORG.NS", "RICOAUTO.NS", "ENDURANCE.NS", "MOTHERSUMI.NS",
  "SUBROS.NS", "FIEMIND.NS", "UNO MINDA.NS", "Gabriel.NS",
  
  // IT
  "TECHM.NS", "COFORGE.NS", "MPHASIS.NS", "PERSISTENT.NS", "LTIM.NS",
  "NAUKRI.NS", "LTI.NS", "COGNIZANT.NS", "ZENSARTECH.NS", "NIITTECH.NS",
  "KPITTECH.NS", "TATAELXSI.NS", "HEXAWARE.NS", "CYIENT.NS", "SONATASOFT.NS",
  
  // Pharma
  "DIVISLAB.NS", "TORNTPHARM.NS", "LUPIN.NS", "BIOCON.NS", "IPCA.NS",
  "GLENMARK.NS", "CADILAHC.NS", "SYNGENE.NS", "BAYERCROP.NS", "PIRAMAL.NS",
  "AURIONPRO.NS", "JUBLPHARMA.NS", "ABBOTINDIA.NS", "GLAND.NS", "LAURUSLABS.NS",
  
  // Energy & Oil
  "GAIL.NS", "PETRONET.NS", "TATAPOWER.NS", "ADANIGREEN.NS", "IEX.NS",
  "NHPC.NS", "NLCINDIA.NS", "SJVN.NS", "IRCON.NS", "PFC.NS", "RECLTD.NS",
  "NHPC.NS", "TORNTPOWER.NS", "CESC.NS", "BHEL.NS", "NTPC.NS",
  
  // Consumer
  "BRITANNIA.NS", "TATACONSUM.NS", "MARICO.NS", "COLPAL.NS",
  "HINDPETRO.NS", "PEL.NS", "PIDILITIND.NS", "DABUR.NS", "EMAMILTD.NS",
  "GODREJCP.NS", "HINDUSTAN.NS", "VSTIND.NS", "ITC.NS",
  "TASTYBLD.NS", "MARINE.NS", "RADICO.NS", "UBL.NS",
  
  // Realty
  "DLF.NS", "GODREJPROP.NS", "BRIGADE.NS", "SOBHA.NS", "PHOENIXTD.NS",
  "OBEROIRLTY.NS", "MAHLIFE.NS", "IRB.NS", "NBCC.NS", "NCC.NS",
  "PRESTIGE.NS", "GAMMONINFRA.NS", "HDIL.NS", "ANSALHSG.NS", "UNITECH.NS",
  
  // Infrastructure
  "IRCON.NS", "IRFC.NS", "IRCTC.NS", "RITES.NS", "CONCOR.NS",
  "GICRE.NS", "INDIGO.NS", "SPICEJET.NS", "JETAIRWAYS.NS",
  "CONTAINER.NS", "AAWL.NS", "GATEWAY.NS", "ALLCARGO.NS",
  
  // Fertilizers & Chemicals
  "GNFC.NS", "RCF.NS", "FACT.NS", "NATIONALUM.NS", "DEEPAKNTR.NS",
  "TATACHEM.NS", "GUJGASLTD.NS", "GSFC.NS", "MANGCHEFER.NS", "COROMANDEL.NS",
  "PIIND.NS", "UPL.NS", "BASF.NS", "AARTIIND.NS", "ATUL.NS",
  
  // FMCG
  "HINDUNILVR.NS", "ITC.NS", "BRITANNIA.NS", "NESTLEIND.NS", "GODREJCP.NS",
  "DABUR.NS", "MARICO.NS", "COLPAL.NS", "EMAMILTD.NS", "TATACONSUM.NS",
  
  // Construction
  "LT.NS", "ADANIENT.NS", "ADANIPORTS.NS", "DLF.NS", "GODREJPROP.NS",
  "BRIGADE.NS", "SOBHA.NS", "NCC.NS", "IRB.NS", "NBCC.NS",
  
  // Media & Entertainment
  "ZEEL.NS", "PVR.NS", "NETWORK18.NS", "TV18BRDCST.NS", "HINDUSTAN.NS",
  "JAGRAN.NS", "DBCORP.NS", "HTMEDIA.NS", "MIDDAY.NS", "DEN.NS",
  
  // Hotels & Tourism
  "INDHOTEL.NS", "EIHOTEL.NS", "TAJGVK.NS", "HOTELRUGBY.NS", "CHENNPETRO.NS",
  "IRCTC.NS", "LEMONTREE.NS", "VENTURE-HOTELS.NS",
  
  // Retail
  "DMART.NS", "TRENT.NS", "SHOPPERSSTOP.NS", "FRL.NS", "VMART.NS",
  "ABFRL.NS", "TCNSBRANDS.NS", "VOGUE.NS",
  
  // Telecom
  "BHARTIARTL.NS", "IDEA.NS", "INDUSTOWER.NS", "GTLINFRA.NS", "TELENOR.NS",
  
  // Shipping & Logistics
  "SCI.NS", "GE SHIPPING.NS", "CONCOR.NS", "BLUE DART.NS", "TCI.NS",
  "GATI.NS", "ALLCARGO.NS", "MAHINDRA LOGIS.NS", "DELHIVERY.NS",
  
  // Misc FNO
  "ADANITRANS.NS", "APOLLOHOSP.NS", "SHREECEM.NS", "AMBUJACEM.NS", "ACC.NS",
  "SIEMENS.NS", "TRENT.NS", "BEL.NS", "DEEPAKNTR.NS", "HAVELLS.NS",
  "VOLTAS.NS", "WHIRLPOOL.NS", "ASTRAL.NS", "CROMPTON.NS", "BAJAJ ELEC.NS",
  "EXIDEIND.NS", "AMARAJABAT.NS", "FINOLAXABLE.NS", "SCHAEFFLER.NS",
  "SKFINDIA.NS", "TIMKEN.NS", "BOSCHLTD.NS", "GODREJAGROVET.NS",
  
  // NEW ADDITIONS - TMCV, TMPV, RALLIES
  "TMCV.NS", "TMPV.NS", "RALLIES.NS", "ABCAPITAL.NS", "ALKEM.NS",
  "APLLTD.NS", "BALRAMCHIN.NS", "BATAINDIA.NS", "BAYERCROP.NS",
  "BERGEPAINT.NS", "BLUEDART.NS", "CENTURYTEX.NS", "CUMMINSIND.NS",
  "DALBHARAT.NS", "GEPIL.NS", "INDIACEM.NS", "KEI.NS", "KPRMILL.NS",
  "MFSL.NS", "MIDHANI.NS", "NIACL.NS", "OIL.NS", "POLYCAB.NS",
  "PRAJIND.NS", "RAMCOCEM.NS", "REDINGTON.NS", "SUNDRMFAST.NS", 
  "SYMPHONY.NS", "TTKPRESTIG.NS", "VSTIND.NS", "PAGEIND.NS", "UBL.NS",
  
  // More FNO Stocks
  "AARTIDRUGS.NS", "ADANIGAS.NS", "ADVANIHOTR.NS", "AIAENG.NS", "AJANTPHARM.NS",
  "AKZOINDIA.NS", "ALOKINDS.NS", "AMARARAJA.NS", "APOLLOTYRE.NS", "ARVIND.NS",
  "ASAHIINDIA.NS", "ASHOKA.NS", "ASTERDM.NS", "ASTRAZEN.NS", "ATUL.NS",
  "AUROPHARMA.NS", "AVANTIFEED.NS", "BAJAJHIND.NS", "BALAMLAW.NS", "BALAXI.NS",
  "BALKRISIND.NS", "BANDHANBNK.NS", "BANKBEES.NS", "BASF.NS", "BEML.NS",
  "BFUTILITIE.NS", "BGRENERGY.NS", "BHARATRASH.NS", "BIKAJI.NS", "BIOCON.NS",
  "BLISSGVS.NS", "BLUESTARCO.NS", "BSE.NS", "CADILAHC.NS", "CANBK.NS",
  "CANFINHOME.NS", "CARERATING.NS", "CCCL.NS", "CENTRALBK.NS", "CENTURYPLY.NS",
  "CERA.NS", "CESC.NS", "CHALET.NS", "CHAMBLFERT.NS", "CHEMCON.NS",
  "CHENNPETRO.NS", "CHOLAHLDNG.NS", "CIPLA.NS", "COALINDIA.NS", "COCHINSHIP.NS",
  "COFORGE.NS", "COLPAL.NS", "CONCOR.NS", "COROMANDEL.NS", "CUB.NS",
  "CUMMINSIND.NS", "CYIENT.NS", "DABUR.NS", "DALBHARAT.NS", "DBCORP.NS",
  "DCMSRIRAM.NS", "DEEPAKFERT.NS", "DEEPAKNTR.NS", "DELTACORP.NS", "DENORA.NS",
  "DEVYANI.NS", "DHANUKA.NS", "DISHTV.NS", "DIXON.NS", "DLF.NS",
  "DRREDDY.NS", "ECLERX.NS", "EDELWEISS.NS", "EICHERMOT.NS", "EIHOTEL.NS",
  "EINFRATECH.NS", "ELECON.NS", "EMAMILTD.NS", "ENDURANCE.NS", "ERIS.NS",
  "EXIDEIND.NS", "FCONSUMER.NS", "FEDERALBNK.NS", "FINEORG.NS", "FINOLABLE.NS",
  "FSL.NS", "GAIL.NS", "GARDENREACH.NS", "GEPIL.NS", "GHCL.NS",
  "GICRE.NS", "GILLETTE.NS", "GLENMARK.NS", "GMDCLTD.NS", "GNFC.NS",
  "GODFRYPHLP.NS", "GODREJCP.NS", "GODREJIND.NS", "GODREJPROP.NS", "GPIL.NS",
  "GRANULES.NS", "GRAPHITE.NS", "GRASIM.NS", "GSFC.NS", "GSPL.NS",
  "GUJGASLTD.NS", "HAL.NS", "HAPPSTMNDS.NS", "HATSUN.NS", "HAVELLS.NS",
  "HEG.NS", "HEIDELBERG.NS", "HERITGFOOD.NS", "HEROMOTOCO.NS", "HFCL.NS",
  "HIMGZINC.NS", "HINDALCO.NS", "HINDCOPPER.NS", "HINDPETRO.NS", "HINDUNILVR.NS",
  "HONAUT.NS", "HSIL.NS", "HUDCO.NS", "IBREALEST.NS", "IBULHSGFIN.NS",
  "ICICIBANK.NS", "ICICIGI.NS", "ICICIPRULI.NS", "IDBI.NS", "IDEA.NS",
  "IDFCFIRSTB.NS", "IEX.NS", "IFBIND.NS", "IGL.NS", "INDIACEM.NS",
  "INDIAMART.NS", "INDIGO.NS", "INDUSINDBK.NS", "INDUSTOWER.NS", "INFY.NS",
  "IRB.NS", "IRCON.NS", "IRFC.NS", "IRCTC.NS", "J&KBANK.NS",
  "JINDALSAW.NS", "JINDALSTEL.NS", "JIOFIN.NS", "JISLJALEQS.NS", "JKCEMENT.NS",
  "JKLAKSHMI.NS", "JKPAPER.NS", "JKTYRE.NS", "JMFINANCIL.NS", "JSWENERGY.NS",
  "JSWSTEEL.NS", "JUBLFOODS.NS", "JUBLPHARMA.NS", "JYOTHYLAB.NS", "KAJARIACER.NS",
  "KALYANKJIL.NS", "KANSAINER.NS", "KARURVYSYA.NS", "KEI.NS", "KNRCON.NS",
  "KOLTEPATIL.NS", "KOTAKBANK.NS", "KPITTECH.NS", "KPRMILL.NS", "KRBL.NS",
  "L&TFH.NS", "LAOPALA.NS", "LAURUSLABS.NS", "LICHSGFIN.NS", "LINDEINDIA.NS",
  "LT.NS", "LTIM.NS", "LUPIN.NS", "LUXIND.NS", "M&M.NS",
  "M&MFIN.NS", "MAHAPEX.NS", "MAHABANK.NS", "MAHINDRA.NS", "MAKEMYTRIP.NS",
  "MANAPPURAM.NS", "MARICO.NS", "MARUTI.NS", "MASTEK.NS", "MAXHEALTH.NS",
  "MCX.NS", "METROBRAND.NS", "MFSL.NS", "MGL.NS", "MHRIL.NS",
  "MIDHANI.NS", "MINDTREE.NS", "MISHRANFT.NS", "MMTC.NS", "MOHITIND.NS",
  "MOLDTECH.NS", "MOTHERSON.NS", "MPHASIS.NS", "MRF.NS", "MUTHOOTFIN.NS",
  "NATCOPHARM.NS", "NATIONALUM.NS", "NAUKRI.NS", "NBCC.NS", "NCC.NS",
  "NEOGEN.NS", "NESCO.NS", "NETWORK18.NS", "NFL.NS", "NHPC.NS",
  "NIACL.NS", "NIFTYBEES.NS", "NILKAMAL.NS", "NLCINDIA.NS", "NMDC.NS",
  "NOCIL.NS", "NTPC.NS", "NUVAMA.NS", "OBEROIRLTY.NS", "OIL.NS",
  "ONGC.NS", "OPTIEMUS.NS", "ORIENTELEC.NS", "PAGEIND.NS", "PANACEABIO.NS",
  "PATANJALI.NS", "PAYTM.NS", "PERSISTENT.NS", "PETRONET.NS", "PFC.NS",
  "PFIZER.NS", "PGHL.NS", "PGHH.NS", "PHOENIXLTD.NS", "PIDILITIND.NS",
  "PIIND.NS", "PNB.NS", "PNBHOUSING.NS", "POLICYBZR.NS", "POLYCAB.NS",
  "POWERGRID.NS", "PRAJIND.NS", "PRESTIGE.NS", "PRINCEPIPE.NS", "PVR.NS",
  "QUESS.NS", "RADIOCITY.NS", "RADICO.NS", "RAJESHEXPO.NS", "RAMCOCEM.NS",
  "RATNAMANI.NS", "RAYMOND.NS", "RBLBANK.NS", "REDINGTON.NS", "REFEX.NS",
  "RELAXO.NS", "RELIANCE.NS", "RHIM.NS", "RIIL.NS", "RITES.NS",
  "ROSSARI.NS", "ROUTE.NS", "RUPA.NS", "SAIL.NS", "SBICARD.NS",
  "SBILIFE.NS", "SBIN.NS", "SCHAEFFLER.NS", "SCI.NS", "SELAN.NS",
  "SHOPER.NS", "SHREECEM.NS", "SHRIRAMFIN.NS", "SIEMENS.NS", "SJVN.NS",
  "SKFINDIA.NS", "SOLARINDS.NS", "SONACOMS.NS", "SPANDANA.NS", "SPICEJET.NS",
  "STARHEALTH.NS", "STAR.NS", "STLTECH.NS", "SUDARSCHEM.NS", "SUMICHEM.NS",
  "SUNDRMFAST.NS", "SUNPHARMA.NS", "SUNTECK.NS", "SUPRAJIT.NS", "SUPPETRO.NS",
  "SUVENPHAR.NS", "SWANENERGY.NS", "SYNGENE.NS", "SYRMA.NS", "TANLA.NS",
  "TATAELXSI.NS", "TATACOMM.NS", "TATACONSUM.NS", "TATAINVEST.NS", "TATAMOTORS.NS",
  "TATAPOWER.NS", "TATASTEEL.NS", "TCS.NS", "TECHM.NS", "THERMAX.NS",
  "TIINDIA.NS", "TITAN.NS", "TORNTPHARM.NS", "TRENT.NS", "TRIDENT.NS",
  "TRITURBINE.NS", "TTKPRESTIG.NS", "TV18BRDCST.NS", "TVSMOTOR.NS", "UBL.NS",
  "UCOBANK.NS", "UFLEX.NS", "UJJIVAN.NS", "ULTRACEMCO.NS", "UNIONBANK.NS",
  "UPL.NS", "USHAMART.NS", "UTIAMC.NS", "VAIBHAVGBL.NS", "VEDL.NS",
  "VENKEYS.NS", "VGUARD.NS", "VBL.NS", "VEDL.NS", "VSTIND.NS",
  "VOLTAS.NS", "VTL.NS", "WABCOINDIA.NS", "WELCORP.NS", "WELSPUNLIV.NS",
  "WESTLIFE.NS", "WHIRLPOOL.NS", "WIPRO.NS", "ZEELEARN.NS", "ZEEL.NS",
  "ZENSARTECH.NS", "ZFCVINDIA.NS", "ZOMATO.NS", "ZYDUSLIFE.NS", "ZYDUSWELL.NS"
];

// Remove duplicates from the list
const UNIQUE_TICKERS = [...new Set(PRIORITY_TICKERS)];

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

function formatSymbolName(symbol: string): string {
  let name = symbol.replace('.NS', '').replace('=F', '');
  if (name === "^NSEI") name = "NIFTY 50";
  else if (name === "^NSEBANK") name = "BANK NIFTY";
  else if (name === "^NIFTYFIN") name = "FINNIFTY";
  // MCX Commodities
  else if (name === "GOLDBEES") name = "MCX GOLD";
  else if (name === "SILVERBEES") name = "MCX SILVER";
  else if (name === "HINDZINC") name = "MCX ZINC";
  else if (name === "HINDALCO") name = "MCX ALUMINIUM";
  else if (name === "JSWSTEEL") name = "MCX STEEL";
  else if (name === "CL") name = "MCX CRUDE OIL";
  return name;
}

// Cache for 60 seconds
let cachedData: { data: StockData[]; timestamp: number } | null = null;
const CACHE_DURATION = 60000;

async function fetchStockData(symbol: string): Promise<StockData | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
    
    // Fetch 1 year data for 52 week high/low
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1y`;
    
    const res = await fetch(url, { 
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    clearTimeout(timeoutId);
    
    if (!res.ok) return null;
    
    const json = await res.json();
    
    if (!json.chart?.result?.length) return null;
    
    const meta = json.chart.result[0].meta;
    const quotes = json.chart.result[0].indicators.quote[0];
    const timestamps = json.chart.result[0].timestamp;
    
    const livePrice = meta.regularMarketPrice || meta.previousClose;
    const todayIdx = timestamps.length - 1;
    const yestIdx = Math.max(0, todayIdx - 1);
    const monthIdx = 0;
    
    const todayOpen = quotes.open?.[todayIdx] ?? livePrice;
    const todayHigh = quotes.high?.[todayIdx] ?? livePrice;
    const todayLow = quotes.low?.[todayIdx] ?? livePrice;
    const todayClose = quotes.close?.[todayIdx] ?? livePrice;
    
    const prevOpen = quotes.open?.[yestIdx] ?? livePrice;
    const prevHigh = quotes.high?.[yestIdx] ?? livePrice;
    const prevLow = quotes.low?.[yestIdx] ?? livePrice;
    const prevClose = quotes.close?.[yestIdx] ?? livePrice;
    
    // Calculate 52 week high/low from 1 year data
    const allHighs = (quotes.high || []).filter((h: number | null) => h != null) as number[];
    const allLows = (quotes.low || []).filter((l: number | null) => l != null) as number[];
    
    const week52High = allHighs.length ? Math.max(...allHighs) : prevHigh;
    const week52Low = allLows.length ? Math.min(...allLows) : prevLow;
    
    const prevMonthHigh = allHighs.length ? Math.max(...allHighs.slice(0, -1)) : prevHigh;
    const prevMonthLow = allLows.length ? Math.min(...allLows.slice(0, -1)) : prevLow;
    const prevMonthClose = quotes.close?.[monthIdx] ?? prevClose;
    
    const change = livePrice - prevClose;
    const pChange = prevClose > 0 ? (change / prevClose) * 100 : 0;
    const volume = quotes.volume?.[todayIdx] ?? 0;
    
    // Use 52-week range for lifetime values to keep initial load fast.
    const lifetimeHigh = week52High;
    const lifetimeLow = week52Low;
    
    return {
      symbol, 
      name: formatSymbolName(symbol), 
      price: livePrice, 
      change, 
      pChange, 
      prevOpen, 
      prevHigh, 
      prevLow, 
      prevClose, 
      todayOpen, 
      todayHigh, 
      todayLow, 
      todayClose, 
      prevMonthHigh, 
      prevMonthLow, 
      prevMonthClose,
      week52High,
      week52Low,
      lifetimeHigh,
      lifetimeLow,
      volume 
    };
  } catch { 
    return null; 
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.toLowerCase();
  const forceRefresh = searchParams.get('refresh') === 'true';
  
  // Return cached data if valid
  if (!forceRefresh && cachedData && Date.now() - cachedData.timestamp < CACHE_DURATION) {
    let filtered = cachedData.data;
    if (search) {
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(search) || 
        s.symbol.toLowerCase().includes(search)
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      cached: true, 
      data: { 
        all: filtered, 
        gainers: filtered.filter(s => s.pChange > 0).sort((a, b) => b.pChange - a.pChange), 
        losers: filtered.filter(s => s.pChange < 0).sort((a, b) => a.pChange - b.pChange), 
        total: filtered.length, 
        timestamp: new Date(cachedData.timestamp).toISOString() 
      }
    });
  }
  
  try {
    const results: StockData[] = [];
    
    // Faster parallel loading - 25 at a time
    const batchSize = 25;
    
    for (let i = 0; i < UNIQUE_TICKERS.length; i += batchSize) {
      const batch = UNIQUE_TICKERS.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map(fetchStockData));
      results.push(...batchResults.filter((r): r is StockData => r !== null));
    }
    
    // Remove any duplicates by symbol (extra safety)
    const uniqueResults = results.filter((stock, index, self) => 
      index === self.findIndex((s) => s.symbol === stock.symbol)
    );
    
    cachedData = { data: uniqueResults, timestamp: Date.now() };
    
    let filtered = uniqueResults;
    if (search) {
      filtered = uniqueResults.filter(s => 
        s.name.toLowerCase().includes(search) || 
        s.symbol.toLowerCase().includes(search)
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      cached: false, 
      data: { 
        all: filtered, 
        gainers: filtered.filter(s => s.pChange > 0).sort((a, b) => b.pChange - a.pChange), 
        losers: filtered.filter(s => s.pChange < 0).sort((a, b) => a.pChange - b.pChange), 
        total: filtered.length, 
        timestamp: new Date().toISOString() 
      }
    });
  } catch (error) {
    console.error('Stock fetch error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch', 
      data: { all: [], gainers: [], losers: [], total: 0 }
    }, { status: 500 });
  }
}
