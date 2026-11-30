-- Paso 3 de 3 (OPCIONAL): datos de ejemplo para probar la app.
-- Se borran desde la app: Configuración → Borrar datos de prueba.

update configuracion set semestre = 'Otoño 2026 (prueba)', semestre_inicio = '2026-08-01', saldo_inicial_efectivo = 2500, saldo_inicial_banco = 8000 where id = 1;

insert into aportaciones (id, fecha, nombre, concepto, monto, metodo, nota, creado_por, created_at) values
  ('30321d3a-7bb9-5eb1-b685-6cddc4d9a0c3', '2026-11-02', 'Familia Ortega', 'Donación', 1500, 'banco', null, 'Demo', '2026-11-02T18:00:00Z'),
  ('ac18f826-66a8-5f7b-9ca2-44b344a99f53', '2026-11-05', 'María José Treviño', 'Retiro', 1200, 'banco', 'Retiro de Adviento', 'Demo', '2026-11-05T18:00:00Z'),
  ('9db2cb0d-0d9d-5f8e-891f-1ae9a126013c', '2026-11-05', 'Diego Salinas', 'Retiro', 600, 'efectivo', 'Primer abono', 'Demo', '2026-11-05T18:00:00Z'),
  ('44796364-b6bd-5833-a42f-d9c73f96341a', '2026-11-08', 'Colecta sábado', 'Donación', 845, 'efectivo', 'Bote en la casa', 'Demo', '2026-11-08T18:00:00Z'),
  ('a55690cd-ba39-5b29-bc43-607b10932369', '2026-11-12', 'Ana Lucía Mena', 'Peregrinación', 450, 'efectivo', null, 'Demo', '2026-11-12T18:00:00Z'),
  ('4e21ac21-7b84-57e0-84fb-45e11efb8726', '2026-11-14', 'Colecta sábado', 'Donación', 620, 'efectivo', null, 'Demo', '2026-11-14T18:00:00Z'),
  ('599040da-f696-58f6-8cc8-8247b6106ee7', '2026-11-15', 'Parroquia San José', 'Donación', 3000, 'banco', 'Apoyo para cenas', 'Demo', '2026-11-15T18:00:00Z'),
  ('29d978f5-be75-57b9-b119-eface742dd51', '2026-11-18', 'Pablo Garza', 'Misiones', 900, 'banco', null, 'Demo', '2026-11-18T18:00:00Z'),
  ('39817c06-3bcf-523d-b0c6-b39424889712', '2026-11-20', 'Sofía Ríos', 'Posada', 350, 'efectivo', null, 'Demo', '2026-11-20T18:00:00Z'),
  ('2ba0e011-bd72-5061-8f6a-8b2ae8402c7c', '2026-11-21', 'Colecta sábado', 'Donación', 710, 'efectivo', null, 'Demo', '2026-11-21T18:00:00Z'),
  ('e104e6cf-b0fd-52e4-8dec-028ef52395f3', '2026-11-24', 'Andrés Villarreal', 'Posada', 350, 'banco', null, 'Demo', '2026-11-24T18:00:00Z'),
  ('d8f407c2-2493-54c1-ad0f-9c665a5e2940', '2026-11-25', 'Diego Salinas', 'Retiro', 600, 'efectivo', 'Liquida', 'Demo', '2026-11-25T18:00:00Z'),
  ('ed0efae8-c71a-5d3c-bd13-c96c996ed4dd', '2026-11-27', 'Familia Cárdenas', 'Misiones', 2000, 'banco', null, 'Demo', '2026-11-27T18:00:00Z'),
  ('523e8138-4553-5620-9c10-55298084a79d', '2026-11-28', 'Colecta sábado', 'Donación', 930, 'efectivo', null, 'Demo', '2026-11-28T18:00:00Z')
on conflict (id) do nothing;

