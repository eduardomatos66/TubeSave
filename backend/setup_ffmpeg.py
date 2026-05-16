import urllib.request
import zipfile
import os
import shutil

def download_ffmpeg():
    if os.path.exists("ffmpeg.exe") and os.path.exists("ffprobe.exe"):
        print("FFmpeg already exists. Skipping download.")
        return

    url = "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip"
    zip_path = "ffmpeg.zip"

    print("Downloading FFmpeg...")
    urllib.request.urlretrieve(url, zip_path)

    print("Extracting FFmpeg...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall("ffmpeg_temp")

    # Move ffmpeg.exe and ffprobe.exe to current directory
    base_dir = [name for name in os.listdir("ffmpeg_temp") if name.startswith("ffmpeg")][0]
    os.rename(f"ffmpeg_temp/{base_dir}/bin/ffmpeg.exe", "ffmpeg.exe")
    os.rename(f"ffmpeg_temp/{base_dir}/bin/ffprobe.exe", "ffprobe.exe")

    # Cleanup
    os.remove(zip_path)
    shutil.rmtree("ffmpeg_temp")

    print("FFmpeg downloaded and extracted successfully.")

if __name__ == "__main__":
    download_ffmpeg()
