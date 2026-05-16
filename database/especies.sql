-- ==========================================
-- CACTUS CON FRUTO COMESTIBLE
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Selenicereus undatus'),
    ('Selenicereus costaricensis'),
    ('Selenicereus megalanthus'),
    ('Opuntia ficus-indica'),
    ('Opuntia streptacantha'),
    ('Opuntia robusta'),
    ('Myrtillocactus geometrizans'),
    ('Stenocereus thurberi'),
    ('Stenocereus queretaroensis'),
    ('Stenocereus stellatus'),
    ('Carnegiea gigantea'),
    ('Pachycereus pringlei'),
    ('Mammillaria grahamii'),
    ('Echinocereus enneacanthus'),
    ('Ferocactus pilosus'),
    ('Pereskia aculeata'),
    ('Cereus jamacaru'),
    ('Rhipsalis baccifera'),
    ('Melocactus curvispinus'),
    ('Epiphyllum oxypetalum');

-- ==========================================
-- FRUTOS DE CLIMA TEMPLADO Y FRÍO
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Malus domestica'),
    ('Pyrus communis'),
    ('Cydonia oblonga'),
    ('Prunus avium'),
    ('Prunus cerasus'),
    ('Prunus domestica'),
    ('Prunus salicina'),
    ('Prunus armeniaca'),
    ('Prunus persica'),
    ('Prunus dulcis');

-- ==========================================
-- CÍTRICOS
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Citrus × limon'),
    ('Citrus × sinensis'),
    ('Citrus reticulata'),
    ('Citrus × paradisi'),
    ('Citrus medica'),
    ('Citrus australasica'),
    ('Citrus junos');

-- ==========================================
-- TROPICALES Y SUBTROPICALES
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Ananas comosus'),
    ('Musa × paradisiaca'),
    ('Psidium guajava'),
    ('Averrhoa carambola'),
    ('Passiflora edulis'),
    ('Litchi chinensis'),
    ('Nephelium lappaceum'),
    ('Garcinia mangostana'),
    ('Artocarpus heterophyllus'),
    ('Annona muricata'),
    ('Annona cherimola'),
    ('Annona squamosa'),
    ('Pouteria sapota'),
    ('Diospyros nigra'),
    ('Manilkara zapota'),
    ('Chrysophyllum cainito'),
    ('Tamarindus indica'),
    ('Euterpe oleracea'),
    ('Malpighia emarginata'),
    ('Plinia cauliflora'),
    ('Eugenia uniflora'),
    ('Acca sellowiana'),
    ('Actinidia deliciosa'),
    ('Ficus carica'),
    ('Punica granatum'),
    ('Phoenix dactylifera'),
    ('Diospyros kaki');

-- ==========================================
-- BAYAS Y FRUTOS DEL BOSQUE
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Rubus idaeus'),
    ('Rubus fruticosus'),
    ('Vaccinium corymbosum'),
    ('Vaccinium macrocarpon'),
    ('Ribes nigrum'),
    ('Ribes rubrum'),
    ('Morus alba'),
    ('Morus nigra'),
    ('Sambucus nigra'),
    ('Lycium barbarum'),
    ('Physalis peruviana');

-- ==========================================
-- VIDES, FRUTOS SECOS Y MELONES
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Vitis vinifera'),
    ('Juglans regia'),
    ('Carya illinoinensis'),
    ('Castanea sativa'),
    ('Corylus avellana'),
    ('Pistacia vera'),
    ('Anacardium occidentale'),
    ('Macadamia integrifolia'),
    ('Cucumis melo');

-- ==========================================
-- REGIONALES Y MENOS COMUNES
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    ('Pouteria caimito'),
    ('Eugenia stipitata'),
    ('Platonia insignis'),
    ('Theobroma grandiflorum'),
    ('Syzygium cumini'),
    ('Syzygium jambos'),
    ('Ziziphus jujuba'),
    ('Arbutus unedo'),
    ('Adansonia digitata'),
    ('Bertholletia excelsa');


