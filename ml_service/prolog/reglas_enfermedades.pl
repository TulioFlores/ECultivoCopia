% Base de Conocimiento del Diagnosticador Experto de Plantas (Prolog)

:- dynamic si/1.
:- dynamic no/1.
:- dynamic desconocido/1.
:- dynamic pregunta_actual/1.

% Limpiar la memoria de la sesión actual
limpiar :-
    retractall(si(_)),
    retractall(no(_)),
    retractall(desconocido(_)),
    retractall(pregunta_actual(_)).

% --- REGLAS DE ENFERMEDADES / PLAGAS ---

% --- REGLAS DE ENFERMEDADES / PLAGAS (50 DIAGNÓSTICOS) ---
% 1-10: Deficiencias Nutricionales
enfermedad(falta_de_agua) :- sintoma(hojas_amarillas), sintoma(tierra_seca), sintoma(hojas_caidas).
enfermedad(exceso_de_agua) :- sintoma(hojas_amarillas), sintoma(tierra_encharcada), sintoma(tallo_blando).
enfermedad(clorosis_ferrica) :- sintoma(hojas_amarillas_con_nervaduras_verdes).
enfermedad(falta_de_magnesio) :- sintoma(hojas_amarillas_con_nervaduras_verdes).
enfermedad(deficiencia_de_calcio) :- sintoma(bordes_de_hojas_nuevas_quemados), sintoma(fruto_podrido_por_debajo).
enfermedad(falta_de_nitrogeno) :- sintoma(toda_la_planta_pálida), sintoma(crecimiento_muy_lento).
enfermedad(falta_de_potasio) :- sintoma(bordes_de_hojas_marrones_y_secos).
enfermedad(falta_de_fosforo) :- sintoma(hojas_con_tonos_purpuras_o_rojizos).
enfermedad(toxicidad_por_sales) :- sintoma(puntas_de_hojas_quemadas), sintoma(costras_blancas_en_maceta).
enfermedad(falta_de_zinc) :- sintoma(hojas_pequenas_y_apiñadas), sintoma(manchas_claras_entre_nervios).

% 11-20: Hongos Comunes
enfermedad(oidio) :- sintoma(manchas_blancas_polvorientas), (sintoma(hojas_deformes) ; sintoma(tallos_con_polvo_blanco)).
enfermedad(roya) :- sintoma(manchas_naranjas_o_marrones_en_enves), sintoma(caida_prematura_de_hojas), \+ si(manchas_negras_en_hojas).
enfermedad(mildiu_velloso) :- sintoma(manchas_amarillas_en_haz), sintoma(esporas_grises_en_enves).
enfermedad(botrytis_moho_gris) :- sintoma(moho_gris_velloso_en_frutos_o_flores), sintoma(pudricion_blanda).
enfermedad(antracnosis) :- sintoma(lesiones_hundidas_en_frutos), sintoma(manchas_negras_en_hojas).
enfermedad(negrilla_fumagina) :- sintoma(polvo_negro_tipo_hollin_en_hojas), sintoma(presencia_de_melaza).
enfermedad(alternaria_mancha_purpura) :- sintoma(manchas_marrones_con_anillos_concentricos), sintoma(amarilleamiento_alrededor).
enfermedad(fusariosis_marchitez) :- sintoma(marchitamiento_repentino_de_un_lado), sintoma(tallo_interior_oscurecido).
enfermedad(phytophthora_pudricion_raiz) :- sintoma(base_del_tallo_negra), sintoma(hojas_marchitas_sin_falta_agua).
enfermedad(sarna_del_fruto) :- sintoma(costras_marrones_en_frutos), sintoma(fruto_deformado).

