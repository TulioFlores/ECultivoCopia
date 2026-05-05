"use client";

import React from 'react';
import { Eye, Camera, Image as ImageIcon, Loader2 } from 'lucide-react';

interface PlantaImageHandlerProps {
  imageUrl?: string;
  alias?: string;
  onViewImage?: () => void;
  onChangeImage?: () => void;
  isUpdating?: boolean;
}

export const PlantaImageHandler = ({
  imageUrl,
  alias,
  onViewImage,
  onChangeImage,
  isUpdating = false
}: PlantaImageHandlerProps) => {
  return (
    <div className="group relative h-48 md:h-64 rounded-2xl overflow-hidden bg-surface-hover mb-5 flex justify-center items-center cursor-pointer transition-all duration-300">

      {/* Overlay de Carga */}
      {isUpdating && (
        <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center text-white transition-all">
          <Loader2 className="animate-spin mb-3 text-brand-main" size={36} />
          <span className="text-sm font-bold tracking-wider uppercase">Actualizando...</span>
        </div>
      )}
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt={`Foto de ${alias}`}
            className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />

          {/* Overlay con botones en hover */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewImage?.();
              }}
              className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl border border-white/30 text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg"
              title="Ver imagen completa"
            >
              <Eye size={22} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onChangeImage?.();
              }}
              className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl border border-white/30 text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg"
              title="Cambiar imagen"
            >
              <Camera size={22} />
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 text-outline-strong">
          <ImageIcon size={48} />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onChangeImage?.();
            }}
            className="px-4 py-2 bg-brand-main/10 hover:bg-brand-main/20 text-brand-main rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 border border-brand-main/20"
          >
            <Camera size={18} />
            Agregar imagen
          </button>
        </div>
      )}
    </div>
  );
};
