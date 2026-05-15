#include "nvs_flash.h"

void setup() {
  Serial.begin(115200);
  delay(2000);
  
  Serial.println("🔥 ¡INICIANDO BORRADO TOTAL DE MEMORIA NVS!");
  
  // Esta función borra TODA la partición de almacenamiento de datos del ESP32
  esp_err_t err = nvs_flash_erase();
  
  if (err == ESP_OK) {
    Serial.println("✅ La memoria Flash ha sido totalmente purgada.");
  } else {
    Serial.printf("❌ Error al intentar borrar: %s\n", esp_err_to_name(err));
  }

  // Opcional: Reinicializar para confirmar que quedó limpia
  nvs_flash_init();
  
  Serial.println("\n[SISTEMA LIMPIO] Ya puedes cargar cualquier otro código.");
}

void loop() {
  // Nada que hacer aquí
}
