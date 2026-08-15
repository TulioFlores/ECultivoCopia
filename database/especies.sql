-- ==========================================
-- CATÁLOGO DE ESPECIES PARA SMART E-CULTIVO
-- Solo especies bien conocidas o comerciales en México.
-- Toda especie en este archivo tiene su nombre común vinculado
-- (en la sección ESPECIE_NOMBRES al final).
-- ==========================================

-- ==========================================
-- 1. ESPECIES (agrupadas por categoría)
-- ==========================================
INSERT INTO especies (nombre_cientifico) VALUES
    -- Cactus y suculentas
    ('Selenicereus undatus'),
    ('Selenicereus costaricensis'),
    ('Selenicereus megalanthus'),
    ('Opuntia ficus-indica'),
    ('Myrtillocactus geometrizans'),
    ('Stenocereus thurberi'),
    -- Frutales de clima templado
    ('Malus domestica'),
    ('Pyrus communis'),
    ('Prunus persica'),
    ('Prunus persica var. nucipersica'),
    ('Prunus armeniaca'),
    ('Prunus domestica'),
    ('Prunus salicina'),
    ('Prunus avium'),
    ('Cydonia oblonga'),
    ('Prunus dulcis'),
    ('Juglans regia'),
    ('Carya illinoinensis'),
    ('Ficus carica'),
    ('Punica granatum'),
    ('Eriobotrya japonica'),
    ('Crataegus mexicana'),
    ('Morus alba'),
    ('Diospyros kaki'),
    -- Cítricos
    ('Citrus × limon'),
    ('Citrus × sinensis'),
    ('Citrus reticulata'),
    ('Citrus × paradisi'),
    ('Citrus × aurantium'),
    -- Tropicales y subtropicales
    ('Ananas comosus'),
    ('Musa × paradisiaca'),
    ('Carica papaya'),
    ('Mangifera indica'),
    ('Persea americana'),
    ('Psidium guajava'),
    ('Pouteria sapota'),
    ('Diospyros nigra'),
    ('Casimiroa edulis'),
    ('Manilkara zapota'),
    ('Annona muricata'),
    ('Annona cherimola'),
    ('Annona squamosa'),
    ('Tamarindus indica'),
    ('Passiflora edulis'),
    ('Litchi chinensis'),
    ('Cocos nucifera'),
    ('Averrhoa carambola'),
    ('Malpighia emarginata'),
    ('Actinidia deliciosa'),
    ('Spondias purpurea'),
    ('Byrsonima crassifolia'),
    ('Phoenix dactylifera'),
    -- Bayas y frutos del bosque
    ('Fragaria × ananassa'),
    ('Rubus idaeus'),
    ('Rubus fruticosus'),
    ('Vaccinium corymbosum'),
    ('Sambucus nigra'),
    -- Hortalizas y cultivos
    ('Solanum lycopersicum'),
    ('Capsicum annuum'),
    ('Lactuca sativa'),
    ('Citrullus lanatus'),
    ('Cucumis melo'),
    ('Cucumis sativus'),
    -- Vides
    ('Vitis vinifera')
ON CONFLICT (nombre_cientifico) DO NOTHING;


-- ==========================================
-- 2. NOMBRES COMUNES
-- ==========================================
INSERT INTO nombres_comunes (nombre_comun, region) VALUES
    -- Cactus y suculentas
    ('Pitahaya blanca',     'MX'),
    ('Pitahaya roja',       'MX'),
    ('Pitahaya amarilla',   'MX'),
    ('Nopal',               'MX'),
    ('Garambullo',          'MX'),
    ('Pitaya dulce',        'MX'),
    -- Frutales de clima templado
    ('Manzana',             'MX'),
    ('Pera',                'MX'),
    ('Durazno',             'MX'),
    ('Nectarina',           'MX'),
    ('Chabacano',           'MX'),
    ('Ciruela',             'MX'),
    ('Ciruela japonesa',    'MX'),
    ('Cereza',              'MX'),
    ('Membrillo',           'MX'),
    ('Almendra',            'MX'),
    ('Nuez de Castilla',    'MX'),
    ('Nuez pecana',         'MX'),
    ('Higo',                'MX'),
    ('Granada',             'MX'),
    ('Níspero',             'MX'),
    ('Tejocote',            'MX'),
    ('Mora',                'MX'),
    ('Caqui',               'MX'),
    -- Cítricos
    ('Limón',               'MX'),
    ('Naranja',             'MX'),
    ('Mandarina',           'MX'),
    ('Toronja',             'MX'),
    ('Naranja agria',       'MX'),
    -- Tropicales y subtropicales
    ('Piña',                'MX'),
    ('Plátano',             'MX'),
    ('Papaya',              'MX'),
    ('Mango',               'MX'),
    ('Aguacate',            'MX'),
    ('Guayaba',             'MX'),
    ('Zapote mamey',        'MX'),
    ('Zapote negro',        'MX'),
    ('Zapote blanco',       'MX'),
    ('Chicozapote',         'MX'),
    ('Guanábana',           'MX'),
    ('Chirimoya',           'MX'),
    ('Anón',                'MX'),
    ('Tamarindo',           'MX'),
    ('Maracuyá',            'MX'),
    ('Lichi',               'MX'),
    ('Coco',                'MX'),
    ('Carambola',           'MX'),
    ('Acerola',             'MX'),
    ('Kiwi',                'MX'),
    ('Jocote',              'MX'),
    ('Nance',               'MX'),
    ('Dátil',               'MX'),
    -- Bayas y frutos del bosque
    ('Fresa',               'MX'),
    ('Frambuesa',           'MX'),
    ('Zarzamora',           'MX'),
    ('Arándano azul',       'MX'),
    ('Saúco',               'MX'),
    -- Hortalizas y cultivos
    ('Tomate',              'MX'),
    ('Chile',               'MX'),
    ('Lechuga',             'MX'),
    ('Sandía',              'MX'),
    ('Melón',               'MX'),
    ('Pepino',              'MX'),
    -- Vides
    ('Uva',                 'MX')
