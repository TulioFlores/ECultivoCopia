import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://ml_service:8000';

export class ModelModel {

  static async obtenerMetricas() {
    const { data } = await axios.get(`${ML_SERVICE_URL}/internal/metrics`, { timeout: 5000 });
    return data;
  }

  static async obtenerMetricaPorVersion(version: number) {
    const { data } = await axios.get(`${ML_SERVICE_URL}/internal/metrics/${version}`, { timeout: 5000 });
    return data;
  }

  static async iniciarReentrenamiento(dispositivo_id: string) {
    const { data } = await axios.post(
      `${ML_SERVICE_URL}/train/${dispositivo_id}`,
      {},
      { timeout: 10000 },
    );
    return data;
  }
}
