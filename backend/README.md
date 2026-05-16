# TubeSave - Backend

![Backend Architecture Diagram](../assets/architecture.png)

This is the backend component of the TubeSave project. It provides the REST API that interfaces with YouTube to fetch metadata and download videos or audio.

## Tech Stack
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10)
- **Downloader Engine**: `yt-dlp`
- **Media Processing**: `ffmpeg` (Required for merging high-quality video/audio tracks and extracting mp3 files).

## Core Responsibilities
1. **Metadata Extraction**: Rapidly parsing playlists and extracting individual video titles/URLs (capped at 100 items).
2. **Batch Downloading**: Handling concurrent chunked downloads securely.
3. **Download Archiving**: Utilizing an `archive.txt` file inside the `downloads/` directory to remember previously downloaded videos and skip them in future requests, drastically speeding up playlist synchronization.
4. **Anti-Bot Circumvention**: Configured to impersonate mobile clients (`player_client: android/ios`) to avoid YouTube's aggressive `HTTP Error 403: Forbidden` blocks on web clients.

## Available Endpoints
- `POST /api/info`: Accepts a list of URLs (or a playlist URL). Returns a JSON object with a count and an array of up to 100 video items.
- `POST /api/download`: Accepts a list of URLs and a format (`video` or `audio`). Initiates the download process and writes files to the `downloads/` directory.

## Running Locally (Without Docker)

1. **Virtual Environment Setup**:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **FFmpeg Setup (Windows Only)**:
   If you are running this natively on Windows without Docker, you must have FFmpeg. You can run the included setup script:
   ```bash
   python setup_ffmpeg.py
   ```
   This downloads and extracts `ffmpeg.exe` to the local directory.

4. **Start the Server**:
   ```bash
   python main.py
   ```
   The backend will be available at `http://localhost:8000`.
