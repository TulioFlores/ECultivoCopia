export interface SensorData {
    // La MAC es lo único obligatorio para identificar el origen
    mac_address: string;

    // Firma de índice: permite recibir cualquier llave de sensor 
    // que coincida con el catálogo de la DB
    [key: string]: any;

    // Propiedades opcionales (?) para mantener compatibilidad y autocompletado
    temp_ambiente?: number;      
    temp_tierra?: number;        
    humedad_ambiente?: number;   
    humedad_tierra?: number;     
    ph?: number;
    nitrogeno?: number;          
    fosforo?: number;            
    potasio?: number;            
    conductividad?: number;      
    salinidad?: number;          
    luz_lux?: number;            
    intensidad_solar_uv?: number; 
    lluvia?: boolean | number;            
    calidad_aire_ppm?: number;   
    gases_peligrosos?: number;   
    nivel_agua_tanque?: number;  
}