-- ================================================================
-- SEED RallyManager 2026 - datos ricos para demo
-- ================================================================
TRUNCATE TABLE inscripciones, preinscripciones, tripulaciones, vehiculos, personas, carreras, localidades, campeonatos, categorias RESTART IDENTITY CASCADE;
DELETE FROM usuarios WHERE rol = 'USUARIO';

-- CAMPEONATO
INSERT INTO campeonatos (id, nombre, anio) OVERRIDING SYSTEM VALUE VALUES
(1, 'Campeonato Argentino de Rally 2026', 2026);

-- LOCALIDADES
INSERT INTO localidades (id, nombre, provincia) OVERRIDING SYSTEM VALUE VALUES
(1, 'Villa Carlos Paz', 'Cordoba'),
(2, 'San Rafael', 'Mendoza'),
(3, 'San Carlos de Bariloche', 'Rio Negro'),
(4, 'Tandil', 'Buenos Aires');

-- CATEGORIAS
INSERT INTO categorias (id, nombre) OVERRIDING SYSTEM VALUE VALUES
(1, 'RC2'), (2, 'RC3'), (3, 'RC4'), (4, 'RC5'), (5, 'RC2N'), (6, 'RC3N');

-- CARRERAS (4 activas + 1 inactiva)
INSERT INTO carreras (id, nombre, fecha_inicio, fecha_fin, campeonato_id, localidad_id, estado, fecha_alta, fecha_modificacion) OVERRIDING SYSTEM VALUE VALUES
(1, 'Rally de las Sierras 2026', '2026-12-09', '2026-12-11', 1, 1, 'ACTIVO',   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Rally de Cuyo 2026',        '2026-11-13', '2026-11-15', 1, 2, 'ACTIVO',   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'Rally de la Patagonia 2026','2026-12-19', '2026-12-21', 1, 3, 'ACTIVO',   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'Rally del Litoral 2026',    '2026-12-26', '2026-12-28', 1, 4, 'ACTIVO',   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'Rally de las Pampas 2026',  '2026-05-08', '2026-05-10', 1, 4, 'INACTIVO', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- PERSONAS: 20 pilotos (1-20) + 20 navegantes (21-40)
INSERT INTO personas (id, dni, nombre, apellido, tipo_sanguineo, factorrh, telefono) OVERRIDING SYSTEM VALUE VALUES
(1,'30111222','Juan','Perez','O','POSITIVO','1155550001'),
(2,'25555666','Carlos','Lopez','B','POSITIVO','1155550002'),
(3,'31222333','Luis','Rodriguez','O','NEGATIVO','1155550003'),
(4,'33999888','Pedro','Sanchez','A','NEGATIVO','1155550004'),
(5,'28333444','Diego','Torres','AB','POSITIVO','1155550005'),
(6,'35000111','Marcos','Ruiz','O','POSITIVO','1155550006'),
(7,'32444555','Andres','Gimenez','A','POSITIVO','1155550007'),
(8,'36777888','Federico','Sosa','B','NEGATIVO','1155550008'),
(9,'29999000','Ramiro','Vega','AB','NEGATIVO','1155550009'),
(10,'35111222','Hernan','Castro','O','POSITIVO','1155550010'),
(11,'36222333','Matias','Benitez','A','NEGATIVO','1155550011'),
(12,'34111444','Nicolas','Aguirre','B','POSITIVO','1155550012'),
(13,'31888555','Facundo','Medina','O','NEGATIVO','1155550013'),
(14,'33666666','Emiliano','Rios','AB','POSITIVO','1155550014'),
(15,'37444777','Sebastian','Arias','A','POSITIVO','1155550015'),
(16,'28111888','Gonzalo','Molina','O','NEGATIVO','1155550016'),
(17,'29333999','Leandro','Cabrera','B','POSITIVO','1155550017'),
(18,'32555000','Martin','Suarez','AB','NEGATIVO','1155550018'),
(19,'34888111','Javier','Quiroga','O','POSITIVO','1155550019'),
(20,'37888222','Pablo','Herrera','A','NEGATIVO','1155550020'),
(21,'27777888','Maria','Gomez','A','NEGATIVO','1155550101'),
(22,'29444555','Sofia','Fernandez','AB','NEGATIVO','1155550102'),
(23,'31111000','Lucia','Torres','O','POSITIVO','1155550103'),
(24,'30555666','Valeria','Rios','B','POSITIVO','1155550104'),
(25,'32222111','Carolina','Diaz','O','NEGATIVO','1155550105'),
(26,'31666777','Jimena','Paz','A','NEGATIVO','1155550106'),
(27,'33333000','Daniela','Ortiz','AB','POSITIVO','1155550107'),
(28,'28888111','Lorena','Acosta','B','NEGATIVO','1155550108'),
(29,'34444222','Paula','Nunez','O','POSITIVO','1155550109'),
(30,'35555333','Rosa','Benitez','A','POSITIVO','1155550110'),
(31,'36333444','Ana','Gutierrez','B','NEGATIVO','1155550111'),
(32,'30777555','Clara','Ledesma','O','POSITIVO','1155550112'),
(33,'32999666','Florencia','Ponce','A','NEGATIVO','1155550113'),
(34,'31444777','Rocio','Salinas','AB','POSITIVO','1155550114'),
(35,'35222888','Agustina','Vera','O','NEGATIVO','1155550115'),
(36,'29888999','Camila','Robles','B','POSITIVO','1155550116'),
(37,'33111222','Martina','Peralta','A','NEGATIVO','1155550117'),
(38,'36666333','Julieta','Correa','O','POSITIVO','1155550118'),
(39,'30333444','Belen','Villalba','AB','NEGATIVO','1155550119'),
(40,'35999555','Milagros','Rojas','B','POSITIVO','1155550120');

-- VEHICULOS (20)
INSERT INTO vehiculos (id, patente, marca, modelo) OVERRIDING SYSTEM VALUE VALUES
(1,'AB123CD','Toyota','Corolla'),
(2,'CD456EF','Ford','Fiesta'),
(3,'GH789IJ','Fiat','Cronos'),
(4,'KL012MN','Renault','Logan'),
(5,'OP345QR','Peugeot','208'),
(6,'ST678UV','Volkswagen','Polo'),
(7,'WX901YZ','Chevrolet','Onix'),
(8,'AB234CD','Honda','City'),
(9,'EF567GH','Nissan','Versa'),
(10,'IJ890KL','Hyundai','HB20'),
(11,'MN123OP','Citroen','C3'),
(12,'QR456ST','Kia','Rio'),
(13,'UV789WX','Mitsubishi','Mirage'),
(14,'YZ012AB','Suzuki','Swift'),
(15,'CD345EF','Dacia','Sandero'),
(16,'GH678IJ','Toyota','Yaris'),
(17,'KL901MN','Ford','Ka'),
(18,'OP234QR','Fiat','Argo'),
(19,'ST567UV','Peugeot','301'),
(20,'WX890YZ','Volkswagen','Virtus');

-- TRIPULACIONES (20)
INSERT INTO tripulaciones (id, piloto_id, navegante_id) OVERRIDING SYSTEM VALUE VALUES
(1,1,21),(2,2,22),(3,3,23),(4,4,24),(5,5,25),
(6,6,26),(7,7,27),(8,8,28),(9,9,29),(10,10,30),
(11,11,31),(12,12,32),(13,13,33),(14,14,34),(15,15,35),
(16,16,36),(17,17,37),(18,18,38),(19,19,39),(20,20,40);

-- USUARIOS TRIPULACION (17, uno por cada inscripcion)
-- password BCrypt de "password"
INSERT INTO usuarios (id, nombre, email, dni, password, rol, activo, creado_en) OVERRIDING SYSTEM VALUE VALUES
(100,'Juan Perez',NULL,'30111222','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(101,'Carlos Lopez',NULL,'25555666','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(102,'Luis Rodriguez',NULL,'31222333','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(103,'Pedro Sanchez',NULL,'33999888','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(104,'Diego Torres',NULL,'28333444','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(105,'Marcos Ruiz',NULL,'35000111','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(106,'Andres Gimenez',NULL,'32444555','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(107,'Federico Sosa',NULL,'36777888','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(108,'Ramiro Vega',NULL,'29999000','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(109,'Hernan Castro',NULL,'35111222','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(110,'Matias Benitez',NULL,'36222333','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(111,'Nicolas Aguirre',NULL,'34111444','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(112,'Facundo Medina',NULL,'31888555','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(113,'Emiliano Rios',NULL,'33666666','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(114,'Sebastian Arias',NULL,'37444777','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(115,'Gonzalo Molina',NULL,'28111888','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP),
(116,'Leandro Cabrera',NULL,'29333999','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','USUARIO',true,CURRENT_TIMESTAMP);

-- INSCRIPCIONES (17 totales: 6+4+4+3)
INSERT INTO inscripciones (id, carrera_id, tripulacion_id, vehiculo_id, categoria_id, numero_competidor, importe_pago, estado, ficha_tecnica_presentada, carnet_qr_generado, usuario_app_id, fecha_inscripcion) OVERRIDING SYSTEM VALUE VALUES
(1,  1, 1,  1,  1, 1, 300000, 'INSCRIPTA',              true,  true,  100, CURRENT_TIMESTAMP),
(2,  1, 2,  2,  2, 2, 100000, 'PENDIENTE_PAGO',          true,  true,  101, CURRENT_TIMESTAMP),
(3,  1, 3,  3,  3, 3, 300000, 'PENDIENTE_FICHA_TECNICA', false, true,  102, CURRENT_TIMESTAMP),
(4,  1, 4,  4,  4, 4, 300000, 'PENDIENTE_CARNET_QR',     true,  false, 103, CURRENT_TIMESTAMP),
(5,  1, 5,  5,  5, 5, 300000, 'ANULADA',                 true,  true,  104, CURRENT_TIMESTAMP),
(6,  1, 6,  6,  6, 6, 300000, 'INSCRIPTA',               true,  true,  105, CURRENT_TIMESTAMP),
(7,  2, 7,  7,  1, 1, 300000, 'INSCRIPTA',               true,  true,  106, CURRENT_TIMESTAMP),
(8,  2, 8,  8,  2, 2, 300000, 'INSCRIPTA',               true,  true,  107, CURRENT_TIMESTAMP),
(9,  2, 9,  9,  3, 3, 300000, 'ANULADA',                 true,  true,  108, CURRENT_TIMESTAMP),
(10, 2, 10, 10, 4, 4, 0,      'PENDIENTE_PAGO',          true,  true,  109, CURRENT_TIMESTAMP),
(11, 3, 11, 11, 5, 1, 300000, 'INSCRIPTA',               true,  true,  110, CURRENT_TIMESTAMP),
(12, 3, 12, 12, 6, 2, 300000, 'PENDIENTE_FICHA_TECNICA', false, true,  111, CURRENT_TIMESTAMP),
(13, 3, 13, 13, 1, 3, 300000, 'PENDIENTE_CARNET_QR',     true,  false, 112, CURRENT_TIMESTAMP),
(14, 3, 14, 14, 2, 4, 300000, 'INSCRIPTA',               true,  true,  113, CURRENT_TIMESTAMP),
(15, 4, 15, 15, 3, 1, 150000, 'PENDIENTE_PAGO',          true,  true,  114, CURRENT_TIMESTAMP),
(16, 4, 16, 16, 4, 2, 300000, 'PENDIENTE_FICHA_TECNICA', false, true,  115, CURRENT_TIMESTAMP),
(17, 4, 17, 17, 5, 3, 300000, 'ANULADA',                 true,  true,  116, CURRENT_TIMESTAMP);

-- PREINSCRIPCIONES HUERFANAS (3, listas para inscribir desde el front)
INSERT INTO preinscripciones (id, carrera_id, tripulacion_id, vehiculo_id, categoria_id, fecha_preinscripcion) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 18, 18, 6, CURRENT_TIMESTAMP),  -- Sierras: Martin Suarez / Julieta Correa - OP234QR
(2, 3, 19, 19, 3, CURRENT_TIMESTAMP),  -- Patagonia: Javier Quiroga / Belen Villalba - ST567UV
(3, 4, 20, 20, 4, CURRENT_TIMESTAMP);  -- Litoral: Pablo Herrera / Milagros Rojas - WX890YZ

-- RESET SECUENCIAS
SELECT setval(pg_get_serial_sequence('campeonatos','id'), (SELECT MAX(id) FROM campeonatos));
SELECT setval(pg_get_serial_sequence('localidades','id'), (SELECT MAX(id) FROM localidades));
SELECT setval(pg_get_serial_sequence('categorias','id'), (SELECT MAX(id) FROM categorias));
SELECT setval(pg_get_serial_sequence('carreras','id'), (SELECT MAX(id) FROM carreras));
SELECT setval(pg_get_serial_sequence('personas','id'), (SELECT MAX(id) FROM personas));
SELECT setval(pg_get_serial_sequence('vehiculos','id'), (SELECT MAX(id) FROM vehiculos));
SELECT setval(pg_get_serial_sequence('tripulaciones','id'), (SELECT MAX(id) FROM tripulaciones));
SELECT setval(pg_get_serial_sequence('usuarios','id'), (SELECT MAX(id) FROM usuarios));
SELECT setval(pg_get_serial_sequence('inscripciones','id'), (SELECT MAX(id) FROM inscripciones));
SELECT setval(pg_get_serial_sequence('preinscripciones','id'), (SELECT MAX(id) FROM preinscripciones));