ON CONFLICT (nombre_comun) DO NOTHING;


-- ==========================================
-- 3. ESPECIE_NOMBRES (relación N:M)
-- ==========================================
INSERT INTO especie_nombres (especie_id, nombre_comun_id) VALUES
    -- Cactus y suculentas
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus undatus'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitahaya blanca')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus costaricensis'),  (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitahaya roja')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus megalanthus'),    (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitahaya amarilla')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Opuntia ficus-indica'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nopal')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Myrtillocactus geometrizans'), (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Garambullo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Stenocereus thurberi'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pitaya dulce')),
    -- Frutales de clima templado
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Malus domestica'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Manzana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pyrus communis'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pera')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus persica'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Durazno')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus persica var. nucipersica'), (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nectarina')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus armeniaca'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chabacano')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus domestica'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Ciruela')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus salicina'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Ciruela japonesa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus avium'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cereza')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cydonia oblonga'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Membrillo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Prunus dulcis'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Almendra')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Juglans regia'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nuez de Castilla')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Carya illinoinensis'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nuez pecana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ficus carica'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Higo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Punica granatum'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Granada')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Eriobotrya japonica'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Níspero')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Crataegus mexicana'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tejocote')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Morus alba'),                  (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mora')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Diospyros kaki'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Caqui')),
    -- Cítricos
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × limon'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Limón')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × sinensis'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Naranja')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus reticulata'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mandarina')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × paradisi'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Toronja')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × aurantium'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Naranja agria')),
    -- Tropicales y subtropicales
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Ananas comosus'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Piña')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Musa × paradisiaca'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Plátano')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Carica papaya'),               (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Papaya')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Mangifera indica'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mango')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Persea americana'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Aguacate')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Psidium guajava'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Guayaba')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Pouteria sapota'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zapote mamey')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Diospyros nigra'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zapote negro')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Casimiroa edulis'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zapote blanco')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Manilkara zapota'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chicozapote')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Annona muricata'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Guanábana')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Annona cherimola'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chirimoya')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Annona squamosa'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Anón')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Tamarindus indica'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tamarindo')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Passiflora edulis'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Maracuyá')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Litchi chinensis'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Lichi')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cocos nucifera'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Coco')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Averrhoa carambola'),          (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Carambola')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Malpighia emarginata'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Acerola')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Actinidia deliciosa'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Kiwi')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Spondias purpurea'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Jocote')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Byrsonima crassifolia'),       (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nance')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Phoenix dactylifera'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Dátil')),
    -- Bayas y frutos del bosque
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Fragaria × ananassa'),         (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Fresa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Rubus idaeus'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Frambuesa')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Rubus fruticosus'),            (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zarzamora')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Vaccinium corymbosum'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Arándano azul')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Sambucus nigra'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Saúco')),
    -- Hortalizas y cultivos
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum'),        (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tomate')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chile')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Lactuca sativa'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Lechuga')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrullus lanatus'),           (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Sandía')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cucumis melo'),                (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Melón')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cucumis sativus'),             (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pepino')),
    -- Vides
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Vitis vinifera'),              (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Uva'))
ON CONFLICT (especie_id, nombre_comun_id) DO NOTHING;