-- ==========================================
-- NOMBRES COMUNES
-- ==========================================
INSERT INTO nombres_comunes (nombre_comun, region) VALUES
    -- Cactus
    ('Pitahaya blanca',         'MX'),
    ('Pitahaya roja',           'MX'),
    ('Pitahaya amarilla',       'MX'),
    ('Tuna cardona',            'MX'),
    ('Tuna tapona',             'MX'),
    ('Garambullo',              'MX'),
    ('Pitaya dulce',            'MX'),
    ('Pitaya de mayo',          'MX'),
    ('Pitaya de agosto',        'MX'),
    ('Saguaro',                 'MX'),
    ('Cardón gigante',          'MX'),
    ('Chilito de monte',        'MX'),
    ('Alicoche dulce',          'MX'),
    ('Biznaga de fuego',        'MX'),
    ('Ora-pro-nobis',           NULL),
    ('Mandacaru',               NULL),
    ('Mistletoe cactus',        NULL),
    ('Melocactus de corona',    NULL),
    ('Orquídea cactus',         NULL),
    -- Templados
    ('Manzana',                 NULL),
    ('Pera',                    NULL),
    ('Membrillo',               NULL),
    ('Cereza dulce',            NULL),
    ('Guindo',                  NULL),
    ('Ciruela europea',         NULL),
    ('Ciruela japonesa',        NULL),
    ('Chabacano',               'MX'),
    ('Durazno',                 'MX'),
    ('Almendra',                NULL),
    -- Cítricos
    ('Limón amarillo',          NULL),
    ('Naranja dulce',           NULL),
    ('Mandarina',               NULL),
    ('Toronja',                 'MX'),
    ('Cidra',                   NULL),
    ('Lima dedo',               NULL),
    ('Yuzu',                    NULL),
    -- Tropicales
    ('Piña',                    'MX'),
    ('Plátano',                 'MX'),
    ('Guayaba',                 'MX'),
    ('Carambola',               NULL),
    ('Maracuyá',                NULL),
    ('Lichi',                   NULL),
    ('Rambután',                NULL),
    ('Mangostán',               NULL),
    ('Yaca',                    NULL),
    ('Guanábana',               'MX'),
    ('Chirimoya',               NULL),
    ('Anón',                    NULL),
    ('Zapote mamey',            'MX'),
    ('Zapote negro',            'MX'),
    ('Chicozapote',             'MX'),
    ('Caimito',                 NULL),
    ('Tamarindo',               'MX'),
    ('Açaí',                    NULL),
    ('Acerola',                 NULL),
    ('Jaboticaba',              NULL),
    ('Pitanga',                 NULL),
    ('Feijoa',                  NULL),
    ('Kiwi',                    NULL),
    ('Higo',                    NULL),
    ('Granada',                 NULL),
    ('Dátil',                   NULL),
    ('Caqui',                   NULL),
    -- Bayas
    ('Frambuesa',               NULL),
    ('Zarzamora',               NULL),
    ('Arándano azul',           NULL),
    ('Arándano rojo',           NULL),
    ('Grosella negra',          NULL),
    ('Grosella roja',           NULL),
    ('Mora blanca',             NULL),
    ('Mora negra',              NULL),
    ('Saúco',                   NULL),
    ('Goji',                    NULL),
    ('Uchuva',                  NULL),
    -- Vides y secos
    ('Uva',                     NULL),
    ('Nuez de Castilla',        'MX'),
    ('Pecana',                  'MX'),
    ('Castaña',                 NULL),
    ('Avellana',                NULL),
    ('Pistacho',                NULL),
    ('Marañón',                 'MX'),
    ('Macadamia',               NULL),
    ('Melón',                   'MX'),
    -- Regionales
    ('Abaíu',                   NULL),
    ('Arazá',                   NULL),
    ('Bacurí',                  NULL),
    ('Cupuaçu',                 NULL),
    ('Jambolán',                NULL),
    ('Pomarrosa',               NULL),
    ('Azufaifo',                NULL),
    ('Madroño',                 NULL),
    ('Baobab',                  NULL),
    ('Nuez de Brasil',          NULL);