% 21-30: Plagas e Insectos
enfermedad(pulgones) :- sintoma(insectos_pequenos_en_brotes), sintoma(hojas_pegajosas_melaza).
enfermedad(arana_roja) :- sintoma(telaranas_finas_en_hojas), sintoma(puntos_amarillos_muy_pequenos).
enfermedad(mosca_blanca) :- sintoma(nube_de_insectos_blancos_al_sacudir), sintoma(hojas_que_se_secan).
enfermedad(cochinilla_algodonosa) :- sintoma(puntos_blancos_algodonosos), sintoma(crecimiento_lento).
enfermedad(trips) :- sintoma(manchas_plateadas_en_hojas), sintoma(puntos_negros_excrementos).
enfermedad(minadores_de_hojas) :- sintoma(galerias_o_caminos_blancos_en_hojas).
enfermedad(escarabajo_de_la_patata) :- sintoma(hojas_comidas_por_bordes), sintoma(insectos_amarillos_con_rayas).
enfermedad(orugas_defoliadoras) :- sintoma(grandes_agujeros_en_hojas), sintoma(presencia_de_bolitas_negras).
enfermedad(saltamontes) :- sintoma(mordiscos_irregulares_grandes), sintoma(insectos_que_saltan_al_pasar).
enfermedad(nematodos_del_nudo) :- sintoma(protuberancias_o_nudos_en_raices), sintoma(falta_de_vigor_general).

% 31-40: Bacterias y Virus
enfermedad(fuego_bacteriano) :- sintoma(ramas_que_parecen_quemadas), sintoma(exudado_pegajoso_en_ramas).
enfermedad(mancha_bacteriana) :- sintoma(manchas_con_halo_amarillo_y_centro_seco), sintoma(caida_de_flores).
enfermedad(virus_del_mosaico) :- sintoma(manchas_moteadas_amarillas_y_verdes), sintoma(hojas_arrugadas).
enfermedad(virus_del_bronceado) :- sintoma(manchas_bronceadas_en_hojas), sintoma(anillos_en_el_fruto).
enfermedad(agalla_del_cuello) :- sintoma(tumor_o_bulto_en_la_base_del_tallo).
enfermedad(pseudomonas_syringae) :- sintoma(puntos_negros_en_frutos_y_hojas), sintoma(chancros_en_madera).
enfermedad(virus_del_rizado) :- sintoma(hojas_que_se_enrollan_hacia_arriba), sintoma(nervaduras_muy_marcadas).
enfermedad(erwinia_pudricion_blanda) :- sintoma(olor_fétido_a_podrido), sintoma(tejido_acuoso_que_se_deshace).
enfermedad(xylella_fastidiosa) :- sintoma(secado_de_hojas_desde_bordes), sintoma(muerte_de_ramas_individuales).
enfermedad(virus_de_la_tristeza) :- sintoma(debilitamiento_extremo_en_citricos), sintoma(hojas_pequenas_y_cloroticas).


% 41-50: Otros Problemas Ambientales y Raros
enfermedad(quemaduras_solares) :- sintoma(manchas_blancas_o_beiges_secas_en_el_haz), sintoma(exposicion_directa_sol).
enfermedad(estres_por_frio) :- sintoma(hojas_que_se_vuelven_negras_tras_noche), sintoma(caida_de_capullos).
enfermedad(moho_blanco_sclerotinia) :- sintoma(algodon_blanco_en_tallo), sintoma(puntos_negros_dentro_del_algodon).
enfermedad(verticilosis) :- sintoma(ramas_secas_en_un_solo_lado), sintoma(hojas_color_amarillo_apagado).
enfermedad(roya_blanca) :- sintoma(pustulas_blancas_en_enves_de_hoja).
enfermedad(phoma_gangrena) :- sintoma(manchas_negras_hundidas_en_tuberculos_o_tallos).
enfermedad(ojo_de_pavo_real) :- sintoma(manchas_circulares_grises_en_olivo).
enfermedad(clorosis_por_ph_alto) :- sintoma(hojas_nuevas_amarillas), sintoma(suelo_calizo).
enfermedad(lepra_del_melocotonero) :- sintoma(hojas_rojas_abultadas_y_retorcidas).
enfermedad(pudricion_de_cuello) :- sintoma(anillo_oscuro_donde_tallo_toca_tierra).

