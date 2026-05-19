% Base de Conocimiento de Adivinador de Plantas (Prolog)
% 100 Plantas comunes de verdulería, huerto y jardín.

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

% ==========================================
% REGLAS DE PLANTAS (EXACTAMENTE 100)
% ==========================================

% --- 1. FRUTAS Y CÍTRICOS (33) ---

planta(manzano) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_templado_o_frio), 
    \+ caracteristica(tiene_espinas).

planta(peral) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_templado_o_frio), 
    \+ caracteristica(tiene_espinas).

planta(durazno) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_templado_o_frio), 
    caracteristica(tiene_semilla_grande_y_dura).

planta(chabacano) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_templado_o_frio), 
    caracteristica(tiene_semilla_grande_y_dura).

planta(cerezo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_templado_o_frio), 
    caracteristica(tiene_fruto_pequeno).

planta(ciruelo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_templado_o_frio), 
    caracteristica(tiene_semilla_grande_y_dura).

planta(higuera) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(tiene_muchas_semillas_pequenas).

planta(granado) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(sabor_acido), 
    caracteristica(clima_tropical), 
    caracteristica(tiene_muchas_semillas_pequenas).

planta(membrillo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_amargo), 
    caracteristica(clima_templado_o_frio).

planta(aguacate) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(sabor_salado_o_neutro), 
    caracteristica(tiene_semilla_grande_y_dura).

planta(mango) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(tiene_semilla_grande_y_dura).

planta(papayo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(tiene_muchas_semillas_pequenas).

planta(naranjo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(flores_aromaticas).

planta(limonero) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_acido), 
    caracteristica(clima_tropical), 
    \+ caracteristica(flores_aromaticas).

planta(lima) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(sabor_acido), 
    caracteristica(clima_tropical).

planta(mandarino) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(se_pela_facil).

planta(toronjo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_amargo), 
    caracteristica(clima_tropical).

planta(platano) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    \+ caracteristica(tiene_espinas).

planta(pina) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(tiene_hojas_espinosas).

planta(pitahaya) :- 
    caracteristica(es_cactus_o_suculenta), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(tiene_espinas).

planta(nopal) :- 
    caracteristica(es_cactus_o_suculenta), 
    caracteristica(da_fruto_comestible), 
    caracteristica(tiene_espinas), 
    \+ caracteristica(fruto_color_rojo).

planta(fresa) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(sabor_dulce), 
    caracteristica(tiene_semillas_externas).

planta(arandano) :- 
    caracteristica(es_arbusto), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(sabor_dulce), 
    caracteristica(tiene_fruto_pequeno).

planta(frambuesa) :- 
    caracteristica(es_arbusto), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(sabor_dulce), 
    caracteristica(tiene_espinas).

planta(zarzamora) :- 
    caracteristica(es_arbusto), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_negro), 
    caracteristica(sabor_dulce), 
    caracteristica(tiene_espinas).

planta(kiwi) :- 
    caracteristica(es_enredadera), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(sabor_acido), 
    caracteristica(tiene_piel_con_pelos).

planta(sandia) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(sabor_dulce), 
    caracteristica(es_fruto_gigante).

planta(melon) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_dulce), 
    caracteristica(es_fruto_gigante).

planta(cocotero) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(tiene_cascara_muy_dura).

planta(guayabo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_dulce), 
    caracteristica(clima_tropical), 
    caracteristica(tiene_muchas_semillas_pequenas).

planta(maracuya) :- 
    caracteristica(es_enredadera), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(sabor_acido), 
    caracteristica(tiene_muchas_semillas_pequenas).

planta(tamarindo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(sabor_acido), 
    caracteristica(tiene_vainas).

planta(datilero) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(sabor_dulce), 
    caracteristica(crece_en_el_desierto).


% --- 2. HORTALIZAS DE HOJA, TALLO Y FLOR (16) ---

planta(lechuga) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(se_come_cruda), 
    caracteristica(hojas_sueltas).

planta(espinaca) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(hojas_pequenas), 
    caracteristica(rica_en_hierro).

planta(acelga) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tallo_ancho_y_blanco).

