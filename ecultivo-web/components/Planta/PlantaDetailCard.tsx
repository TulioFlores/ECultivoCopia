"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle, Image as ImageIcon, Leaf, Wifi, Calendar, ChevronRight, Trash2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { StatusBanner } from './StatusBanner';
import { PlantaImageHandler } from './PlantaImageHandler';
import { DeleteDeviceModal } from './DeleteDeviceModal';
import { getSocket } from '@/lib/socket';
import { csrfFetch } from '@/lib/csrf';

interface PlantDetailCardProps {
  dispositivoId: string;
  plantData?: PlantData;
}

// Datos que /api/dispositivos ya incluye por planta (alias, especie, imagen, estado, conexión)
export interface PlantData {
  alias: string;
  mac_address: string;
  image_url?: string | null;
  ultima_conexion?: string | null;
  fecha_vinculacion?: string;
  nombre_comun?: string | null;
  ultima_prediccion?: string;
  confianza?: number | null;
  horas_para_estres?: number | null;
  cluster_id?: number | null;
  [key: string]: unknown;
}

// Mapeo de estados de la IA a etiquetas legibles
const statusMapping: Record<string, string> = {
  'normal': 'Saludable',
  'estres_hidrico': 'Estrés Hídrico',
  'exceso_humedad': 'Exceso Humedad',
  'poca_luz': 'Poca Luz',
  'alerta_ph': 'pH Anormal',
  'alerta_gas': 'Gases Altos',
  'sin_modelo': 'Sin Modelo'
};

const normalizar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/_/g, ' ');
// Compatibilidad con las predicciones históricas que no identifican el sensor.
const SENSOR_POR_ESTADO: Record<string, string> = {
  'Exceso Humedad': 'hum_tierra', 'Estrés Hídrico': 'hum_tierra',
  'Poca Luz': 'luz', 'pH Anormal': 'ph', 'Gases Altos': 'gas',
};
type LecturaSensor = { nombre: string; unidad: string; valor: number | null };