insert into solicitudes (id, articulo, inventario_id, cantidad, motivo, urgente, estatus, solicitado_por, created_at, updated_at) values
  ('e40141ea-de17-5643-8103-8e099ed73561', 'Jabón de trastes', '3ab5e084-c246-51af-8b8e-e419628ddee6', 3, 'Ya casi no hay para lavar los termos', true, 'pendiente', 'Dorothy', '2026-11-28T20:00:00Z', '2026-11-28T20:00:00Z'),
  ('32e14d7c-6ee8-55b7-b5db-2075778a8c3b', 'Playeras del apostolado', '7e85afa3-34f4-571c-a81f-01f3acd61406', 15, 'Llegan voluntarios nuevos en enero', false, 'aprobada', 'Gerardo', '2026-11-26T20:00:00Z', '2026-11-27T20:00:00Z'),
  ('0f0617bd-6571-50f5-a227-2530873cfaf0', 'Aguas', '4c127a39-dfb6-5912-8655-cac0191d0a3e', 48, 'Para el sábado 21', false, 'comprada', 'Fernando', '2026-11-19T20:00:00Z', '2026-11-21T15:00:00Z')
on conflict (id) do nothing;

insert into compras (id, fecha, articulo, detalle, cantidad, costo_unitario, metodo, pagado_por, nota, solicitud_id, inventario_id, creado_por, created_at) values
  ('b92e160b-e782-51ca-b3dc-49b46fce76be', '2026-11-07', 'Pan', null, 60, 4.5, 'efectivo', 'Regina Gutiérrez', null, null, null, 'Demo', '2026-11-07T19:00:00Z'),
  ('de94353f-d598-5dfa-9cdb-2e112a30684a', '2026-11-07', 'Jamón', null, 3, 98, 'efectivo', 'Regina Gutiérrez', null, null, null, 'Demo', '2026-11-07T19:00:00Z'),
  ('5a7a69b7-9fd7-5ea6-beec-cffd2f2d7ffa', '2026-11-07', 'Queso', null, 2, 115, 'efectivo', 'Regina Gutiérrez', null, null, null, 'Demo', '2026-11-07T19:00:00Z'),
  ('77cfbff1-689d-505a-a09d-679e9baeb914', '2026-11-14', 'Pan', null, 60, 4.5, 'efectivo', 'Gerardo', null, null, null, 'Demo', '2026-11-14T19:00:00Z'),
  ('e6ecc378-ca58-5fe0-a5e2-28b1e71cd411', '2026-11-14', 'Mayonesa', null, 2, 62, 'efectivo', 'Gerardo', null, null, null, 'Demo', '2026-11-14T19:00:00Z'),
  ('6b0fe09a-14b1-530f-96ba-3a5baf3ee9cd', '2026-11-14', 'Lechuga', null, 4, 22, 'efectivo', 'Gerardo', null, null, null, 'Demo', '2026-11-14T19:00:00Z'),
  ('b0a0622f-c30d-5e60-8199-ffbca7b16ec4', '2026-11-21', 'Aguas', null, 48, 8, 'banco', 'Fernando', null, '0f0617bd-6571-50f5-a227-2530873cfaf0', '4c127a39-dfb6-5912-8655-cac0191d0a3e', 'Demo', '2026-11-21T19:00:00Z'),
  ('1d642d4d-10e2-52d8-9562-2218b05abbad', '2026-11-21', 'Pan', null, 70, 4.5, 'efectivo', 'Valeria', null, null, null, 'Demo', '2026-11-21T19:00:00Z'),
  ('28beeadb-f224-54a8-b45b-843ad1e18e33', '2026-11-21', 'Jamón', null, 4, 98, 'efectivo', 'Valeria', null, null, null, 'Demo', '2026-11-21T19:00:00Z'),
  ('60cbe866-c39b-54da-85fa-91d1db969cc0', '2026-11-28', 'Pan', null, 70, 4.5, 'efectivo', 'Dorothy', null, null, null, 'Demo', '2026-11-28T19:00:00Z'),
  ('dacd2767-5efd-5960-8b4c-bde8a4a78c5a', '2026-11-28', 'Queso', null, 3, 115, 'efectivo', 'Dorothy', null, null, null, 'Demo', '2026-11-28T19:00:00Z'),
  ('4121ec84-9452-5cb9-9913-6fa3216b212a', '2026-11-28', 'Otro', 'Vasos desechables (paquete de 50)', 3, 45, 'efectivo', 'Dorothy', null, null, null, 'Demo', '2026-11-28T19:00:00Z'),
  ('12b78525-a7b1-580b-9547-5fde3027dc5c', '2026-11-29', 'Otro', 'Renta de bocina para posada (anticipo)', 1, 800, 'banco', 'Regina Chávez', null, null, null, 'Demo', '2026-11-29T19:00:00Z')
on conflict (id) do nothing;