planta(col_o_repollo) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(hojas_apretadas_en_bola).

planta(col_morada) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(hojas_apretadas_en_bola).

planta(brocoli) :- 
    caracteristica(es_hierba), 
    caracteristica(da_flor_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(parece_un_arbolito).

planta(coliflor) :- 
    caracteristica(es_hierba), 
    caracteristica(da_flor_comestible), 
    caracteristica(fruto_color_blanco), 
    caracteristica(parece_un_arbolito).

planta(apio) :- 
    caracteristica(es_hierba), 
    caracteristica(da_tallo_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tallo_largo_y_crujiente).

planta(esparrago) :- 
    caracteristica(es_hierba), 
    caracteristica(da_tallo_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tallo_en_forma_de_lanza).

planta(alcachofa) :- 
    caracteristica(es_hierba), 
    caracteristica(da_flor_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tiene_hojas_duras_como_escamas).

planta(kale) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(hojas_muy_rizadas).

planta(coles_de_bruselas) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(repollitos_muy_pequenos).

planta(cilantro) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(hojas_dentadas).

planta(perejil) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(hojas_puntiagudas).

planta(albahaca) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(hojas_lisas_y_suaves).

planta(menta) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(sabor_refrescante).


% --- 3. RAÍCES, TUBÉRCULOS Y BULBOS (15) ---

planta(zanahoria) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_dulce).

planta(papa) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(rica_en_almidon).

planta(camote) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_dulce), 
    caracteristica(rica_en_almidon).

planta(cebolla) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    (caracteristica(fruto_color_blanco) ; caracteristica(fruto_color_amarillo)), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_fuerte_hace_llorar).

planta(cebolla_morada) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_fuerte_hace_llorar).

planta(ajo) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_blanco), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_fuerte_tiene_dientes).

planta(rabano) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_picante).

planta(betabel) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_dulce).

planta(jengibre) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_picante_medicinal).

planta(yuca) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(raiz_larga_y_dura).

planta(nabo) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_blanco), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_amargo).

planta(poro_o_puerro) :- 
    caracteristica(es_hierba), 
    caracteristica(da_tallo_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(parece_cebolla_larga).

planta(cebollin) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tallos_delgados_huecos).

planta(curcuma) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(polvo_colorante).

planta(ginseng) :- 
    caracteristica(es_hierba), 
    caracteristica(da_raiz_o_tuberculo_comestible), 
    caracteristica(fruto_color_blanco), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(sabor_picante_medicinal), 
    caracteristica(medicinal_tonico).


% --- 4. LEGUMBRES, CEREALES Y SEMILLAS (15) ---

planta(frijol) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_negro), 
    caracteristica(tiene_vainas).

planta(garbanzo) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(forma_redonda_con_pico).

planta(lenteja) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(forma_disco_pequeno).

planta(chicharo) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(forma_esfera_pequena).

planta(maiz) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(crece_en_mazorca), 
    caracteristica(es_cereal).

planta(soya) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(produce_leche_y_tofu).

planta(cacahuate) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(crece_bajo_tierra), 
    caracteristica(cascara_blanda).

planta(almendro) :- 
    caracteristica(es_arbol), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(fruto_seco), 
    caracteristica(tiene_cascara_muy_dura).

planta(nogal) :- 
    caracteristica(es_arbol), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(fruto_seco), 
    caracteristica(parece_un_cerebro).

planta(pistacho) :- 
    caracteristica(es_arbol), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(fruto_seco), 
    caracteristica(tiene_cascara_muy_dura), 
    caracteristica(cascara_entreabierta).

planta(trigo) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(es_cereal), 
    caracteristica(produce_harina_para_pan).

planta(arroz) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_blanco), 
    caracteristica(es_cereal), 
    caracteristica(crece_en_campos_inundados).

planta(avena) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(es_cereal), 
    caracteristica(copos_para_desayuno).

planta(cebada) :- 
    caracteristica(es_hierba), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(es_cereal), 
    caracteristica(produce_cerveza).

