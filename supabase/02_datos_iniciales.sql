-- Paso 2 de 3: datos iniciales (conceptos, inventario de la casa, guías y voluntarios).
-- Revisa en la app → Voluntarios que el sexo (H/M) de cada persona sea correcto.

insert into conceptos (id, nombre, orden, activo) values
  ('1afdc59c-ebec-5f9a-a413-8e1cfef701dc', 'Posada', 0, true),
  ('f9dcbe28-7082-5f7a-9e58-82e053140830', 'Peregrinación', 1, true),
  ('16a6bd8f-9193-547b-85c6-0c52057ba8cd', 'Retiro', 2, true),
  ('48348250-cbad-57d6-8373-5c5142612334', 'Misiones', 3, true),
  ('31d636db-aa28-51c1-8bf5-96b284023d06', 'Donación', 4, true)
on conflict (id) do nothing;

insert into inventario (id, nombre, unidad, existencia, minimo, orden, updated_at) values
  ('4c127a39-dfb6-5912-8655-cac0191d0a3e', 'Aguas', 'botellas', 24, 48, 0, '2026-11-30T10:00:00Z'),
  ('56af6132-372f-5d8e-8590-0ce4fa555281', 'Tote bags', 'pzas', 15, 10, 1, '2026-11-30T10:00:00Z'),
  ('7e85afa3-34f4-571c-a81f-01f3acd61406', 'Playeras del apostolado', 'pzas', 8, 10, 2, '2026-11-30T10:00:00Z'),
  ('6cb51145-febe-57e4-9192-804b644da235', 'Bolsas de celofán', 'pzas', 120, 50, 3, '2026-11-30T10:00:00Z'),
  ('20417842-6c6f-52c7-bb7c-7c9a128b5d6a', 'Bolsas de plástico', 'pzas', 30, 50, 4, '2026-11-30T10:00:00Z'),
  ('3ab5e084-c246-51af-8b8e-e419628ddee6', 'Jabón de trastes', 'botes', 1, 2, 5, '2026-11-30T10:00:00Z')
on conflict (id) do nothing;

insert into voluntarios (id, nombre, sexo, telefono, tiene_coche, es_guia, contacto_nombre, contacto_parentesco, contacto_telefono, condiciones_medicas, notas, activo, pendiente_revision, origen, created_at) values
  ('f0fa96fd-a11e-52dd-afe3-f5eee193ebd4', 'Fernando', 'H', null, false, true, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('f356c4f8-8844-5717-a909-56eb979f28b8', 'Dorothy', 'M', null, false, true, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('e62d389b-f2b9-5089-afcc-904a0df36ed9', 'Gerardo', 'H', null, false, true, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('3c7f779b-0783-544b-bad7-9463768fdd9e', 'Regina Gutiérrez', 'M', null, false, true, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('0cdc3148-287e-537e-ae1a-4238a0f70191', 'Valeria', 'M', null, false, true, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('1dc16f83-2a61-5c43-bb57-67e526ee23a1', 'Regina Chávez', 'M', null, false, true, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('272dd443-b686-5451-af39-6fece8bac789', 'Ximena Aguilar', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('1de41022-3e5a-5a7d-88be-7f398a77bdad', 'Jared', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('3c5ee12d-bcb0-5f7b-83d7-0c0e4a0bc8b0', 'Vale Moreno', 'M', null, true, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('8c63ca44-3fe5-5362-ac43-0ca33ebd6371', 'Sofi Solano', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('18e8c040-fc3a-539b-9d56-f9519e1f733b', 'Jaqueline Sánchez', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('54548236-bd43-5c10-a690-b76d6fd75c73', 'Joha A', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('1ad07ec4-1686-5c93-a9e3-061724e8c64c', 'Ricardo Arce', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('8d54f0ca-bfe6-54ee-b9f9-aa2191069632', 'Eliseo', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('83680840-1f15-5007-a68b-6aaaede759a4', 'Erick', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('b6c231ed-beea-56ff-80ad-84835c3cbd72', 'Arturo Sustaita', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('b661adf2-c033-5776-a3f6-ad72881d1d54', 'Vero Zelaya', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('e41bad02-2981-59f4-8cf7-ae1023ee96da', 'Regi Negrete', 'M', null, true, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('5c5e0d43-9181-5e0b-a018-25435e5effe8', 'Leonardo Castillo', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('f480da66-ca7a-5099-bf47-168afd2e51e0', 'Ethan Carrillo', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('fe867048-df45-5b8c-a81a-9e280721a8ae', 'Marian Herrera', 'M', null, true, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('9e4ac943-7e3d-5f46-b536-c07bd95a9db2', 'Caro Moncada', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('ffbacf7f-2ac5-5cda-a338-45f52d0410b8', 'Ángel Romero', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('fa0b1ebd-9ae1-5c32-af83-76fcf2e06ba6', 'Rosita Milla', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('dd89310b-1ac9-5da7-9fa7-f059f6a595d6', 'Juan Tobar', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('7fd3e014-0006-5d96-b2c0-b7c993cf9334', 'Alondra Cornelio', 'M', null, true, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('8e853d87-e533-5fe5-abdc-e0cd1c11a975', 'Meli', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('7154a107-a797-52bc-9af1-5f0370b32a23', 'Paco Chávez', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('606749a6-2b18-567f-a669-45ecc006ea9e', 'Fanny Estrada', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('42718877-c0aa-582d-9ed7-b718334fe5ce', 'Angie Bouele', 'M', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('221aef36-88f6-5766-8ced-65b5f4713279', 'Álvaro Gálvez', 'H', null, false, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z'),
  ('1f82ac4f-cb06-5bdd-a054-9e4f5af519ab', 'Luis Rodríguez', 'H', null, true, false, null, null, null, null, null, true, false, 'app', '2026-11-30T10:00:00Z')
on conflict (id) do nothing;

