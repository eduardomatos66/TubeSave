"use client";

import { useState, useRef } from "react";

type Video = {
  id: string;
  title: string;
  url: string;
};

export default function Home() {
  const [urlText, setUrlText] = useState("");
  const [loading, setLoading] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const [downloadIndex, setDownloadIndex] = useState(0);
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);

  const getValidUrls = () => {
    return urlText.split(/[\n, ]+/)
      .map(u => u.trim())
      .filter(u => u !== "");
  };

  const handleGetInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = getValidUrls();
    if (urls.length === 0) return;
    
    setLoading(true);
    setMessage("");
    setVideos([]);
    setDownloadIndex(0);
    setDownloadedIds(new Set());
    
    try {
      const res = await fetch("http://localhost:8000/api/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setVideos(data.videos || []);
    } catch (err: any) {
      setMessage("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBatch = async (format: string) => {
    if (downloadIndex >= videos.length) return;

    const batch = videos.slice(downloadIndex, downloadIndex + 10);
    const urls = batch.map(v => v.url);

    setDownloading(true);
    setMessage(`Downloading batch ${downloadIndex + 1} to ${downloadIndex + batch.length}...`);
    
    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch("http://localhost:8000/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls, format }),
        signal: abortControllerRef.current.signal
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      
      // Update downloaded status
      setDownloadedIds(prev => {
        const next = new Set(prev);
        batch.forEach(v => next.add(v.id));
        return next;
      });
      
      setDownloadIndex(downloadIndex + 10);
      setMessage(data.message || `Successfully downloaded batch ${downloadIndex + 1} to ${downloadIndex + batch.length}!`);
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setMessage("Download cancelled by user.");
      } else {
        setMessage("Download failed: " + err.message);
      }
    } finally {
      setDownloading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = async () => {
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
    }
    try {
        await fetch("http://localhost:8000/api/cancel", { method: "POST" });
    } catch (e) {
        console.error("Failed to send cancel signal to backend", e);
    }
  };

  const remaining = videos.length - downloadIndex;
  const nextBatchSize = Math.min(10, remaining);

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-8 flex flex-col items-center font-sans">
      <div className="w-full max-w-3xl mt-12">
        <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
          TubeSave
        </h1>
        <p className="text-neutral-400 mb-10 text-lg">Batch download playlists up to 100 items efficiently.</p>

        <form onSubmit={handleGetInfo} className="flex flex-col gap-4 mb-8">
          <textarea
            rows={3}
            placeholder="Paste YouTube URLs or Playlist links here... (one per line)"
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all text-white placeholder-neutral-500 text-lg shadow-inner resize-y"
            value={urlText}
            onChange={(e) => setUrlText(e.target.value)}
            disabled={loading || downloading}
          />
          <button
            type="submit"
            disabled={loading || downloading || urlText.trim() === ""}
            className="bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:hover:bg-red-600 text-white font-semibold px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-red-500/20 active:scale-95 text-lg"
          >
            {loading ? "Fetching Playlist..." : "Get Info"}
          </button>
        </form>

        {message && (
          <div className={`p-5 rounded-xl mb-8 font-medium animate-in fade-in ${message.includes("Error") || message.includes("failed") ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
            {message}
          </div>
        )}

        {videos.length > 0 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Queue ({videos.length} videos)</h2>
              <span className="text-neutral-400 text-sm">{downloadedIds.size} downloaded</span>
            </div>

            <div className="max-h-64 overflow-y-auto mb-6 bg-neutral-950 border border-neutral-800 rounded-xl p-2 space-y-1">
              {videos.map((vid, idx) => {
                const isDownloaded = downloadedIds.has(vid.id);
                const isCurrentBatch = idx >= downloadIndex && idx < downloadIndex + 10;
                
                return (
                  <div 
                    key={`${vid.id}-${idx}`} 
                    className={`p-3 rounded-lg flex items-center gap-3 text-sm transition-colors ${
                      isDownloaded 
                        ? "bg-green-500/10 text-neutral-300 border border-green-500/20" 
                        : isCurrentBatch
                          ? "bg-neutral-800 text-white border border-neutral-700"
                          : "text-neutral-500"
                    }`}
                  >
                    <span className="w-6 font-mono text-xs opacity-50">{idx + 1}.</span>
                    <span className="flex-1 truncate font-medium">{vid.title || "Video"}</span>
                    {isDownloaded && <span className="text-green-500 text-xs font-bold px-2 py-1 bg-green-500/20 rounded-md">DONE</span>}
                  </div>
                );
              })}
            </div>
            
            {remaining > 0 ? (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-neutral-400 text-center font-medium">Ready to download items {downloadIndex + 1} to {downloadIndex + nextBatchSize}</p>
                <div className="flex gap-4">
                  {!downloading ? (
                    <>
                      <button
                        onClick={() => handleDownloadBatch('video')}
                        className="flex-1 bg-white hover:bg-neutral-200 text-black font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-white/10 active:scale-95"
                      >
                        Download Next {nextBatchSize} (MP4)
                      </button>
                      <button
                        onClick={() => handleDownloadBatch('audio')}
                        className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md active:scale-95 border border-neutral-700"
                      >
                        Download Next {nextBatchSize} (MP3)
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleCancel}
                      className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-red-500/20 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <span className="w-4 h-4 rounded-full bg-white animate-pulse"></span>
                      Stop Downloading
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl font-bold">
                All items in the queue have been processed!
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