export const PlantDetailCard = ({ dispositivoId, plantData: initialPlantData }: PlantDetailCardProps) => {

  // Modo controlado: /api/dispositivos ya trajo alias, especie, imagen, estado y conexión,
  // así que NO volvemos a pedir el detalle planta por planta.
  const esControlado = initialPlantData !== undefined;

  const [plantData, setPlantData] = useState<any>(esControlado ? initialPlantData : null);
  const [currentStatus, setCurrentStatus] = useState<string>(
    esControlado
      ? (statusMapping[initialPlantData?.ultima_prediccion ?? 'normal'] || initialPlantData?.ultima_prediccion || 'Saludable')
      : 'Cargando...'
  );
  const [sensores, setSensores] = useState<Record<string, LecturaSensor>>({});
  useEffect(() => {
    let activo = true;
    setSensores({});
    fetch(`/api/sensores/${dispositivoId}/ultimas`, { credentials: 'include' })
      .then(async response => {
        if (!response.ok) return;
        const json = await response.json();
        const valores: Record<string, LecturaSensor> = {};
        for (const lectura of json.datos ?? []) {
          if (!lectura.codigo) continue;
          const key = String(lectura.codigo).toLowerCase();
          valores[key] = { nombre: lectura.nombre, unidad: lectura.unidad_medida ?? '',
            valor: lectura.valor == null || lectura.valor === '' || !Number.isFinite(Number(lectura.valor)) ? null : Number(lectura.valor) };

        }
        if (activo) setSensores(prev => ({ ...valores, ...prev }));
      }).catch(() => {});
    return () => { activo = false; };
  }, [dispositivoId]);
  const codigoExplicito = String(plantData?.sensor_alerta ?? '').toLowerCase();
  const coincidencias = Object.keys(sensores).filter(key => {
    const estado = ` ${normalizar(currentStatus)} `;
    return estado.includes(` ${normalizar(key)} `) || estado.includes(` ${normalizar(sensores[key].nombre)} `);
  });
  // Una alerta ambigua no debe presentar arbitrariamente otro sensor como causa.
  const codigoAlerta = codigoExplicito || SENSOR_POR_ESTADO[currentStatus] || (coincidencias.length === 1 ? coincidencias[0] : '');
  const lecturaAlerta = codigoAlerta ? sensores[codigoAlerta] ?? { nombre: 'Sensor relacionado', unidad: '', valor: null } : null;
  const [horasParaEstres, setHorasParaEstres] = useState<number | null>(
    esControlado ? (initialPlantData?.horas_para_estres ?? null) : null
  );
  const [clusterId, setClusterId] = useState<number | null>(
    esControlado ? (initialPlantData?.cluster_id ?? null) : null
  );
  const [isLoading, setIsLoading] = useState(!esControlado);
  const [isUpdatingImage, setIsUpdatingImage] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const pathname = usePathname();

  const handleDeleteConfirm = async (password: string) => {
    const response = await csrfFetch(`/api/dispositivos/${dispositivoId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    const json = await response.json();
    if (response.ok) {
      window.location.reload();
    } else {
      throw new Error(json.mensaje || 'Error al eliminar');
    }
  };

  const handleImageChangeClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    setIsUpdatingImage(true);
    try {
      const response = await csrfFetch(`/api/dispositivos/${dispositivoId}/imagen`, {
        method: 'PATCH',
        body: formData,
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.mensaje || 'Error al actualizar la imagen');
      }

      setPlantData((prev: any) => ({
        ...prev,
        image_url: json.image_url
      }));

    } catch (error: any) {
      console.error('Error subiendo imagen:', error);
    } finally {
      setIsUpdatingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    // Modo controlado: los datos ya vienen del listado /api/dispositivos
    if (esControlado) return;

    const fetchPlantDetails = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/dispositivos/${dispositivoId}`,
          { credentials: 'include' }
        );
        
        const json = await response.json();
        
        if (!response.ok) {
          throw new Error(json.mensaje || 'Error en la respuesta de la API');
        }
        
        setPlantData(json.datos);
        const initialPred = json.datos?.ultima_prediccion || 'normal';
        setCurrentStatus(statusMapping[initialPred] || initialPred);
        setHorasParaEstres(json.datos?.horas_para_estres ?? null);
        setClusterId(json.datos?.cluster_id ?? null);
      } catch (error: any) {
        console.error('Error cargando detalles de la planta:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (dispositivoId) {
      fetchPlantDetails();
    }
  }, [dispositivoId, esControlado]);

  // Mantener sincronizados los datos si el padre refresca el listado
  useEffect(() => {
    if (esControlado && initialPlantData) {
      setPlantData(initialPlantData);
      setCurrentStatus(statusMapping[initialPlantData.ultima_prediccion ?? 'normal'] || initialPlantData.ultima_prediccion || 'Saludable');
      setHorasParaEstres(initialPlantData.horas_para_estres ?? null);
      setClusterId(initialPlantData.cluster_id ?? null);
    }
  }, [initialPlantData, esControlado]);

  // Suscribirse a actualizaciones en tiempo real para el estado de conexión e IA
  useEffect(() => {
    if (!dispositivoId) return;

    const socket = getSocket();
    socket.emit('join-device', dispositivoId);

    const handleNewMeasurement = (data: any) => {
      if (data.dispositivo_id === dispositivoId) {
        setSensores(prev => {
          const next = { ...prev };
          for (const key of Object.keys(prev)) {
            if (Object.prototype.hasOwnProperty.call(data, key)) {
              const valor = data[key];
              next[key] = { ...prev[key], valor: valor == null || valor === '' || !Number.isFinite(Number(valor)) ? null : Number(valor) };
            }
          }
          return next;
        });
        setPlantData((prev: any) => ({
          ...prev,
          ultima_conexion: data.ultima_conexion || new Date().toISOString()
        }));
      }
    };

    // Escuchar cambios de estado de la IA
    const handleStatusUpdate = (data: any) => {
      if (data.dispositivo_id === dispositivoId && data.prediccion) {
        setCurrentStatus(statusMapping[data.prediccion] || data.prediccion);
        setPlantData((prev: any) => ({ ...prev, sensor_alerta: data.sensor_alerta ?? null }));
        if (data.horas_para_estres != null) setHorasParaEstres(data.horas_para_estres);
        if (data.cluster_id != null) setClusterId(data.cluster_id);
      }
    };

    socket.on('new-measurement', handleNewMeasurement);
    socket.on('status-update', handleStatusUpdate);

    return () => {
      socket.off('new-measurement', handleNewMeasurement);
      socket.off('status-update', handleStatusUpdate);
    };
  }, [dispositivoId]);

  // Vistas de Carga y Error usando colores semánticos (surface, muted, brand)
  if (isLoading) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-96 flex flex-col justify-center items-center w-full transition-colors">
        <Loader2 className="animate-spin text-brand-main mb-3" size={32} />
        <p className="text-content-muted font-medium">Cargando detalles...</p>
      </div>
    );
  }

  if (!plantData) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle h-96 flex flex-col justify-center items-center w-full transition-colors">
        <AlertCircle className="text-content-muted mb-3" size={36} />
        <p className="text-content-muted font-medium">No se encontró el dispositivo.</p>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-3xl p-5 shadow-sm border border-outline-subtle w-full flex flex-col transition-colors">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

      {/* 1. Imagen Principal con Controles */}
      <PlantaImageHandler 
        imageUrl={plantData.image_url}
        alias={plantData.alias}
        onViewImage={() => window.open(plantData.image_url, '_blank')}
        onChangeImage={handleImageChangeClick}
        isUpdating={isUpdatingImage}
      />

      {/* 2. Título (Alias) y Especie */}
      <div className="mb-5 relative">
        <div className="flex justify-between items-start">
          <h2 className="text-xl font-bold text-content-main mb-1 truncate pr-2">
            {plantData.alias}
          </h2>
          {/* Indicador de Conexión */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-surface border border-outline-subtle shadow-sm shrink-0">
            <span className={`w-2 h-2 rounded-full ${
              (() => {
                if (!plantData.ultima_conexion) return 'bg-gray-400';
                const lastSeen = new Date(plantData.ultima_conexion).getTime();
                const now = new Date().getTime();
                const diffMinutes = (now - lastSeen) / 1000 / 60;
                return diffMinutes < 20 ? 'bg-green-500 animate-pulse' : 'bg-gray-400';
              })()
            }`} />
            <span className="text-[10px] font-bold text-content-muted uppercase tracking-wider">
              {(() => {
                if (!plantData.ultima_conexion) return 'Desconectado';
                const lastSeen = new Date(plantData.ultima_conexion).getTime();
                const now = new Date().getTime();
                const diffMinutes = (now - lastSeen) / 1000 / 60;
                return diffMinutes < 20 ? 'En Línea' : 'Desconectado';
              })()}
            </span>
          </div>
        </div>
        <div className="flex items-center text-content-muted">
          <Leaf size={16} className="text-success-main mr-2 shrink-0" />
          <span className="italic text-sm truncate">
            {plantData.nombre_comun}
          </span>
        </div>
      </div>

      <hr className="border-outline-subtle w-full mb-5" />

      {/* 3. Información Técnica */}
      <div className="flex flex-col gap-4 w-full mt-auto">

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Fila MAC Address */}
          <div className="flex items-center">
            {/* Clases generadas directamente de tus variables de tech */}
            <div className="w-10 h-10 bg-tech-wifi-bg rounded-xl flex items-center justify-center mr-3 shrink-0">
              <Wifi size={20} className="text-tech-wifi-icon" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-content-muted font-medium">Dispositivo</p>
              <p className="text-sm text-content-main font-semibold truncate">
                {plantData.mac_address.split(':').slice(0, 2).join(':')}:XX:XX:...
              </p>
            </div>
          </div>

          {/* Fila Fecha Registro */}
          <div className="flex items-center">
            {/* Clases generadas directamente de tus variables de tech */}
            <div className="w-10 h-10 bg-tech-date-bg rounded-xl flex items-center justify-center mr-3 shrink-0">
              <Calendar size={20} className="text-tech-date-icon" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-content-muted font-medium">Registrado</p>
              <p className="text-sm text-content-main font-semibold truncate">
                {plantData.fecha_vinculacion
                  ? new Date(plantData.fecha_vinculacion).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric'
                  })
                  : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Status Banner */}
        <div className="w-full mt-2">
          <StatusBanner
            status={currentStatus}
            lectura={lecturaAlerta}
            horasParaEstres={horasParaEstres}
            clusterId={clusterId}
          />
        </div>

        {/* Botón Ver Detalles (Solo en /home) */}

        {pathname === '/home' && (
          <>
            <hr className="border-outline-subtle w-full my-1 mt-4" />
            <div className="flex justify-between items-center w-full">
              <Link 
                href={`/planta/${dispositivoId}`} 
                className="flex items-center text-success-main font-medium hover:text-success-hover transition-colors"
              >
                Ver Detalles <ChevronRight size={18} className="ml-1" />
              </Link>

              <button 
                onClick={() => setIsDeleteModalOpen(true)}
                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                title="Eliminar dispositivo"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </>
        )}
      </div>

      <DeleteDeviceModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        deviceName={plantData.alias}
      />
    </div>
  );
};
