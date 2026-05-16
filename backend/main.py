from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import yt_dlp
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DownloadRequest(BaseModel):
    urls: list[str]
    format: str = "video" # 'video' or 'audio'

class InfoRequest(BaseModel):
    urls: list[str]

cancel_flag = False

@app.post("/api/cancel")
def cancel_download():
    global cancel_flag
    cancel_flag = True
    return {"message": "Cancellation requested"}

def progress_hook(d):
    global cancel_flag
    if cancel_flag:
        raise Exception("Download cancelled by user")

@app.post("/api/info")
def get_video_info(req: InfoRequest):
    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        'extract_flat': True,
        'playlistend': 100, # Limit to 100 items
        'extractor_args': {'youtube': {'player_client': ['android', 'ios']}}
    }
    
    videos = []
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            for url in req.urls:
                info = ydl.extract_info(url, download=False)
                if 'entries' in info: # Playlist
                    for entry in info['entries']:
                        if entry:
                            v_url = entry.get('url')
                            if not v_url and entry.get('id'):
                                v_url = f"https://www.youtube.com/watch?v={entry.get('id')}"
                            videos.append({
                                "id": entry.get('id'),
                                "title": entry.get('title'),
                                "url": v_url
                            })
                else: # Single video
                    videos.append({
                        "id": info.get('id'),
                        "title": info.get('title'),
                        "url": info.get('webpage_url') or url
                    })
                    
            return {
                "videos": videos[:100],
                "count": len(videos[:100])
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/download")
def download_video(req: DownloadRequest):
    output_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "downloads")
    os.makedirs(output_dir, exist_ok=True)
    
    global cancel_flag
    cancel_flag = False
    
    import sys
    ydl_opts = {
        'outtmpl': os.path.join(output_dir, '%(title)s.%(ext)s'),
        'extractor_args': {'youtube': {'player_client': ['android', 'ios']}},
        'download_archive': os.path.join(output_dir, 'archive.txt'), # Skip already downloaded
        'concurrent_fragment_downloads': 10, # Limit simultaneous fragment downloads
        'progress_hooks': [progress_hook],
    }
    
    if sys.platform == "win32":
        ydl_opts['ffmpeg_location'] = os.path.dirname(os.path.abspath(__file__))
    
    if req.format == "audio":
        ydl_opts.update({
            'format': 'bestaudio/best',
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }],
        })
    else:
        ydl_opts.update({
            'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
        })
        
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download(req.urls)
            return {"status": "success", "message": f"Download finished. Checked {len(req.urls)} links/playlists. See archive for skipped files."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