planta(cacao) :- 
    caracteristica(es_arbol), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(produce_chocolate).


% --- 5. HORTALIZAS DE FRUTO / VERDURAS (11) ---

planta(calabaza) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(es_fruto_gigante), 
    caracteristica(tiene_cascara_muy_dura).

planta(calabacita) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(forma_alargada), 
    caracteristica(se_come_tierna).

planta(pepino) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(forma_alargada), 
    caracteristica(muy_refrescante_con_agua).

planta(berenjena) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_morado), 
    caracteristica(forma_ovalada).

planta(pimiento_morron) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    (caracteristica(fruto_color_rojo) ; caracteristica(fruto_color_verde) ; caracteristica(fruto_color_amarillo)), 
    caracteristica(sabor_dulce), 
    \+ caracteristica(sabor_picante).

planta(chile_jalapeno) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(sabor_picante), 
    \+ caracteristica(sabor_muy_picante).

planta(chile_habanero) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_naranja), 
    caracteristica(sabor_muy_picante).

planta(jitomate) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_rojo), 
    caracteristica(liso_y_redondo), 
    caracteristica(base_de_salsas).

planta(tomate_verde) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tiene_una_cascara_de_papel).

planta(chayote) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(tiene_una_sola_semilla_plana).

planta(elote) :- 
    caracteristica(es_hierba), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(se_come_tierno_con_mayonesa).


% --- 6. AROMÁTICAS, ESPECIAS, JARDÍN Y OTROS (10) ---

planta(romero) :- 
    caracteristica(es_arbusto), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(hojas_como_agujas).

planta(tomillo) :- 
    caracteristica(es_arbusto), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(hojas_diminutas).

planta(oregano) :- 
    caracteristica(es_hierba), 
    caracteristica(da_hoja_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(muy_aromatico), 
    caracteristica(hojas_secas_para_pizza).

planta(lavanda) :- 
    caracteristica(es_arbusto), 
    caracteristica(tiene_flores), 
    caracteristica(fruto_color_morado), 
    caracteristica(flores_color_morado), 
    caracteristica(muy_aromatico).

planta(vainilla) :- 
    caracteristica(es_enredadera), 
    caracteristica(tiene_vainas), 
    caracteristica(fruto_color_negro), 
    caracteristica(muy_aromatico).

planta(canelo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_corteza_comestible), 
    caracteristica(fruto_color_marron), 
    caracteristica(muy_aromatico).

planta(pimienta) :- 
    caracteristica(es_enredadera), 
    caracteristica(da_semilla_o_legumbre_comestible), 
    caracteristica(fruto_color_negro), 
    caracteristica(sabor_picante).

planta(rosa) :- 
    caracteristica(es_arbusto), 
    caracteristica(tiene_flores), 
    caracteristica(fruto_color_rojo), 
    caracteristica(tiene_espinas), 
    caracteristica(flores_aromaticas).

planta(girasol) :- 
    caracteristica(es_hierba), 
    caracteristica(tiene_flores), 
    caracteristica(fruto_color_amarillo), 
    caracteristica(flor_gigante_sigue_al_sol).

planta(olivo) :- 
    caracteristica(es_arbol), 
    caracteristica(da_fruto_comestible), 
    caracteristica(fruto_color_verde), 
    caracteristica(produce_aceite).


% ==========================================
% MOTOR DE INFERENCIA DE PLANTAS
% ==========================================

% Una característica es verdadera si ya respondimos "sí"
caracteristica(C) :- si(C), !.

% Una característica es falsa si ya respondimos "no" o "desconocido"
caracteristica(C) :- no(C), !, fail.
caracteristica(C) :- desconocido(C), !, fail.

% Si ya hemos guardado esta característica como la pregunta actual, no seguimos evaluando.
caracteristica(C) :-
    pregunta_actual(C), !, fail.

% Si no lo conocemos y no hay otra pregunta pendiente, lo guardamos como pregunta actual y detenemos la evaluación fallando.
caracteristica(C) :-
    \+ pregunta_actual(_),
    assertz(pregunta_actual(C)),
    fail.