-- ==========================================
-- ESPECIE_NOMBRES
-- ==========================================
INSERT INTO especie_nombres (especie_id, nombre_comun_id) VALUES
    -- Cactus
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus undatus'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitahaya blanca')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus costaricensis'),  (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitahaya roja')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus megalanthus'),    (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitahaya amarilla')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Opuntia streptacantha'),       (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tuna cardona')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Opuntia robusta'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tuna tapona')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Myrtillocactus geometrizans'), (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Garambullo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Stenocereus thurberi'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitaya dulce')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Stenocereus queretaroensis'),  (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitaya de mayo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Stenocereus stellatus'),       (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitaya de agosto')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Carnegiea gigantea'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Saguaro')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pachycereus pringlei'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cardón gigante')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Mammillaria grahamii'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chilito de monte')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Echinocereus enneacanthus'),   (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Alicoche dulce')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ferocactus pilosus'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Biznaga de fuego')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pereskia aculeata'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Ora-pro-nobis')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cereus jamacaru'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mandacaru')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Rhipsalis baccifera'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mistletoe cactus')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Melocactus curvispinus'),      (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Melocactus de corona')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Epiphyllum oxypetalum'),       (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Orquídea cactus')),
    -- Templados
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Malus domestica'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Manzana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pyrus communis'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pera')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cydonia oblonga'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Membrillo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus avium'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cereza dulce')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus cerasus'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Guindo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus domestica'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Ciruela europea')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus salicina'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Ciruela japonesa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus armeniaca'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chabacano')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus persica'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Durazno')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus dulcis'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Almendra')),
    -- Cítricos
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × limon'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Limón amarillo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × sinensis'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Naranja dulce')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus reticulata'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mandarina')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × paradisi'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Toronja')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus medica'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cidra')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus australasica'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Lima dedo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus junos'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Yuzu')),
    -- Tropicales
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ananas comosus'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Piña')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Musa × paradisiaca'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Plátano')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Psidium guajava'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Guayaba')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Averrhoa carambola'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Carambola')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Passiflora edulis'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Maracuyá')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Litchi chinensis'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Lichi')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Nephelium lappaceum'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Rambután')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Garcinia mangostana'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mangostán')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Artocarpus heterophyllus'),    (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Yaca')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Annona muricata'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Guanábana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Annona cherimola'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chirimoya')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Annona squamosa'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Anón')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pouteria sapota'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zapote mamey')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Diospyros nigra'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zapote negro')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Manilkara zapota'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chicozapote')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Chrysophyllum cainito'),       (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Caimito')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Tamarindus indica'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tamarindo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Euterpe oleracea'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Açaí')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Malpighia emarginata'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Acerola')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Plinia cauliflora'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Jaboticaba')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Eugenia uniflora'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitanga')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Acca sellowiana'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Feijoa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Actinidia deliciosa'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Kiwi')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ficus carica'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Higo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Punica granatum'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Granada')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Phoenix dactylifera'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Dátil')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Diospyros kaki'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Caqui')),
    -- Bayas
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Rubus idaeus'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Frambuesa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Rubus fruticosus'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zarzamora')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Vaccinium corymbosum'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Arándano azul')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Vaccinium macrocarpon'),       (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Arándano rojo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ribes nigrum'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Grosella negra')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ribes rubrum'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Grosella roja')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Morus alba'),                  (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mora blanca')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Morus nigra'),                 (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mora negra')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Sambucus nigra'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Saúco')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Lycium barbarum'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Goji')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Physalis peruviana'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Uchuva')),
    -- Vides y secos
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Vitis vinifera'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Uva')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Juglans regia'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nuez de Castilla')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Carya illinoinensis'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pecana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Castanea sativa'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Castaña')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Corylus avellana'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Avellana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pistacia vera'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pistacho')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Anacardium occidentale'),      (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Marañón')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Macadamia integrifolia'),      (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Macadamia')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cucumis melo'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Melón')),
    -- Regionales
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pouteria caimito'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Abaíu')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Eugenia stipitata'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Arazá')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Platonia insignis'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Bacurí')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Theobroma grandiflorum'),      (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cupuaçu')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Syzygium cumini'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Jambolán')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Syzygium jambos'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pomarrosa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ziziphus jujuba'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Azufaifo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Arbutus unedo'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Madroño')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Adansonia digitata'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Baobab')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Bertholletia excelsa'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nuez de Brasil'));