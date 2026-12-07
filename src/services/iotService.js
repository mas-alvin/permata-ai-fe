import api from './api';
import { getGuestDeviceId } from '../utils/guestDevice';

/**
 * Mengambil seluruh proyek / modifikasi IoT tersimpan dari database (Auth JWT atau Guest device_id).
 */
export async function listIotProjects() {
  const deviceId = getGuestDeviceId();
  const res = await api.get('/iot/projects', {
    params: { device_id: deviceId },
    headers: { 'X-Guest-Device-Id': deviceId },
  });
  return res.data?.data || [];
}

/**
 * Menyimpan atau memperbarui proyek IoT (komponen, nilai resistor, warna LED, kabel, & sketch kode) ke database.
 */
export async function saveIotProject(payload) {
  const deviceId = getGuestDeviceId();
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
 * Menghapus proyek atau mengembalikan template preset ke pengaturan awal di database.
 */
export async function deleteIotProject(projectKey) {
  const deviceId = getGuestDeviceId();
  await api.delete(`/iot/projects/${encodeURIComponent(projectKey)}`, {
    params: { device_id: deviceId },
    headers: { 'X-Guest-Device-Id': deviceId },
  });
}