insert into movimientos_inventario (id, inventario_id, cambio, existencia, motivo, creado_por, created_at) values
  ('ec98f13b-6c7c-58ff-b186-eeee9bb80792', '4c127a39-dfb6-5912-8655-cac0191d0a3e', 48, 72, 'Compra', 'Fernando', '2026-11-21T15:00:00Z'),
  ('a09a8ff6-42f3-5c74-9e82-41e2b4217a0b', '4c127a39-dfb6-5912-8655-cac0191d0a3e', -48, 24, 'Conteo: sábado 28', 'Dorothy', '2026-11-28T21:00:00Z')
on conflict (id) do nothing;

insert into proyectos (id, nombre, descripcion, fecha, estatus, creado_por, created_at) values
  ('9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Posada navideña 2026', 'Posada con las personas que acompañamos en calle: cena, piñatas, regalos y misa.', '2026-12-19', 'activo', 'Demo', '2026-11-10T12:00:00Z'),
  ('cebf58ce-7d79-5acd-ad67-4d46ebd1e713', 'Misiones de Semana Santa 2027', 'Misiones en comunidad rural. Definir lugar, transporte y formación previa.', '2027-03-28', 'activo', 'Demo', '2026-11-20T12:00:00Z')
on conflict (id) do nothing;

insert into tareas (id, proyecto_id, titulo, descripcion, area, responsable, fecha_limite, avance, creado_por, created_at, updated_at) values
  ('e77caecb-f8cf-5e14-8f35-59214c2c3570', '9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Reservar el salón y confirmar fecha', null, 'Coordinación general', 'Regina Chávez', '2026-11-25', 100, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('909dca17-91a3-5437-8067-65d7abb0c80c', '9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Publicar invitación en Instagram y WhatsApp', null, 'Comunicación y convocatoria', 'Dorothy', '2026-12-05', 60, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('dd7af5e5-4aeb-504d-915b-c9c7074e0bbc', '9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Conseguir donativos de juguetes y cobijas', null, 'Logística y donaciones', 'Gerardo', '2026-12-12', 40, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('6e04d41c-6996-5582-a886-b2ade6173d15', '9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Armar equipos para repartir invitaciones en zonas', null, 'Equipos y zonas', 'Fernando', '2026-12-06', 20, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('d4f3a924-99b3-5613-b9e0-434f7190ee89', '9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Preparar reflexión y villancicos', null, 'Vida espiritual y comunidad', 'Valeria', '2026-12-15', 10, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('a730e5b7-6889-562d-91cb-da826aca033c', '9cf0239c-4b43-55b8-be22-9789bb13a4a1', 'Presupuesto de la cena', null, 'Finanzas', 'Regina Gutiérrez', '2026-11-29', 80, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('97b47fba-34c9-58a1-b3e6-36b56a57554c', 'cebf58ce-7d79-5acd-ad67-4d46ebd1e713', 'Visitar opciones de comunidad', null, 'Coordinación general', 'Gerardo', '2027-01-20', 0, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z'),
  ('4c742c11-955e-5005-b1ea-ddc4ae9e7349', 'cebf58ce-7d79-5acd-ad67-4d46ebd1e713', 'Plan de formación para misioneros', null, 'Formación y encuentro', 'Dorothy', '2027-02-15', 0, 'Demo', '2026-11-20T12:00:00Z', '2026-11-20T12:00:00Z')
on conflict (id) do nothing;

insert into sabados (id, fecha, notas, created_at) values
  ('a07ef424-7806-5c6b-943b-c5d426916cbe', '2026-11-14', null, '2026-11-14T08:00:00Z'),
  ('78137ca8-2e44-5bae-9931-be9d56ceb7b7', '2026-11-21', null, '2026-11-21T08:00:00Z'),
  ('a0dad686-da62-5e3b-8c7b-861a09b49e9b', '2026-11-28', null, '2026-11-28T08:00:00Z')
on conflict (id) do nothing;

insert into equipos (id, sabado_id, zona, guia_id, orden) values
  ('ee4eef5a-eb4e-5564-b04a-25848cd55507', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'Calles', 'f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', 0),
  ('5742de8f-f882-58a7-bbf4-128e58ab7d2b', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'Hospitales', 'f356c4f8-8844-5717-a909-56eb979f28b8', 1),
  ('af2899e7-be17-597e-bcd5-d37428f22017', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'Calles', 'e62d389b-f2b9-5089-afcc-904a0df36ed9', 2),
  ('a66606c5-ee4e-5887-8851-1852786d0c95', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'Mercado', '3c7f779b-0783-544b-bad7-9463768fdd9e', 3),
  ('fcdb8fb6-a322-5731-9ba0-b0d4be698e3a', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'Zona turística', '0cdc3148-287e-537e-ae1a-4238a0f70191', 4),
  ('b868d8f6-ba46-590e-bb81-a2f8a30bfbc1', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'Hospitales', 'f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', 0),
  ('f00683c8-1a11-5b7c-8cf7-77b8017c6203', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'Calles', 'f356c4f8-8844-5717-a909-56eb979f28b8', 1),
  ('d720f355-7ab1-5911-a76a-b3e3d2734bb9', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'Mercado', 'e62d389b-f2b9-5089-afcc-904a0df36ed9', 2),
  ('c4514c3c-6c4c-59c1-af75-f42b043f89c7', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'Zona turística', '3c7f779b-0783-544b-bad7-9463768fdd9e', 3),
  ('70976b45-74ea-5a08-ac9b-288d34d31c32', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'Calles', '0cdc3148-287e-537e-ae1a-4238a0f70191', 4),
  ('2df58fcd-8eba-5c93-a0df-057793387197', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'Hospitales', 'f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', 0),
  ('8d411195-242a-59e8-a638-d9c7bbbb89ed', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'Zona turística', 'f356c4f8-8844-5717-a909-56eb979f28b8', 1),
  ('cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'Calles', 'e62d389b-f2b9-5089-afcc-904a0df36ed9', 2),
  ('68e68f92-4296-5699-b080-c016d4993e06', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'Mercado', '3c7f779b-0783-544b-bad7-9463768fdd9e', 3),
  ('763bf239-f12d-55a1-b1c3-5aee481b2fd5', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'Calles', '0cdc3148-287e-537e-ae1a-4238a0f70191', 4)
on conflict (id) do nothing;

insert into asistencias (id, sabado_id, voluntario_id, equipo_id, lleva_coche) values
  ('751b907f-9c63-5fdc-b498-b131064a2a81', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', 'ee4eef5a-eb4e-5564-b04a-25848cd55507', false),
  ('7393439e-bb64-5abb-a1c1-87281a9ff14a', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '272dd443-b686-5451-af39-6fece8bac789', 'ee4eef5a-eb4e-5564-b04a-25848cd55507', false),
  ('2496df6c-9e92-5ded-b144-01c7653d94b7', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '1de41022-3e5a-5a7d-88be-7f398a77bdad', 'ee4eef5a-eb4e-5564-b04a-25848cd55507', false),
  ('57bd2575-24e8-5ae7-b562-ea1b46e9e800', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '3c5ee12d-bcb0-5f7b-83d7-0c0e4a0bc8b0', 'ee4eef5a-eb4e-5564-b04a-25848cd55507', true),
  ('7eceb8ca-0573-5f7b-97f6-85ff25aaa9e3', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '8c63ca44-3fe5-5362-ac43-0ca33ebd6371', 'ee4eef5a-eb4e-5564-b04a-25848cd55507', false),
  ('63b6368b-fc74-5c21-bd4b-19b835c9d5bf', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'f356c4f8-8844-5717-a909-56eb979f28b8', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('6422c073-9e41-50ca-9e95-6b8c5b22d2cb', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '18e8c040-fc3a-539b-9d56-f9519e1f733b', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('c2226446-22c7-5865-8e33-6f8fb098f3f1', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '54548236-bd43-5c10-a690-b76d6fd75c73', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('16097ff0-a0d0-57a4-8807-8b6a74963c49', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '1ad07ec4-1686-5c93-a9e3-061724e8c64c', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('e69181fe-525f-5c10-9794-bf9fd25a59d8', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '8d54f0ca-bfe6-54ee-b9f9-aa2191069632', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('bb6bf6ff-2aa4-5b74-8c7b-c0698a62b7ec', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '1dc16f83-2a61-5c43-bb57-67e526ee23a1', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('41acd117-f956-5293-820d-df83ee4d04e4', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '83680840-1f15-5007-a68b-6aaaede759a4', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('9c91f654-5b31-5b47-a668-c85c14671a81', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'b6c231ed-beea-56ff-80ad-84835c3cbd72', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('04deb90d-1db5-5c51-b800-8a9dee5844ea', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'b661adf2-c033-5776-a3f6-ad72881d1d54', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', false),
  ('d9da7d5e-bfda-5513-8150-d4853f0e8adb', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'e41bad02-2981-59f4-8cf7-ae1023ee96da', '5742de8f-f882-58a7-bbf4-128e58ab7d2b', true),
  ('1b6d4985-ef0d-5a0c-8792-930919001821', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'e62d389b-f2b9-5089-afcc-904a0df36ed9', 'af2899e7-be17-597e-bcd5-d37428f22017', false),
  ('a9dcd126-c1bc-5703-b283-6e524307add4', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '5c5e0d43-9181-5e0b-a018-25435e5effe8', 'af2899e7-be17-597e-bcd5-d37428f22017', false),
  ('de8a6d8c-7b56-5cf8-b810-e856b61855a9', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'f480da66-ca7a-5099-bf47-168afd2e51e0', 'af2899e7-be17-597e-bcd5-d37428f22017', false),
  ('3558ab9b-1d38-5856-a817-69b94b71a288', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'fe867048-df45-5b8c-a81a-9e280721a8ae', 'af2899e7-be17-597e-bcd5-d37428f22017', true),
  ('4f0db778-3125-575f-a995-1139df6586f1', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '9e4ac943-7e3d-5f46-b536-c07bd95a9db2', 'af2899e7-be17-597e-bcd5-d37428f22017', false),
  ('f73d6add-a342-58dd-8c01-5b32fc65bd6c', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'ffbacf7f-2ac5-5cda-a338-45f52d0410b8', 'af2899e7-be17-597e-bcd5-d37428f22017', false),
  ('15201ff0-c981-5918-8f25-d05f152bd5f7', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '3c7f779b-0783-544b-bad7-9463768fdd9e', 'a66606c5-ee4e-5887-8851-1852786d0c95', false),
  ('c5f2dac1-70db-56dd-b89b-0683cf8081ac', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'fa0b1ebd-9ae1-5c32-af83-76fcf2e06ba6', 'a66606c5-ee4e-5887-8851-1852786d0c95', false),
  ('ccfa54de-b05d-556f-b751-2db2e7accb70', 'a07ef424-7806-5c6b-943b-c5d426916cbe', 'dd89310b-1ac9-5da7-9fa7-f059f6a595d6', 'a66606c5-ee4e-5887-8851-1852786d0c95', false),
  ('e04b481f-ae72-5328-89dd-8c8d2fcfa980', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '7fd3e014-0006-5d96-b2c0-b7c993cf9334', 'a66606c5-ee4e-5887-8851-1852786d0c95', true),
  ('6fc83deb-a9b3-5225-a805-5df3af835065', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '8e853d87-e533-5fe5-abdc-e0cd1c11a975', 'a66606c5-ee4e-5887-8851-1852786d0c95', false),
  ('355e8534-c8c7-5930-9824-055a8067cfdb', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '7154a107-a797-52bc-9af1-5f0370b32a23', 'a66606c5-ee4e-5887-8851-1852786d0c95', false),
  ('a1bdffa1-d0d0-57de-9a60-3313086c5a93', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '0cdc3148-287e-537e-ae1a-4238a0f70191', 'fcdb8fb6-a322-5731-9ba0-b0d4be698e3a', false),
  ('416b9366-f628-51de-aff4-321b7da50943', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '606749a6-2b18-567f-a669-45ecc006ea9e', 'fcdb8fb6-a322-5731-9ba0-b0d4be698e3a', false),
  ('3f44be6d-183b-57f5-8534-cab5b3074d3f', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '42718877-c0aa-582d-9ed7-b718334fe5ce', 'fcdb8fb6-a322-5731-9ba0-b0d4be698e3a', false),
  ('3567c00c-00ee-56e1-b696-457722b12e34', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '221aef36-88f6-5766-8ced-65b5f4713279', 'fcdb8fb6-a322-5731-9ba0-b0d4be698e3a', false),
  ('63663d92-2f7b-5c89-bc48-7fd16274a223', 'a07ef424-7806-5c6b-943b-c5d426916cbe', '1f82ac4f-cb06-5bdd-a054-9e4f5af519ab', 'fcdb8fb6-a322-5731-9ba0-b0d4be698e3a', true),
  ('3445cdeb-65a5-5277-a2ad-17b166ac9e31', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', 'b868d8f6-ba46-590e-bb81-a2f8a30bfbc1', false),
  ('32e3ff80-43e2-5046-8eea-f29e8e3c277d', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '272dd443-b686-5451-af39-6fece8bac789', 'b868d8f6-ba46-590e-bb81-a2f8a30bfbc1', false),
  ('552a53b7-8c47-5ef6-8dcf-809ac136f176', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '1de41022-3e5a-5a7d-88be-7f398a77bdad', 'b868d8f6-ba46-590e-bb81-a2f8a30bfbc1', false),
  ('395bc241-b443-5290-9a30-c380e4283eb3', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '3c5ee12d-bcb0-5f7b-83d7-0c0e4a0bc8b0', 'b868d8f6-ba46-590e-bb81-a2f8a30bfbc1', true),
  ('1b207032-6976-5581-b72b-6f1468d636de', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '8c63ca44-3fe5-5362-ac43-0ca33ebd6371', 'b868d8f6-ba46-590e-bb81-a2f8a30bfbc1', false),
  ('bd798f7a-7634-5842-88ea-66352be07677', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'f356c4f8-8844-5717-a909-56eb979f28b8', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('f077e069-e682-5e77-a78b-969de1f54991', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '18e8c040-fc3a-539b-9d56-f9519e1f733b', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('92f2edc2-cc40-54b1-8ab0-c520d6a9e897', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '54548236-bd43-5c10-a690-b76d6fd75c73', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('727657b3-8e1d-5fbb-b136-a0f008148248', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '1ad07ec4-1686-5c93-a9e3-061724e8c64c', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('2ecc441d-d457-562e-9478-d9428d6ccf0e', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '8d54f0ca-bfe6-54ee-b9f9-aa2191069632', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('265be496-131e-5d90-8381-826142484635', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '1dc16f83-2a61-5c43-bb57-67e526ee23a1', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('0d4cf448-c29c-59ba-ab95-e29e886f0b4b', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '83680840-1f15-5007-a68b-6aaaede759a4', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('4c084907-f5ab-5fa5-a1fc-e4542c2c5690', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'b6c231ed-beea-56ff-80ad-84835c3cbd72', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('9c32c600-31bb-5c7a-ba0b-3c8c6c688dfb', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'b661adf2-c033-5776-a3f6-ad72881d1d54', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', false),
  ('59df889a-d4c8-5af3-a1a7-a66e16b50b24', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'e41bad02-2981-59f4-8cf7-ae1023ee96da', 'f00683c8-1a11-5b7c-8cf7-77b8017c6203', true),
  ('250bff54-08d4-56c6-b702-7bb9d9327b19', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'e62d389b-f2b9-5089-afcc-904a0df36ed9', 'd720f355-7ab1-5911-a76a-b3e3d2734bb9', false),
  ('495c5e05-fca6-5fb8-802a-bcb588414f0e', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '5c5e0d43-9181-5e0b-a018-25435e5effe8', 'd720f355-7ab1-5911-a76a-b3e3d2734bb9', false),
  ('bd80a9c8-7bcc-5608-b69f-42fbd2c4ef7f', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'f480da66-ca7a-5099-bf47-168afd2e51e0', 'd720f355-7ab1-5911-a76a-b3e3d2734bb9', false),
  ('c6a81434-dc7b-52e5-b95a-5819aebbc7c3', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'fe867048-df45-5b8c-a81a-9e280721a8ae', 'd720f355-7ab1-5911-a76a-b3e3d2734bb9', true),
  ('d52434fc-8524-558c-8d4a-2ed8b482a9c6', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '9e4ac943-7e3d-5f46-b536-c07bd95a9db2', 'd720f355-7ab1-5911-a76a-b3e3d2734bb9', false),
  ('9f270539-b447-5361-8bb8-df9f54c3ff9a', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'ffbacf7f-2ac5-5cda-a338-45f52d0410b8', 'd720f355-7ab1-5911-a76a-b3e3d2734bb9', false),
  ('d715b031-398c-5244-95ab-698ac0f9ab26', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '3c7f779b-0783-544b-bad7-9463768fdd9e', 'c4514c3c-6c4c-59c1-af75-f42b043f89c7', false),
  ('6ab9c06e-8e7d-502c-9aed-24a914bf9f02', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'fa0b1ebd-9ae1-5c32-af83-76fcf2e06ba6', 'c4514c3c-6c4c-59c1-af75-f42b043f89c7', false),
  ('41508327-a8c0-580f-98ec-fdefa4663658', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', 'dd89310b-1ac9-5da7-9fa7-f059f6a595d6', 'c4514c3c-6c4c-59c1-af75-f42b043f89c7', false),
  ('5b63fbf8-a939-5fdf-8e31-393d861c8dab', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '7fd3e014-0006-5d96-b2c0-b7c993cf9334', 'c4514c3c-6c4c-59c1-af75-f42b043f89c7', true),
  ('bf0559d7-37c9-5747-a361-864c62fb906c', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '8e853d87-e533-5fe5-abdc-e0cd1c11a975', 'c4514c3c-6c4c-59c1-af75-f42b043f89c7', false),
  ('0b9d8269-ecc4-5fe3-8e36-5787f79c4c4d', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '7154a107-a797-52bc-9af1-5f0370b32a23', 'c4514c3c-6c4c-59c1-af75-f42b043f89c7', false),
  ('8c20f1f1-ae94-5232-9480-8eab58495395', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '0cdc3148-287e-537e-ae1a-4238a0f70191', '70976b45-74ea-5a08-ac9b-288d34d31c32', false),
  ('e5b55d41-d1dd-59e8-99d8-034e934f4bfc', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '606749a6-2b18-567f-a669-45ecc006ea9e', '70976b45-74ea-5a08-ac9b-288d34d31c32', false),
  ('f79a42f6-4b7a-57a2-9df4-0de856283434', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '42718877-c0aa-582d-9ed7-b718334fe5ce', '70976b45-74ea-5a08-ac9b-288d34d31c32', false),
  ('a6a7f802-3f21-5ede-b5bc-38e6d0555941', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '221aef36-88f6-5766-8ced-65b5f4713279', '70976b45-74ea-5a08-ac9b-288d34d31c32', false),
  ('f37e393c-9f13-5544-8417-7a3c28eb0c47', '78137ca8-2e44-5bae-9931-be9d56ceb7b7', '1f82ac4f-cb06-5bdd-a054-9e4f5af519ab', '70976b45-74ea-5a08-ac9b-288d34d31c32', true),
  ('c595774e-4b9f-5e65-9348-3fc400c4093a', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', '2df58fcd-8eba-5c93-a0df-057793387197', false),
  ('efa3184f-87dd-53bd-8afa-1c62ff5d1f6b', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '272dd443-b686-5451-af39-6fece8bac789', '2df58fcd-8eba-5c93-a0df-057793387197', false),
  ('237f3553-b75f-5dba-aff9-4d64a2e0fc05', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '1de41022-3e5a-5a7d-88be-7f398a77bdad', '2df58fcd-8eba-5c93-a0df-057793387197', false),
  ('07231e60-bfba-5e13-b734-d70c7161bbff', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '3c5ee12d-bcb0-5f7b-83d7-0c0e4a0bc8b0', '2df58fcd-8eba-5c93-a0df-057793387197', true),
  ('d17a279f-09df-55a7-8346-9fdc6d8a7112', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '8c63ca44-3fe5-5362-ac43-0ca33ebd6371', '2df58fcd-8eba-5c93-a0df-057793387197', false),
  ('be0ff1f6-3a41-5191-90ba-171451427acf', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'f356c4f8-8844-5717-a909-56eb979f28b8', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('fe35e3f4-9f0d-591a-95d7-8c01991412f4', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '18e8c040-fc3a-539b-9d56-f9519e1f733b', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('e8236801-8814-584f-85e2-19d18cd79811', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '54548236-bd43-5c10-a690-b76d6fd75c73', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('27157ece-c3ba-52d7-8e78-df25ad6f3d40', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '1ad07ec4-1686-5c93-a9e3-061724e8c64c', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('1cabed49-c1ab-5d96-96d3-69586095f0cc', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '8d54f0ca-bfe6-54ee-b9f9-aa2191069632', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('b19ca06c-3e3f-5780-82a8-87a08220f11f', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '1dc16f83-2a61-5c43-bb57-67e526ee23a1', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('2420a227-451e-5341-88d8-aa76242b0db8', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '83680840-1f15-5007-a68b-6aaaede759a4', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('98cadd49-88ce-5896-bb6a-eefcae229ef5', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'b6c231ed-beea-56ff-80ad-84835c3cbd72', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('cc6c5b60-c4c3-552e-8c09-ddc25bda67bf', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'b661adf2-c033-5776-a3f6-ad72881d1d54', '8d411195-242a-59e8-a638-d9c7bbbb89ed', false),
  ('c5c66933-ade5-550b-816e-8001122c1451', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'e41bad02-2981-59f4-8cf7-ae1023ee96da', '8d411195-242a-59e8-a638-d9c7bbbb89ed', true),
  ('6ef3ab54-f435-5036-9562-c2e6571311f9', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'e62d389b-f2b9-5089-afcc-904a0df36ed9', 'cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', false),
  ('700291f0-904e-5658-8802-ed1a09b83c11', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '5c5e0d43-9181-5e0b-a018-25435e5effe8', 'cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', false),
  ('338b1ff8-14a9-5f14-bdb2-dc3987a39736', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'f480da66-ca7a-5099-bf47-168afd2e51e0', 'cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', false),
  ('7be4981b-239c-5163-8786-a6d56e69bc5e', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'fe867048-df45-5b8c-a81a-9e280721a8ae', 'cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', true),
  ('21381185-c808-5ef0-ba3c-88e0870feb89', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '9e4ac943-7e3d-5f46-b536-c07bd95a9db2', 'cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', false),
  ('40cc5eca-effb-56e4-8956-138e7eb85d57', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'ffbacf7f-2ac5-5cda-a338-45f52d0410b8', 'cdc8e229-28f8-5999-9bf3-ffc694bf5f6e', false),
  ('cfcd2f40-c87f-5ae9-a108-32e5a59441ef', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '3c7f779b-0783-544b-bad7-9463768fdd9e', '68e68f92-4296-5699-b080-c016d4993e06', false),
  ('a185c80a-25df-50c3-b084-7efba282ded6', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'fa0b1ebd-9ae1-5c32-af83-76fcf2e06ba6', '68e68f92-4296-5699-b080-c016d4993e06', false),
  ('d0673629-8014-5a70-bcd8-ed6fe391adf8', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', 'dd89310b-1ac9-5da7-9fa7-f059f6a595d6', '68e68f92-4296-5699-b080-c016d4993e06', false),
  ('0edf2aa7-e226-587b-91ed-f9b1edfc627a', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '7fd3e014-0006-5d96-b2c0-b7c993cf9334', '68e68f92-4296-5699-b080-c016d4993e06', true),
  ('48564b30-a60d-5877-a6ed-43958eab61e4', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '8e853d87-e533-5fe5-abdc-e0cd1c11a975', '68e68f92-4296-5699-b080-c016d4993e06', false),
  ('a7d8cf0c-721b-57c5-a9af-61c6ff130279', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '7154a107-a797-52bc-9af1-5f0370b32a23', '68e68f92-4296-5699-b080-c016d4993e06', false),
  ('5f0fe2af-7039-5642-b953-13d5f120a80f', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '0cdc3148-287e-537e-ae1a-4238a0f70191', '763bf239-f12d-55a1-b1c3-5aee481b2fd5', false),
  ('e48c5f81-59fb-5a9c-96e7-0f313b9f0819', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '606749a6-2b18-567f-a669-45ecc006ea9e', '763bf239-f12d-55a1-b1c3-5aee481b2fd5', false),
  ('9b5532b1-611b-5860-b0c5-f92622c4b446', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '42718877-c0aa-582d-9ed7-b718334fe5ce', '763bf239-f12d-55a1-b1c3-5aee481b2fd5', false),
  ('96a19f72-20ad-590d-be9e-d9425f479220', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '221aef36-88f6-5766-8ced-65b5f4713279', '763bf239-f12d-55a1-b1c3-5aee481b2fd5', false),
  ('5efc04da-3f8a-5a5f-aa32-3a7234317250', 'a0dad686-da62-5e3b-8c7b-861a09b49e9b', '1f82ac4f-cb06-5bdd-a054-9e4f5af519ab', '763bf239-f12d-55a1-b1c3-5aee481b2fd5', true)
on conflict (id) do nothing;

