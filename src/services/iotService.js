import api from './api';
import { getGuestDeviceId } from '../utils/guestDevice';

const CACHE_KEY = 'permata_iot_projects_cache_v1';

function readLocalCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalCache(map) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

/**
 * Mengambil seluruh proyek / modifikasi IoT tersimpan dari database MySQL,
 * dengan sinkronisasi cache lokal bila server belum di-restart.
 */
export async function listIotProjects() {
  const deviceId = getGuestDeviceId();
  const cached = readLocalCache();
  try {
    const res = await api.get('/iot/projects', {
      params: { device_id: deviceId },
      headers: { 'X-Guest-Device-Id': deviceId },
    });
    const dbRows = res.data?.data || [];
    // Gabungkan ke cache lokal agar selalu terbaru
    const nextCache = { ...cached };
    for (const r of dbRows) {
      nextCache[r.project_key] = r;
    }
    writeLocalCache(nextCache);
    return Object.values(nextCache);
  } catch {
    return Object.values(cached);
  }
}

/**
 * Menyimpan atau memperbarui proyek IoT ke database MySQL (+ cache lokal fallback).
 */
export async function saveIotProject(payload) {
  const deviceId = getGuestDeviceId();
  const cache = readLocalCache();
  cache[payload.project_key] = {
    ...payload,
    updated_at: new Date().toISOString(),
  };
  writeLocalCache(cache);

  const res = await api.post(
    '/iot/projects',
    {
      ...payload,
      device_id: deviceId,
    },
    {
      headers: { 'X-Guest-Device-Id': deviceId },
    }
  );
  return res.data?.data;
}

/**
 * Menghapus proyek atau mengembalikan template preset ke pengaturan awal.
 */
export async function deleteIotProject(projectKey) {
  const deviceId = getGuestDeviceId();
  const cache = readLocalCache();
  delete cache[projectKey];
  writeLocalCache(cache);

  await api.delete(`/iot/projects/${encodeURIComponent(projectKey)}`, {
    params: { device_id: deviceId },
    headers: { 'X-Guest-Device-Id': deviceId },
  });
}
