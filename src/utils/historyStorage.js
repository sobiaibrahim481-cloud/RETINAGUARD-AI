/**
 * Persistent client-side screening history backed by localStorage.
 * Pre-seeded with realistic demonstration clinical screening records.
 */

const STORAGE_KEY = 'retinaguard_ai_history_v1';

const SEED_HISTORY = [
  {
    id: 'RG-2026-1048',
    timestamp: '2026-12-22T14:22:00.000Z',
    patientName: 'Usman Tariq',
    patientAge: '56',
    predictedClass: 'Diabetic Retinopathy',
    confidence: 94.8,
    riskLevel: 'HIGH',
    probabilities: {
      Cataract: 1.9,
      'Diabetic Retinopathy': 94.8,
      Glaucoma: 2.1,
      Normal: 1.2,
    },
    sourceImage: '/images/fundus-dr.jpg',
    fileName: 'OD_fundus_tariq_2026.jpg',
    mode: 'mock',
  },
  {
    id: 'RG-2026-1047',
    timestamp: '2026-12-20T09:45:00.000Z',
    patientName: 'Hina Mehmood',
    patientAge: '32',
    predictedClass: 'Normal',
    confidence: 97.4,
    riskLevel: 'LOW',
    probabilities: {
      Cataract: 0.7,
      'Diabetic Retinopathy': 0.5,
      Glaucoma: 1.4,
      Normal: 97.4,
    },
    sourceImage: '/images/fundus-normal.jpg',
    fileName: 'OS_screening_hina.png',
    mode: 'mock',
  },
  {
    id: 'RG-2026-1046',
    timestamp: '2026-12-18T16:10:00.000Z',
    patientName: 'Kamran Siddiqui',
    patientAge: '67',
    predictedClass: 'Glaucoma',
    confidence: 88.2,
    riskLevel: 'HIGH',
    probabilities: {
      Cataract: 3.1,
      'Diabetic Retinopathy': 2.4,
      Glaucoma: 88.2,
      Normal: 6.3,
    },
    sourceImage: '/images/fundus-glaucoma.jpg',
    fileName: 'OD_opticdisc_ks.jpg',
    mode: 'mock',
  },
  {
    id: 'RG-2026-1045',
    timestamp: '2026-12-15T11:05:00.000Z',
    patientName: 'Zainab Farooq',
    patientAge: '72',
    predictedClass: 'Cataract',
    confidence: 66.4,
    riskLevel: 'MODERATE',
    probabilities: {
      Cataract: 66.4,
      'Diabetic Retinopathy': 12.1,
      Glaucoma: 9.8,
      Normal: 11.7,
    },
    sourceImage: '/images/fundus-cataract.jpg',
    fileName: 'OS_lens_scan_zf.jpg',
    mode: 'mock',
  },
  {
    id: 'RG-2026-1044',
    timestamp: '2026-12-12T13:30:00.000Z',
    patientName: 'Bilal Ahmed',
    patientAge: '41',
    predictedClass: 'Normal',
    confidence: 92.6,
    riskLevel: 'LOW',
    probabilities: {
      Cataract: 2.2,
      'Diabetic Retinopathy': 1.8,
      Glaucoma: 3.4,
      Normal: 92.6,
    },
    sourceImage: '/images/fundus-normal.jpg',
    fileName: 'OD_annual_bilal.jpg',
    mode: 'mock',
  },
];

export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_HISTORY));
      return SEED_HISTORY;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_HISTORY;
  } catch {
    return SEED_HISTORY;
  }
}

export function saveHistoryRecord(record) {
  const existing = loadHistory();
  // Avoid exceeding localStorage quota with giant base64 strings
  const safeRecord = {
    ...record,
    gradcamImage: undefined,
    claheImage: undefined,
    sourceImage:
      record.sourceImage && record.sourceImage.length > 450000
        ? '/images/fundus-' +
          (record.predictedClass === 'Diabetic Retinopathy'
            ? 'dr'
            : record.predictedClass.toLowerCase()) +
          '.jpg'
        : record.sourceImage,
  };
  const updated = [safeRecord, ...existing.filter((item) => item.id !== record.id)].slice(0, 40);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Fallback if quota reached: keep lightweight metadata only
    const compact = updated.slice(0, 15).map((item) => ({
      ...item,
      sourceImage: item.sourceImage?.startsWith('/images/')
        ? item.sourceImage
        : '/images/fundus-normal.jpg',
    }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
  }
  return updated;
}

export function deleteHistoryRecord(id) {
  const updated = loadHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage error
  }
  return updated;
}

export function clearHistory() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  } catch {
    // Ignore storage error
  }
  return [];
}

export function resetSeedHistory() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_HISTORY));
  } catch {
    // Ignore storage error
  }
  return SEED_HISTORY;
}
