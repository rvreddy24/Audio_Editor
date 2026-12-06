import { LoadedFile, ProcessingResult } from './types';

export const API_BASE = ((import.meta as any).env?.VITE_API_BASE || '/api').replace(/\/+$/, '');
export const MAX_SERVER_UPLOAD_MB = 95;
export const MAX_SERVER_UPLOAD_BYTES = MAX_SERVER_UPLOAD_MB * 1024 * 1024;

export function formatApiHttpError(status: number, fallback: string): string {
  if (status === 413) {
    return `File exceeds the ${MAX_SERVER_UPLOAD_MB} MB server upload limit. Please compress or trim the file first.`;
  }
  if (status === 429) {
    return 'Too many requests in a short period. Please wait a moment and try again.';
  }
  if (status === 502 || status === 503 || status === 504) {
    return 'The media processing server is temporarily waking up or unavailable. Please wait a few seconds and retry.';
  }
  return fallback;
}

async function readApiError(res: Response, fallback: string): Promise<string> {
  const err = await res.json().catch(() => null);
  if (err && typeof err.error === 'string' && err.error.trim()) {
    return err.error;
  }
  return formatApiHttpError(res.status, `${fallback} (HTTP ${res.status})`);
}

export async function checkHealth(): Promise<{ status: string; ffmpeg: boolean; version: string }> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Backend server is not responding');
  return res.json();
}

export function uploadFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<LoadedFile> {
  if (file.size > MAX_SERVER_UPLOAD_BYTES) {
    return Promise.reject(
      new Error(
        `File "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the ${MAX_SERVER_UPLOAD_MB} MB server upload limit.`
      )
    );
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    xhr.open('POST', `${API_BASE}/upload`);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve({
            ...data,
            isVideo: data.probe?.hasVideo && !file.type.startsWith('audio/')
          });
        } catch (e: any) {
          reject(new Error(`Failed to parse upload response: ${e.message}`));
        }
      } else {
        try {
          const errData = JSON.parse(xhr.responseText);
          reject(
            new Error(
              errData.error ||
                formatApiHttpError(xhr.status, `Upload failed with status ${xhr.status}`)
            )
          );
        } catch {
          reject(
            new Error(formatApiHttpError(xhr.status, `Upload failed with status ${xhr.status}`))
          );
        }
      }
    };

    xhr.onerror = () =>
      reject(
        new Error(
          'Network error during upload. Please verify your internet connection or try again shortly.'
        )
      );
    xhr.ontimeout = () =>
      reject(new Error('Upload timed out. Please try again with a smaller file or stable connection.'));
    xhr.send(formData);
  });
}

export async function convertAudio(params: {
  fileId: string;
  targetFormat: string;
  bitrate?: string;
  sampleRate?: number | string;
  channels?: number | string;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Conversion failed'));
  }
  return res.json();
}

export async function trimAudio(params: {
  fileId: string;
  start: number;
  end: number;
  mode?: 'keep' | 'remove';
  fadeIn?: number;
  fadeOut?: number;
  targetFormat?: string;
  bitrate?: string;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/trim`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Trimming failed'));
  }
  return res.json();
}

export async function videoToAudio(params: {
  fileId: string;
  targetFormat?: string;
  bitrate?: string;
  sampleRate?: number | string;
  channels?: number | string;
  start?: number;
  end?: number;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/video-to-audio`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Extraction failed'));
  }
  return res.json();
}

export async function applyEffects(params: {
  fileId: string;
  speed?: number;
  pitch?: number;
  preservePitch?: boolean;
  volume?: number;
  normalize?: 'none' | 'ebu_r128' | 'peak';
  bass?: number;
  treble?: number;
  preset?: string;
  reverse?: boolean;
  panning8D?: boolean;
  vocalRemover?: boolean;
  noiseReduction?: 'none' | 'light' | 'medium' | 'heavy';
  targetFormat?: string;
  bitrate?: string;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/effects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Effects processing failed'));
  }
  return res.json();
}

export async function adjustVolume(params: {
  fileId: string;
  volume: number;
  targetFormat?: string;
  bitrate?: string;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/volume`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Volume adjustment failed'));
  }
  return res.json();
}

export async function reduceNoise(params: {
  fileId: string;
  strength?: 'light' | 'medium' | 'heavy';
  noiseReductionDb?: number;
  targetFormat?: string;
  bitrate?: string;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/noise-reduction`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Noise reduction failed'));
  }
  return res.json();
}

export async function mergeAudio(params: {
  files?: File[];
  fileIds?: string[];
  crossfade?: number;
  targetFormat?: string;
  bitrate?: string;
}): Promise<ProcessingResult> {
  const formData = new FormData();
  if (params.files) {
    for (const f of params.files) {
      if (f.size > MAX_SERVER_UPLOAD_BYTES) {
        throw new Error(
          `File "${f.name}" exceeds the ${MAX_SERVER_UPLOAD_MB} MB server upload limit.`
        );
      }
      formData.append('files', f);
    }
  }
  if (params.fileIds) {
    formData.append('fileIds', JSON.stringify(params.fileIds));
  }
  formData.append('crossfade', (params.crossfade || 0).toString());
  formData.append('targetFormat', params.targetFormat || 'mp3');
  formData.append('bitrate', params.bitrate || '320k');

  const res = await fetch(`${API_BASE}/merge`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Audio merge failed'));
  }
  return res.json();
}

export async function updateMetadata(params: {
  fileId: string;
  title?: string;
  artist?: string;
  album?: string;
  year?: string;
  genre?: string;
  comment?: string;
}): Promise<ProcessingResult> {
  const res = await fetch(`${API_BASE}/metadata`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, 'Metadata update failed'));
  }
  return res.json();
}