% 51-60: Frutales y Vid
enfermedad(monilia_pudricion_parda) :- sintoma(frutos_momificados), sintoma(anillos_de_esporas_grises_en_fruto).
enfermedad(moteado_del_manzano) :- sintoma(manchas_verdes_oliva_aterciopeladas), sintoma(fruto_agrietado).
enfermedad(yesca_de_la_vid) :- sintoma(hojas_con_rayas_amarillas_tigreadas), sintoma(madera_del_tronco_blanda_y_clara).
enfermedad(eutipiosis) :- sintoma(brotes_cortos_y_deformes_en_vid), sintoma(hojas_cloroticas_pequenas).
enfermedad(tuberculosis_del_olivo) :- sintoma(verrugas_o_tumores_en_ramas), sintoma(debilitamiento_de_ramas).
enfermedad(cribado_mal_municion) :- sintoma(agujeros_circulares_perfectos_en_hojas).
enfermedad(cylindrocladium) :- sintoma(manchas_marrones_en_boj), sintoma(caida_masiva_de_hojas).
enfermedad(pythium_damping_off) :- sintoma(colapso_de_plantulas_recien_germinadas), sintoma(tallo_estrangulado_al_nivel_del_suelo).
enfermedad(rizoctonia) :- sintoma(llagas_marrones_hundidas_en_base_tallo), sintoma(crecimiento_parcheado).
enfermedad(sclerotinia_podredumbre_blanca) :- sintoma(masa_algodonosa_blanca_con_puntos_negros_duros).

% 61-70: Forestales y Ornamentales Grandes
enfermedad(chancro_del_castano) :- sintoma(grietas_longitudinales_en_corteza), sintoma(color_anaranjado_en_tronco).
enfermedad(grafiosis_del_olmo) :- sintoma(hojas_amarillas_en_copa_marrones), sintoma(ramas_en_forma_de_gancho).
enfermedad(podredumbre_de_cogollo) :- sintoma(hoja_central_de_palmera_se_suelta), sintoma(olor_a_podrido_en_el_ojo).
enfermedad(picudo_rojo) :- sintoma(hojas_de_la_corona_caidas_y_amarillas), sintoma(agujeros_en_base_de_hojas).
enfermedad(procesionaria_del_pino) :- sintoma(bolsones_blancos_de_seda_en_ramas), sintoma(defoliacion_de_aciculas).
enfermedad(galeruca_del_olmo) :- sintoma(hojas_esqueletizadas), sintoma(larvas_negras_y_amarillas_comiendo).
enfermedad(cochinilla_de_guinea) :- sintoma(escamas_blancas_con_forma_de_media_luna).
enfermedad(piojo_de_san_jose) :- sintoma(puntos_grises_con_centro_amarillo_en_frutos), sintoma(halo_rojo_alrededor).
enfermedad(serpeta_de_los_citricos) :- sintoma(conchas_alargadas_como_comas_en_ramas).
enfermedad(cochinilla_roja_australiana) :- sintoma(escamas_circulares_rojo_marron_en_frutos).

% 71-80: Plagas de Huerto y Fruta
enfermedad(mosca_de_la_fruta) :- sintoma(agujero_de_picadura_en_fruto), sintoma(ablandamiento_alrededor_picadura).
enfermedad(carpocapsa_gusano_manzana) :- sintoma(galeria_en_fruto_que_llega_a_semillas).
enfermedad(acaro_de_las_agallas) :- sintoma(abultamientos_verdes_o_rojos_en_hoja).
enfermedad(erinosis_de_la_vid) :- sintoma(abultamientos_haz_y_fieltro_blanco_enves).
enfermedad(filoxera) :- sintoma(agallas_en_raices), sintoma(agallas_en_hojas_de_vid).
enfermedad(avispa_agalla_castano) :- sintoma(agallas_verdes_o_rosadas_en_brotes).
enfermedad(oruga_de_la_col) :- sintoma(agujeros_grandes_en_col), sintoma(excrementos_verdes_en_centro).
enfermedad(polilla_de_la_col) :- sintoma(ventanitas_transparentes_en_hojas_de_col).
enfermedad(gusano_del_alambre) :- sintoma(agujeros_finos_en_tuberculos), sintoma(plantulas_que_mueren_sin_razon).
enfermedad(rosquilla_negra) :- sintoma(hojas_comidas_por_la_noche), sintoma(larvas_enrolladas_en_tierra).

% 81-90: Plagas de Suelo y Tronco
enfermedad(gusano_blanco) :- sintoma(raices_comidas), sintoma(cesped_que_se_levanta_como_alfombra).
enfermedad(chinche_verde) :- sintoma(frutos_deformados_con_puntos_duros), sintoma(olor_fuerte_al_tocar).
enfermedad(avispilla_del_almendro) :- sintoma(almendras_negras_que_no_caen), sintoma(agujero_de_salida_en_cascara).
enfermedad(barrenillo) :- sintoma(agujeros_pequenos_con_serrin_en_tronco).
enfermedad(cochinilla_del_tizon) :- sintoma(escamas_negras_en_forma_de_H).
enfermedad(pulgon_lanigero) :- sintoma(masas_blancas_algodonosas_en_madera).
enfermedad(deficiencia_de_boro) :- sintoma(corazon_del_fruto_corchoso), sintoma(puntas_de_crecimiento_muertas).
enfermedad(falta_de_manganeso) :- sintoma(manchas_amarillas_moteadas_en_hojas_medias).
enfermedad(toxicidad_por_boro) :- sintoma(bordes_de_hojas_quemados_con_puntos_negros).
enfermedad(falta_de_molibdeno) :- sintoma(hojas_en_forma_de_latigo_en_coles).

% 91-100: Estrés y Otros
enfermedad(exceso_de_nitrogeno) :- sintoma(hojas_verde_muy_oscuro), sintoma(pocas_flores_muchas_hojas).
enfermedad(falta_de_azufre) :- sintoma(hojas_nuevas_amarillas_uniformemente).
enfermedad(fitotoxicidad_herbicida) :- sintoma(hojas_retorcidas_en_forma_de_sacacorchos).
enfermedad(estres_por_viento) :- sintoma(bordes_de_hojas_deshilachados).
enfermedad(dano_por_granizo) :- sintoma(cicatrices_blancas_en_un_solo_lado_de_ramas).
enfermedad(asfixia_radicular) :- sintoma(muerte_rapida_tras_lluvias_fuertes_y_suelo_compacto).
enfermedad(clorosis_variegada) :- sintoma(clorosis_moteada_en_citricos), sintoma(frutos_pequenos_y_duros).
enfermedad(lepra_citrica) :- sintoma(manchas_circulares_con_anillos_corchosos).
enfermedad(septoria) :- sintoma(puntos_grises_con_borde_marron_y_puntos_negros).
enfermedad(helada_tardia) :- sintoma(brotes_nuevos_marrones_y_secos_en_primavera).

% --- MOTOR DE INFERENCIA ---

% Un síntoma es verdadero si ya respondimos "sí"
sintoma(S) :- si(S), !.

% Un síntoma es falso si ya respondimos "no" o "desconocido"
% Esto hace que la regla de la enfermedad actual falle y se busque otra.
sintoma(S) :- no(S), !, fail.
sintoma(S) :- desconocido(S), !, fail.

% Si ya hemos guardado este síntoma como la pregunta actual, no seguimos evaluando.
sintoma(S) :-
    pregunta_actual(S), !, fail.

% Si no lo conocemos y no hay otra pregunta pendiente, lo guardamos como pregunta actual y detenemos la evaluación fallando.
sintoma(S) :-
    \+ pregunta_actual(_),
    assertz(pregunta_actual(S)),
    fail.
