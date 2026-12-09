-- Perto Ponto — DADOS DEMONSTRATIVOS (fictícios). Gerado por scripts/data/build-seed.mjs.
-- Nenhuma pessoa, registro profissional ou estabelecimento abaixo é real.
begin;
select set_config('pp.skip_audit', 'on', true);

insert into establishments (id, name, type_id, municipality_id, address_street, lat, lng, coord_source, phone, email, opening_hours, description, data_origin, verification_status, is_published) values
  ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 'Clínica Demonstrativa Centro', (select id from establishment_types where slug = 'clinica-especializada'), 1100205, 'Endereço demonstrativo — não é um local real', -8.768892, -63.831446, 'sede_municipal', '69000000100', 'contato.pvh-centro@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('2792f084-f447-5e80-8cd2-36ce6da429fd', 'Policlínica Demonstrativa Norte', (select id from establishment_types where slug = 'policlinica'), 1100205, 'Endereço demonstrativo — não é um local real', -8.768892, -63.831446, 'sede_municipal', '69000000101', 'contato.pvh-norte@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('50d637b6-9053-5cb3-a50a-3c1935db615a', 'Clínica Demonstrativa Ji-Paraná', (select id from establishment_types where slug = 'clinica-especializada'), 1100122, 'Endereço demonstrativo — não é um local real', -10.882051, -61.945095, 'sede_municipal', '69000000102', 'contato.jip-1@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('4fec1009-6282-5824-a12a-8dfa3cced5fb', 'Centro Médico Demonstrativo Ji-Paraná', (select id from establishment_types where slug = 'policlinica'), 1100122, 'Endereço demonstrativo — não é um local real', -10.882051, -61.945095, 'sede_municipal', '69000000103', 'contato.jip-2@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('3f494fdf-6df7-54f1-9ea7-6aa774de8890', 'Clínica Demonstrativa Ariquemes', (select id from establishment_types where slug = 'clinica-especializada'), 1100023, 'Endereço demonstrativo — não é um local real', -9.908463, -63.033269, 'sede_municipal', '69000000104', 'contato.ari@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 'Clínica Demonstrativa Vilhena', (select id from establishment_types where slug = 'clinica-especializada'), 1100304, 'Endereço demonstrativo — não é um local real', -12.741373, -60.138584, 'sede_municipal', '69000000105', 'contato.vil@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 'Clínica Demonstrativa Cacoal', (select id from establishment_types where slug = 'clinica-especializada'), 1100049, 'Endereço demonstrativo — não é um local real', -11.433865, -61.442944, 'sede_municipal', '69000000106', 'contato.cac@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('cdcbed65-d693-5eef-b105-38cfdde4e814', 'Clínica Demonstrativa Rolim de Moura', (select id from establishment_types where slug = 'clinica-especializada'), 1100288, 'Endereço demonstrativo — não é um local real', -11.722259, -61.785781, 'sede_municipal', '69000000107', 'contato.rol@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 'Consultório Demonstrativo Jaru', (select id from establishment_types where slug = 'consultorio'), 1100114, 'Endereço demonstrativo — não é um local real', -10.435949, -62.476231, 'sede_municipal', '69000000108', 'contato.jaru@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('00e2e587-1b15-5077-b45d-570681a1067a', 'Clínica Demonstrativa Ouro Preto', (select id from establishment_types where slug = 'clinica-especializada'), 1100155, 'Endereço demonstrativo — não é um local real', -10.723574, -62.261055, 'sede_municipal', '69000000109', 'contato.opo@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('4ea45242-7d77-5c68-9069-143befb4fb42', 'Clínica Demonstrativa Guajará-Mirim', (select id from establishment_types where slug = 'clinica-especializada'), 1100106, 'Endereço demonstrativo — não é um local real', -10.773884, -65.323952, 'sede_municipal', '69000000110', 'contato.gm@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('9efae392-60c8-5ccc-ab8b-8fcbb7b39981', 'Clínica Demonstrativa Pimenta Bueno', (select id from establishment_types where slug = 'clinica-especializada'), 1100189, 'Endereço demonstrativo — não é um local real', -11.677537, -61.183666, 'sede_municipal', '69000000111', 'contato.pb@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('9d8cd2d6-fee7-5cea-91a9-6c79bc0aff82', 'Clínica Demonstrativa Buritis', (select id from establishment_types where slug = 'clinica-especializada'), 1100452, 'Endereço demonstrativo — não é um local real', -10.209805, -63.829679, 'sede_municipal', '69000000112', 'contato.bur@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true),
  ('3b5e2866-3449-5a55-b07f-f9d06f555266', 'Centro de Reabilitação Demonstrativo Jaru', (select id from establishment_types where slug = 'reabilitacao'), 1100114, 'Endereço demonstrativo — não é um local real', -10.435949, -62.476231, 'sede_municipal', '69000000113', 'contato.reab-jaru@exemplo.invalid', 'Segunda a sexta, 8h às 18h (demonstrativo)', 'Estabelecimento fictício criado para demonstrar o Perto Ponto. A localização no mapa é a sede do município.', 'demonstrativo', 'validado', true);

insert into establishment_modalities (establishment_id, modality_id)
select e.id, m.id from establishments e, service_modalities m
where e.data_origin = 'demonstrativo' and m.slug in ('particular', 'convenio') on conflict do nothing;

insert into professionals (id, full_name, display_name, category, council, council_number, council_uf, bio, experience, phone, whatsapp, email, plan, data_origin, verification_status, is_published, consent_publication_at, last_reviewed_at) values
  ('5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 'Helena Moraes', 'Dra. Helena Moraes', 'medico', 'CRM', 'DEMO-0001', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000001', '69000000001', 'helena.moraes@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', 'Rafael Antunes', 'Dr. Rafael Antunes', 'medico', 'CRM', 'DEMO-0002', 'RO', null, null, '69000000002', '69000000002', 'rafael.antunes@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', 'Caio Freitas', 'Dr. Caio Freitas', 'medico', 'CRM', 'DEMO-0003', 'RO', null, null, '69000000003', '69000000003', 'caio.freitas@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', 'Lívia Andrade', 'Dra. Lívia Andrade', 'medico', 'CRM', 'DEMO-0004', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000004', '69000000004', 'livia.andrade@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', 'Marcos Vieira', 'Dr. Marcos Vieira', 'medico', 'CRM', 'DEMO-0005', 'RO', null, null, '69000000005', '69000000005', 'marcos.vieira@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 'Paulo Siqueira', 'Dr. Paulo Siqueira', 'medico', 'CRM', 'DEMO-0006', 'RO', null, null, '69000000006', '69000000006', 'paulo.siqueira@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('8acaa013-18a4-5048-bbf1-c21f0ece96f1', 'Beatriz Nogueira', 'Dra. Beatriz Nogueira', 'medico', 'CRM', 'DEMO-0007', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000007', '69000000007', 'beatriz.nogueira@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('21270d08-3ffe-5ec6-a297-1e6312600524', 'Tiago Lacerda', 'Dr. Tiago Lacerda', 'medico', 'CRM', 'DEMO-0008', 'RO', null, null, '69000000008', '69000000008', 'tiago.lacerda@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('0f04e6d4-fa77-56da-801a-1a6d30518e9a', 'Fernando Rocha', 'Dr. Fernando Rocha', 'medico', 'CRM', 'DEMO-0009', 'RO', null, null, '69000000009', '69000000009', 'fernando.rocha@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('dcf78c84-c28b-59a6-8db4-b87261c6b003', 'Renata Campos', 'Dra. Renata Campos', 'medico', 'CRM', 'DEMO-0010', 'RO', null, null, '69000000010', '69000000010', 'renata.campos@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 'Gustavo Lima', 'Dr. Gustavo Lima', 'medico', 'CRM', 'DEMO-0011', 'RO', null, null, '69000000011', '69000000011', 'gustavo.lima@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('2319361c-7d47-52d2-b6f9-1487a6efa553', 'Patrícia Melo', 'Dra. Patrícia Melo', 'medico', 'CRM', 'DEMO-0012', 'RO', null, null, '69000000012', '69000000012', 'patricia.melo@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('873df6be-8cba-5efb-bc60-3c806b23d3dc', 'André Pacheco', 'Dr. André Pacheco', 'medico', 'CRM', 'DEMO-0013', 'RO', null, null, '69000000013', '69000000013', 'andre.pacheco@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('cc8e6167-2a92-511c-9188-fb05028cc0ea', 'Vinícius Prado', 'Dr. Vinícius Prado', 'medico', 'CRM', 'DEMO-0014', 'RO', null, null, '69000000014', '69000000014', 'vinicius.prado@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', 'Juliana Barros', 'Dra. Juliana Barros', 'medico', 'CRM', 'DEMO-0015', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000015', '69000000015', 'juliana.barros@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('e1f06b35-485f-5c03-9959-478089d84df3', 'Eduardo Farias', 'Dr. Eduardo Farias', 'medico', 'CRM', 'DEMO-0016', 'RO', null, null, '69000000016', '69000000016', 'eduardo.farias@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', 'Camila Duarte', 'Dra. Camila Duarte', 'medico', 'CRM', 'DEMO-0017', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000017', '69000000017', 'camila.duarte@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', 'Roberto Sales', 'Dr. Roberto Sales', 'medico', 'CRM', 'DEMO-0018', 'RO', null, null, '69000000018', '69000000018', 'roberto.sales@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('10c4d4af-bae0-530b-b588-4997f5b209a6', 'Igor Matos', 'Dr. Igor Matos', 'medico', 'CRM', 'DEMO-0019', 'RO', null, null, '69000000019', '69000000019', 'igor.matos@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('9de134b6-62ca-5bf8-ba68-5bd9644618f5', 'Sofia Rezende', 'Sofia Rezende', 'cirurgiao_dentista', 'CRO', 'DEMO-0020', 'RO', null, null, '69000000020', '69000000020', 'sofia.rezende@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('70c1956b-c367-5d76-aa5f-af574d854fca', 'Diego Fontes', 'Diego Fontes', 'cirurgiao_dentista', 'CRO', 'DEMO-0021', 'RO', null, null, '69000000021', '69000000021', 'diego.fontes@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ec35b296-454b-55d1-a443-2da1897b98e6', 'Larissa Costa', 'Larissa Costa', 'cirurgiao_dentista', 'CRO', 'DEMO-0022', 'RO', null, null, '69000000022', '69000000022', 'larissa.costa@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', 'Henrique Barreto', 'Dr. Henrique Barreto', 'medico', 'CRM', 'DEMO-0023', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000023', '69000000023', 'henrique.barreto@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('a36bc1c0-b054-5afe-bff0-a16789c443a9', 'Mariana Tavares', 'Dra. Mariana Tavares', 'medico', 'CRM', 'DEMO-0024', 'RO', null, null, '69000000024', '69000000024', 'mariana.tavares@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', 'Aline Ferraz', 'Dra. Aline Ferraz', 'medico', 'CRM', 'DEMO-0025', 'RO', null, null, '69000000025', '69000000025', 'aline.ferraz@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ff9c7f38-aa38-5a1b-850b-425459e1f9be', 'Leonardo Brito', 'Dr. Leonardo Brito', 'medico', 'CRM', 'DEMO-0026', 'RO', null, null, '69000000026', '69000000026', 'leonardo.brito@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 'Natália Pires', 'Dra. Natália Pires', 'medico', 'CRM', 'DEMO-0027', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000027', '69000000027', 'natalia.pires@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', 'Carolina Teles', 'Dra. Carolina Teles', 'medico', 'CRM', 'DEMO-0028', 'RO', null, null, '69000000028', '69000000028', 'carolina.teles@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('766ef41f-a7a5-55fc-bb97-658e85c4503f', 'Débora Assis', 'Dra. Débora Assis', 'medico', 'CRM', 'DEMO-0029', 'RO', null, null, '69000000029', '69000000029', 'debora.assis@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('f34c8f86-1973-5881-8649-a712ac24e1c8', 'Felipe Moura', 'Dr. Felipe Moura', 'medico', 'CRM', 'DEMO-0030', 'RO', null, null, '69000000030', '69000000030', 'felipe.moura@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('79c67eef-7df2-58d5-92df-c3fae6847570', 'Ricardo Peixoto', 'Dr. Ricardo Peixoto', 'medico', 'CRM', 'DEMO-0031', 'RO', null, null, '69000000031', '69000000031', 'ricardo.peixoto@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 'Bruno Teixeira', 'Dr. Bruno Teixeira', 'medico', 'CRM', 'DEMO-0032', 'RO', null, null, '69000000032', '69000000032', 'bruno.teixeira@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('05b07b8b-b2bc-5431-9bc7-0d8aae71891f', 'Otávio Ramos', 'Dr. Otávio Ramos', 'medico', 'CRM', 'DEMO-0033', 'RO', null, null, '69000000033', '69000000033', 'otavio.ramos@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('3bc26c4a-cf25-580a-9573-6407e6a9eebd', 'Bianca Leal', 'Dra. Bianca Leal', 'medico', 'CRM', 'DEMO-0034', 'RO', null, null, '69000000034', '69000000034', 'bianca.leal@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', 'Isabela Cardoso', 'Dra. Isabela Cardoso', 'medico', 'CRM', 'DEMO-0035', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000035', '69000000035', 'isabela.cardoso@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('7d0b6107-40d2-5e59-8c83-66fdb69a0d66', 'Rodrigo Nunes', 'Dr. Rodrigo Nunes', 'medico', 'CRM', 'DEMO-0036', 'RO', null, null, '69000000036', '69000000036', 'rodrigo.nunes@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('10bda725-fb57-5df8-a3e5-920ae269c001', 'Samuel Correia', 'Dr. Samuel Correia', 'medico', 'CRM', 'DEMO-0037', 'RO', null, null, '69000000037', '69000000037', 'samuel.correia@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('77716602-b9a7-51e2-b876-f21677711d67', 'Fernanda Araújo', 'Dra. Fernanda Araújo', 'medico', 'CRM', 'DEMO-0038', 'RO', null, null, '69000000038', '69000000038', 'fernanda.araujo@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('eab5cb46-bcbc-5cb8-8058-48ef93ba765d', 'Ana Luiza Prado', 'Ana Luiza Prado', 'psicologo', 'CRP', 'DEMO-0039', 'RO', 'Perfil demonstrativo criado para apresentar o Perto Ponto. As informações não se referem a uma pessoa real.', 'Experiência profissional fictícia, apenas para demonstração.', '69000000039', '69000000039', 'ana.luiza.prado@exemplo.invalid', 'ampliado', 'demonstrativo', 'validado', true, now(), now()),
  ('02eccae4-5eb2-54fb-b7fa-50075fd5b200', 'Mateus Ribeiro', 'Mateus Ribeiro', 'psicologo', 'CRP', 'DEMO-0040', 'RO', null, null, '69000000040', '69000000040', 'mateus.ribeiro@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 'Gabriela Rios', 'Dra. Gabriela Rios', 'medico', 'CRM', 'DEMO-0041', 'RO', null, null, '69000000041', '69000000041', 'gabriela.rios@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ea510603-12a3-5175-9460-a2a37ff9fc64', 'Lucas Amaral', 'Dr. Lucas Amaral', 'medico', 'CRM', 'DEMO-0042', 'RO', null, null, '69000000042', '69000000042', 'lucas.amaral@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('76ee39e7-18b5-5805-a282-8d59ceff4c92', 'Vanessa Lopes', 'Dra. Vanessa Lopes', 'medico', 'CRM', 'DEMO-0043', 'RO', null, null, '69000000043', '69000000043', 'vanessa.lopes@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', 'Murilo Castro', 'Dr. Murilo Castro', 'medico', 'CRM', 'DEMO-0044', 'RO', null, null, '69000000044', '69000000044', 'murilo.castro@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('60de0487-fe8b-544d-85bc-0e838ff369ac', 'Priscila Mendes', 'Dra. Priscila Mendes', 'medico', 'CRM', 'DEMO-0045', 'RO', null, null, '69000000045', '69000000045', 'priscila.mendes@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('3e70c0a6-aa4f-589d-a90b-14f0f362a364', 'Tatiane Rosa', 'Dra. Tatiane Rosa', 'medico', 'CRM', 'DEMO-0046', 'RO', null, null, '69000000046', '69000000046', 'tatiane.rosa@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('62d2b33c-2160-59cc-9dfb-1a230bf29621', 'César Brandão', 'Dr. César Brandão', 'medico', 'CRM', 'DEMO-0047', 'RO', null, null, '69000000047', '69000000047', 'cesar.brandao@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('e8cab21d-c496-5fbe-80ba-81bc9084b1ad', 'Elisa Gouveia', 'Dra. Elisa Gouveia', 'medico', 'CRM', 'DEMO-0048', 'RO', null, null, '69000000048', '69000000048', 'elisa.gouveia@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 'Raquel Moreira', 'Dra. Raquel Moreira', 'medico', 'CRM', 'DEMO-0049', 'RO', null, null, '69000000049', '69000000049', 'raquel.moreira@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', 'Daniel Coelho', 'Dr. Daniel Coelho', 'medico', 'CRM', 'DEMO-0050', 'RO', null, null, '69000000050', '69000000050', 'daniel.coelho@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('ebee5da3-9a36-5b31-8d63-a2735cb95871', 'Paula Guimarães', 'Dra. Paula Guimarães', 'medico', 'CRM', 'DEMO-0051', 'RO', null, null, '69000000051', '69000000051', 'paula.guimaraes@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('e8044a15-d387-5f17-8fbe-d1a8975a67b1', 'Alexandre Pinto', 'Dr. Alexandre Pinto', 'medico', 'CRM', 'DEMO-0052', 'RO', null, null, '69000000052', '69000000052', 'alexandre.pinto@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('f2b41b43-8fae-5286-b377-a259c7fe50ea', 'Luana Batista', 'Dra. Luana Batista', 'medico', 'CRM', 'DEMO-0053', 'RO', null, null, '69000000053', '69000000053', 'luana.batista@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('769dcfa4-e241-57a7-ab5a-8d5fedd87c91', 'Pedro Cunha', 'Dr. Pedro Cunha', 'medico', 'CRM', 'DEMO-0054', 'RO', null, null, '69000000054', '69000000054', 'pedro.cunha@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('162e135a-67e5-51c2-b8d3-8ae3ec09cd21', 'Joana Vasconcelos', 'Dra. Joana Vasconcelos', 'medico', 'CRM', 'DEMO-0055', 'RO', null, null, '69000000055', '69000000055', 'joana.vasconcelos@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('bc13bd69-3105-5a55-b2e1-b3b49863505a', 'Thiago Rangel', 'Dr. Thiago Rangel', 'medico', 'CRM', 'DEMO-0056', 'RO', null, null, '69000000056', '69000000056', 'thiago.rangel@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('97c5a256-da7a-50bf-8cc8-bd5afa794d22', 'Carla Monteiro', 'Carla Monteiro', 'fisioterapeuta', 'CREFITO', 'DEMO-0057', 'RO', null, null, '69000000057', '69000000057', 'carla.monteiro@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('2a65d185-ebee-5f21-84a2-af8800cc2cca', 'Hugo Barbosa', 'Hugo Barbosa', 'fisioterapeuta', 'CREFITO', 'DEMO-0058', 'RO', null, null, '69000000058', '69000000058', 'hugo.barbosa@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('e1a4962a-1fee-58c7-b2ac-e95873323aa1', 'Lorena Aguiar', 'Lorena Aguiar', 'nutricionista', 'CRN', 'DEMO-0059', 'RO', null, null, '69000000059', '69000000059', 'lorena.aguiar@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now()),
  ('1614392a-2c85-5542-9c37-d1e079d28c24', 'Bruna Leite', 'Bruna Leite', 'fonoaudiologo', 'CRFa', 'DEMO-0060', 'RO', null, null, '69000000060', '69000000060', 'bruna.leite@exemplo.invalid', 'gratuito', 'demonstrativo', 'validado', true, now(), now());

insert into professional_credentials (id, professional_id, kind, title, institution, registry_number, registry_uf, specialty_id, year_start, year_end, verification_status, verified_at) values
  ('0be7d4b8-cd5d-5f74-acab-e78521d2e859', '5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 'rqe', 'RQE em neurologia', null, 'DEMO-R00010', 'RO', (select id from specialties where slug = 'neurologia'), null, null, 'validado', now()),
  ('9d88f5e1-ee8e-5e01-9320-0d22907aa8a3', '5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'neurologia'), 2008, 2011, 'validado', now()),
  ('c7774690-1122-5daf-9598-9fdaab38f223', '5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 'mestrado', 'Mestrado em Ciências da Saúde', 'Universidade demonstrativa', null, null, null, 2014, 2016, 'validado', now()),
  ('8398161b-5976-5320-a15e-749576365e2f', 'c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', 'rqe', 'RQE em neurologia', null, 'DEMO-R00020', 'RO', (select id from specialties where slug = 'neurologia'), null, null, 'validado', now()),
  ('4c45e189-53a6-5285-8d7a-677ba9603d69', 'c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'neurologia'), 2009, 2012, 'validado', now()),
  ('5bb98ae3-f565-5318-b8ef-93fbb365e6f4', '9f3c342f-0c22-590e-88de-c604476c7c25', 'rqe', 'RQE em neurologia', null, 'DEMO-R00030', 'RO', (select id from specialties where slug = 'neurologia'), null, null, 'validado', now()),
  ('bb99cb3b-76f4-5ecd-ad40-d3d352f45917', '9f3c342f-0c22-590e-88de-c604476c7c25', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'neurologia'), 2010, 2013, 'validado', now()),
  ('22890775-f0f5-5bad-b7f9-ce6696f48bc5', 'db697e9b-be10-581e-a91b-d681d7e87b14', 'rqe', 'RQE em cardiologia', null, 'DEMO-R00040', 'RO', (select id from specialties where slug = 'cardiologia'), null, null, 'validado', now()),
  ('e2887c58-d12a-516a-b0ad-dfc5ac81929f', 'db697e9b-be10-581e-a91b-d681d7e87b14', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'cardiologia'), 2011, 2014, 'validado', now()),
  ('c7fab84e-1391-54c3-a5c2-331d67a89d4a', 'db697e9b-be10-581e-a91b-d681d7e87b14', 'doutorado', 'Doutorado em Cardiologia', 'Universidade demonstrativa', null, null, null, 2016, 2020, 'validado', now()),
  ('edea5ba4-d588-511e-a040-54df81f3fd9a', 'a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', 'rqe', 'RQE em cardiologia', null, 'DEMO-R00050', 'RO', (select id from specialties where slug = 'cardiologia'), null, null, 'validado', now()),
  ('83b049da-2b46-5b11-8f9b-e184b1d5a91a', 'a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'cardiologia'), 2012, 2015, 'validado', now()),
  ('cecbc3fe-4f8d-5134-82ca-5d17394e1c07', '606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 'rqe', 'RQE em cardiologia', null, 'DEMO-R00060', 'RO', (select id from specialties where slug = 'cardiologia'), null, null, 'validado', now()),
  ('82e8a2f7-7ca9-5898-a0fd-6c5233955120', '606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'cardiologia'), 2013, 2016, 'validado', now()),
  ('237f3118-d78e-5878-8333-34a4a8d77754', '8acaa013-18a4-5048-bbf1-c21f0ece96f1', 'rqe', 'RQE em endocrinologia e metabologia', null, 'DEMO-R00070', 'RO', (select id from specialties where slug = 'endocrinologia-e-metabologia'), null, null, 'validado', now()),
  ('1d0fcde9-211d-5fbc-a857-93f7f595fca7', '8acaa013-18a4-5048-bbf1-c21f0ece96f1', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'endocrinologia-e-metabologia'), 2014, 2017, 'validado', now()),
  ('2b297237-fedb-5992-abf2-17108fe1e871', '21270d08-3ffe-5ec6-a297-1e6312600524', 'rqe', 'RQE em endocrinologia e metabologia', null, 'DEMO-R00080', 'RO', (select id from specialties where slug = 'endocrinologia-e-metabologia'), null, null, 'validado', now()),
  ('cca67610-cead-596e-a4f4-1902320db3ae', '21270d08-3ffe-5ec6-a297-1e6312600524', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'endocrinologia-e-metabologia'), 2015, 2018, 'validado', now()),
  ('a45dfaa4-4797-5598-b573-cfdf02caa1ec', '0f04e6d4-fa77-56da-801a-1a6d30518e9a', 'rqe', 'RQE em cirurgia plastica', null, 'DEMO-R00090', 'RO', (select id from specialties where slug = 'cirurgia-plastica'), null, null, 'validado', now()),
  ('191a0158-ba5b-5d80-8ca0-6ad062964ff5', '0f04e6d4-fa77-56da-801a-1a6d30518e9a', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'cirurgia-plastica'), 2008, 2011, 'validado', now()),
  ('d6e9b42d-8df1-5bc0-9c18-4a6c5480afe3', 'dcf78c84-c28b-59a6-8db4-b87261c6b003', 'rqe', 'RQE em cirurgia plastica', null, 'DEMO-R00100', 'RO', (select id from specialties where slug = 'cirurgia-plastica'), null, null, 'validado', now()),
  ('88f7cbbd-cb83-52e0-a56e-4ce3164417e5', 'dcf78c84-c28b-59a6-8db4-b87261c6b003', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'cirurgia-plastica'), 2009, 2012, 'validado', now()),
  ('5e020266-8f63-5218-83b1-01bfe460aa4d', 'ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 'rqe', 'RQE em radiologia e diagnostico por imagem', null, 'DEMO-R00110', 'RO', (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem'), null, null, 'validado', now()),
  ('b4b534d6-0827-5795-83f5-e039c6bd503b', 'ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem'), 2010, 2013, 'validado', now()),
  ('59aa2a1b-66ee-50e5-bdbe-35f9d88004c5', '2319361c-7d47-52d2-b6f9-1487a6efa553', 'rqe', 'RQE em radiologia e diagnostico por imagem', null, 'DEMO-R00120', 'RO', (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem'), null, null, 'validado', now()),
  ('b5d975f2-a6cc-574a-ad54-8ba65fcf6850', '2319361c-7d47-52d2-b6f9-1487a6efa553', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem'), 2011, 2014, 'validado', now()),
  ('ead815a1-5f6c-51db-b7d5-e5e969d9e2aa', '873df6be-8cba-5efb-bc60-3c806b23d3dc', 'rqe', 'RQE em neurocirurgia', null, 'DEMO-R00130', 'RO', (select id from specialties where slug = 'neurocirurgia'), null, null, 'validado', now()),
  ('05c23bc8-146f-54be-a5e8-c8f3aeda1745', '873df6be-8cba-5efb-bc60-3c806b23d3dc', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'neurocirurgia'), 2012, 2015, 'validado', now()),
  ('2518bbc8-7e2c-5702-a9b2-a99f00ea71ce', 'cc8e6167-2a92-511c-9188-fb05028cc0ea', 'rqe', 'RQE em neurocirurgia', null, 'DEMO-R00140', 'RO', (select id from specialties where slug = 'neurocirurgia'), null, null, 'validado', now()),
  ('9797cefd-51f2-567a-8b02-37f91479201e', 'cc8e6167-2a92-511c-9188-fb05028cc0ea', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'neurocirurgia'), 2013, 2016, 'validado', now()),
  ('9214869e-5446-5480-b483-db0601b7b562', '00f04054-e9df-56e8-ba48-f1e297a96458', 'rqe', 'RQE em otorrinolaringologia', null, 'DEMO-R00150', 'RO', (select id from specialties where slug = 'otorrinolaringologia'), null, null, 'validado', now()),
  ('fddd19b6-d7de-5147-9546-4664b1975a1f', '00f04054-e9df-56e8-ba48-f1e297a96458', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'otorrinolaringologia'), 2014, 2017, 'validado', now()),
  ('a39ea336-9d08-51d5-bfcc-2272b9f0ee18', 'e1f06b35-485f-5c03-9959-478089d84df3', 'rqe', 'RQE em otorrinolaringologia', null, 'DEMO-R00160', 'RO', (select id from specialties where slug = 'otorrinolaringologia'), null, null, 'validado', now()),
  ('f1d132de-5309-5d91-a4d3-6526c6ccc5d4', 'e1f06b35-485f-5c03-9959-478089d84df3', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'otorrinolaringologia'), 2015, 2018, 'validado', now()),
  ('73dff0f5-2ff6-5db5-bbb6-616aa1ecd5af', 'a1678ca6-0e90-519a-807f-3a10d3b71f9e', 'rqe', 'RQE em oftalmologia', null, 'DEMO-R00170', 'RO', (select id from specialties where slug = 'oftalmologia'), null, null, 'validado', now()),
  ('afc190e7-8a7d-561f-a2a0-df3f131da56c', 'a1678ca6-0e90-519a-807f-3a10d3b71f9e', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'oftalmologia'), 2008, 2011, 'validado', now()),
  ('53d27ab3-e906-5db9-8472-6b7817c699ad', 'be872e33-7bd2-5ea8-86c0-515357217e41', 'rqe', 'RQE em oftalmologia', null, 'DEMO-R00180', 'RO', (select id from specialties where slug = 'oftalmologia'), null, null, 'validado', now()),
  ('cad77bda-9e45-5be2-9231-d3da56dd85be', 'be872e33-7bd2-5ea8-86c0-515357217e41', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'oftalmologia'), 2009, 2012, 'validado', now()),
  ('88871f03-a540-57bb-9129-7f9d8f9a21f0', '10c4d4af-bae0-530b-b588-4997f5b209a6', 'rqe', 'RQE em oftalmologia', null, 'DEMO-R00190', 'RO', (select id from specialties where slug = 'oftalmologia'), null, null, 'validado', now()),
  ('a6ee8627-20d4-55ad-8f4c-f1e3e20f580c', '10c4d4af-bae0-530b-b588-4997f5b209a6', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'oftalmologia'), 2010, 2013, 'validado', now()),
  ('f6fb81bd-e430-5351-856d-8e6b780fb639', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 'rqe', 'RQE em gastroenterologia', null, 'DEMO-R00230', 'RO', (select id from specialties where slug = 'gastroenterologia'), null, null, 'validado', now()),
  ('8ddc78db-df8c-53ad-bbf1-5552f8de48d3', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'gastroenterologia'), 2014, 2017, 'validado', now()),
  ('8454c45e-da92-57ec-8d4e-e560e5d40b36', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 'rqe', 'RQE em hepatologia', null, 'DEMO-R00231', 'RO', (select id from specialties where slug = 'hepatologia'), null, null, 'validado', now()),
  ('f092a24c-cf33-5816-a6c6-09c85ecb33b4', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'hepatologia'), 2014, 2017, 'validado', now()),
  ('5023bfc5-996a-5244-a228-15d2337e619f', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 'doutorado', 'Doutorado em Gastroenterologia', 'Universidade demonstrativa', null, null, null, 2016, 2020, 'validado', now()),
  ('b17c6ebb-04fa-55ff-9bf7-3f8fd75777e4', 'a36bc1c0-b054-5afe-bff0-a16789c443a9', 'rqe', 'RQE em gastroenterologia', null, 'DEMO-R00240', 'RO', (select id from specialties where slug = 'gastroenterologia'), null, null, 'validado', now()),
  ('81ace7ec-2800-5507-a78c-77e0f758741f', 'a36bc1c0-b054-5afe-bff0-a16789c443a9', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'gastroenterologia'), 2015, 2018, 'validado', now()),
  ('b37428fe-d947-5af8-a270-f9a3979d9064', '3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', 'rqe', 'RQE em pneumologia', null, 'DEMO-R00250', 'RO', (select id from specialties where slug = 'pneumologia'), null, null, 'validado', now()),
  ('d9e0de65-6770-50dd-bb3f-a9792ece76e6', '3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'pneumologia'), 2008, 2011, 'validado', now()),
  ('2085d38c-35f9-5aab-a4b6-2afbe51b91f3', 'ff9c7f38-aa38-5a1b-850b-425459e1f9be', 'rqe', 'RQE em pneumologia', null, 'DEMO-R00260', 'RO', (select id from specialties where slug = 'pneumologia'), null, null, 'validado', now()),
  ('34f9bc98-abcf-5fe9-b0f6-0fa9c13f33d4', 'ff9c7f38-aa38-5a1b-850b-425459e1f9be', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'pneumologia'), 2009, 2012, 'validado', now()),
  ('4e94d8a0-9d05-54f3-b5e8-96790da55834', '8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 'rqe', 'RQE em ginecologia e obstetricia', null, 'DEMO-R00270', 'RO', (select id from specialties where slug = 'ginecologia-e-obstetricia'), null, null, 'validado', now()),
  ('fec49718-a285-5594-b857-c20e58809cf5', '8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'ginecologia-e-obstetricia'), 2010, 2013, 'validado', now()),
  ('2d53a8e9-f2a6-5b49-9903-7799aa86aab8', 'ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', 'rqe', 'RQE em ginecologia e obstetricia', null, 'DEMO-R00280', 'RO', (select id from specialties where slug = 'ginecologia-e-obstetricia'), null, null, 'validado', now()),
  ('14e0416f-23a7-5cbd-bdb0-b6ca9a54b792', 'ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'ginecologia-e-obstetricia'), 2011, 2014, 'validado', now()),
  ('c9cb559a-fda5-58f0-8e47-8506e8c09f0d', '766ef41f-a7a5-55fc-bb97-658e85c4503f', 'rqe', 'RQE em ginecologia e obstetricia', null, 'DEMO-R00290', 'RO', (select id from specialties where slug = 'ginecologia-e-obstetricia'), null, null, 'validado', now()),
  ('4f677201-0aa0-529e-af4e-3dabd525d072', '766ef41f-a7a5-55fc-bb97-658e85c4503f', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'ginecologia-e-obstetricia'), 2012, 2015, 'validado', now()),
  ('dfc904d2-f2c9-5891-b836-e2fbb575904a', 'f34c8f86-1973-5881-8649-a712ac24e1c8', 'rqe', 'RQE em urologia', null, 'DEMO-R00300', 'RO', (select id from specialties where slug = 'urologia'), null, null, 'validado', now()),
  ('a89127fa-032a-59bb-942e-58adf0b33662', 'f34c8f86-1973-5881-8649-a712ac24e1c8', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'urologia'), 2013, 2016, 'validado', now()),
  ('6268e59c-3f24-522a-b01a-9cbec9510963', '79c67eef-7df2-58d5-92df-c3fae6847570', 'rqe', 'RQE em urologia', null, 'DEMO-R00310', 'RO', (select id from specialties where slug = 'urologia'), null, null, 'validado', now()),
  ('3f9f8226-6f2e-58cc-8f63-6396a0a058b3', '79c67eef-7df2-58d5-92df-c3fae6847570', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'urologia'), 2014, 2017, 'validado', now()),
  ('418f46d3-498a-5fc2-920c-54b25bdcadf3', 'e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 'rqe', 'RQE em ortopedia e traumatologia', null, 'DEMO-R00320', 'RO', (select id from specialties where slug = 'ortopedia-e-traumatologia'), null, null, 'validado', now()),
  ('37781347-9b16-5173-8d1c-6d05e4e4f5c9', 'e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'ortopedia-e-traumatologia'), 2015, 2018, 'validado', now()),
  ('4b172f30-5eea-5992-8f20-4d5b39d4dae6', '05b07b8b-b2bc-5431-9bc7-0d8aae71891f', 'rqe', 'RQE em ortopedia e traumatologia', null, 'DEMO-R00330', 'RO', (select id from specialties where slug = 'ortopedia-e-traumatologia'), null, null, 'validado', now()),
  ('a5a56b11-c5a0-5795-bdd0-160f660cf5f5', '05b07b8b-b2bc-5431-9bc7-0d8aae71891f', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'ortopedia-e-traumatologia'), 2008, 2011, 'validado', now()),
  ('f8c2f5ed-0280-53aa-b74d-495878ad1280', '3bc26c4a-cf25-580a-9573-6407e6a9eebd', 'rqe', 'RQE em ortopedia e traumatologia', null, 'DEMO-R00340', 'RO', (select id from specialties where slug = 'ortopedia-e-traumatologia'), null, null, 'validado', now()),
  ('3d2f73f6-af72-59ed-b4ef-6b61418fe7bf', '3bc26c4a-cf25-580a-9573-6407e6a9eebd', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'ortopedia-e-traumatologia'), 2009, 2012, 'validado', now()),
  ('bcea82a9-1fcd-583b-9a6e-1469de2abc5e', '09f81c57-ee60-5f5a-862c-8634a0184d90', 'rqe', 'RQE em dermatologia', null, 'DEMO-R00350', 'RO', (select id from specialties where slug = 'dermatologia'), null, null, 'validado', now()),
  ('e4aa6f2c-1277-567e-8e09-e06b7afff0e9', '09f81c57-ee60-5f5a-862c-8634a0184d90', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'dermatologia'), 2010, 2013, 'validado', now()),
  ('d9b01599-2d52-5e5e-950f-74321b78312a', '7d0b6107-40d2-5e59-8c83-66fdb69a0d66', 'rqe', 'RQE em dermatologia', null, 'DEMO-R00360', 'RO', (select id from specialties where slug = 'dermatologia'), null, null, 'validado', now()),
  ('b2e1d4b9-6c1f-5cee-9c21-a944a41ce2e6', '7d0b6107-40d2-5e59-8c83-66fdb69a0d66', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'dermatologia'), 2011, 2014, 'validado', now()),
  ('12c46bf8-9733-5bca-b95a-6f8062493ebd', '10bda725-fb57-5df8-a3e5-920ae269c001', 'rqe', 'RQE em psiquiatria', null, 'DEMO-R00370', 'RO', (select id from specialties where slug = 'psiquiatria'), null, null, 'validado', now()),
  ('a3dc7530-4503-50d9-b35f-837be482d2ee', '10bda725-fb57-5df8-a3e5-920ae269c001', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'psiquiatria'), 2012, 2015, 'validado', now()),
  ('8f64e07a-4eee-586c-a8b0-88e1237b6dee', '77716602-b9a7-51e2-b876-f21677711d67', 'rqe', 'RQE em psiquiatria', null, 'DEMO-R00380', 'RO', (select id from specialties where slug = 'psiquiatria'), null, null, 'validado', now()),
  ('7f3bc758-ba50-5d54-aadc-c9945538a284', '77716602-b9a7-51e2-b876-f21677711d67', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'psiquiatria'), 2013, 2016, 'validado', now()),
  ('631c5506-8277-5246-8a33-e899bc8db983', '7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 'rqe', 'RQE em pediatria', null, 'DEMO-R00410', 'RO', (select id from specialties where slug = 'pediatria'), null, null, 'validado', now()),
  ('825ce726-91dd-5ce9-84ff-a8d5e588e6a7', '7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'pediatria'), 2008, 2011, 'validado', now()),
  ('3f66c4f8-17bd-5408-a55b-441fe85256eb', 'ea510603-12a3-5175-9460-a2a37ff9fc64', 'rqe', 'RQE em pediatria', null, 'DEMO-R00420', 'RO', (select id from specialties where slug = 'pediatria'), null, null, 'validado', now()),
  ('4f7f3758-5691-5393-9f0c-e2a2c3da8a49', 'ea510603-12a3-5175-9460-a2a37ff9fc64', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'pediatria'), 2009, 2012, 'validado', now()),
  ('fe6643df-a663-5401-ab2c-6417f82550a4', '76ee39e7-18b5-5805-a282-8d59ceff4c92', 'rqe', 'RQE em pediatria', null, 'DEMO-R00430', 'RO', (select id from specialties where slug = 'pediatria'), null, null, 'validado', now()),
  ('f48c16ab-d248-5824-b66d-07020bc771f2', '76ee39e7-18b5-5805-a282-8d59ceff4c92', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'pediatria'), 2010, 2013, 'validado', now()),
  ('1fb492de-d4cc-5ae3-9c6c-963ea4e4cd84', 'd7aaf944-e16f-592f-b63a-99aa4a51fcd6', 'rqe', 'RQE em nefrologia', null, 'DEMO-R00440', 'RO', (select id from specialties where slug = 'nefrologia'), null, null, 'validado', now()),
  ('db785e86-ae99-5b2b-b7d9-53994713c4be', 'd7aaf944-e16f-592f-b63a-99aa4a51fcd6', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'nefrologia'), 2011, 2014, 'validado', now()),
  ('972de49f-c004-5cd2-b98a-cc0f630d368f', '60de0487-fe8b-544d-85bc-0e838ff369ac', 'rqe', 'RQE em nefrologia', null, 'DEMO-R00450', 'RO', (select id from specialties where slug = 'nefrologia'), null, null, 'validado', now()),
  ('86e0d856-5374-544e-8eb5-acdbf07e0512', '60de0487-fe8b-544d-85bc-0e838ff369ac', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'nefrologia'), 2012, 2015, 'validado', now()),
  ('1021c2d0-6637-511b-925b-f1dc26eb7ffe', '3e70c0a6-aa4f-589d-a90b-14f0f362a364', 'rqe', 'RQE em reumatologia', null, 'DEMO-R00460', 'RO', (select id from specialties where slug = 'reumatologia'), null, null, 'validado', now()),
  ('bc7731a7-e204-5d17-9e08-d9581dca9cc4', '3e70c0a6-aa4f-589d-a90b-14f0f362a364', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'reumatologia'), 2013, 2016, 'validado', now()),
  ('55208604-894e-5294-b026-4a7b7f3744f5', '62d2b33c-2160-59cc-9dfb-1a230bf29621', 'rqe', 'RQE em reumatologia', null, 'DEMO-R00470', 'RO', (select id from specialties where slug = 'reumatologia'), null, null, 'validado', now()),
  ('c54e680a-4050-5853-af11-bc4418ea568f', '62d2b33c-2160-59cc-9dfb-1a230bf29621', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'reumatologia'), 2014, 2017, 'validado', now()),
  ('0db940a9-dc24-57db-b463-6f79d9b25cff', 'e8cab21d-c496-5fbe-80ba-81bc9084b1ad', 'rqe', 'RQE em mastologia', null, 'DEMO-R00480', 'RO', (select id from specialties where slug = 'mastologia'), null, null, 'validado', now()),
  ('048b6763-1a21-5a6b-935d-a5e219e3d80f', 'e8cab21d-c496-5fbe-80ba-81bc9084b1ad', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'mastologia'), 2015, 2018, 'validado', now()),
  ('d64f088c-e9f2-51ff-a421-3a4e8e6efbf4', 'fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 'rqe', 'RQE em mastologia', null, 'DEMO-R00490', 'RO', (select id from specialties where slug = 'mastologia'), null, null, 'validado', now()),
  ('6d323eca-f4cd-52d8-88a4-b21a38ee6ec8', 'fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'mastologia'), 2008, 2011, 'validado', now()),
  ('daea6174-995f-5b10-94be-eda59c854d0e', 'ffea5f45-3aa1-51f9-bc14-51f532b77471', 'rqe', 'RQE em clinica medica', null, 'DEMO-R00500', 'RO', (select id from specialties where slug = 'clinica-medica'), null, null, 'validado', now()),
  ('18a7c58a-1b2d-5a7d-aa1a-90362c7f6800', 'ffea5f45-3aa1-51f9-bc14-51f532b77471', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'clinica-medica'), 2009, 2012, 'validado', now()),
  ('3c86e459-5985-5b4f-a78b-03f84f8f3b9e', 'ebee5da3-9a36-5b31-8d63-a2735cb95871', 'rqe', 'RQE em clinica medica', null, 'DEMO-R00510', 'RO', (select id from specialties where slug = 'clinica-medica'), null, null, 'validado', now()),
  ('b676167d-8d0d-59e3-a18f-45745158c08d', 'ebee5da3-9a36-5b31-8d63-a2735cb95871', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'clinica-medica'), 2010, 2013, 'validado', now()),
  ('f787ff2b-ad6f-53eb-8eda-6670249c3dee', 'e8044a15-d387-5f17-8fbe-d1a8975a67b1', 'rqe', 'RQE em clinica medica', null, 'DEMO-R00520', 'RO', (select id from specialties where slug = 'clinica-medica'), null, null, 'validado', now()),
  ('97cca242-74fb-5d85-8081-4f17b4b5568a', 'e8044a15-d387-5f17-8fbe-d1a8975a67b1', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'clinica-medica'), 2011, 2014, 'validado', now()),
  ('c95ee16c-f810-5a4c-a9b0-f90cdf6ddd51', 'f2b41b43-8fae-5286-b377-a259c7fe50ea', 'rqe', 'RQE em medicina de familia e comunidade', null, 'DEMO-R00530', 'RO', (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), null, null, 'validado', now()),
  ('c0a3e8a0-b267-5113-9ddd-ba52a900b56c', 'f2b41b43-8fae-5286-b377-a259c7fe50ea', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), 2012, 2015, 'validado', now()),
  ('6bfb985f-b187-5b55-8bd1-8a9d3cb36764', '769dcfa4-e241-57a7-ab5a-8d5fedd87c91', 'rqe', 'RQE em medicina de familia e comunidade', null, 'DEMO-R00540', 'RO', (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), null, null, 'validado', now()),
  ('a1a876d2-02ee-56f5-92f7-c8595f7bda4c', '769dcfa4-e241-57a7-ab5a-8d5fedd87c91', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), 2013, 2016, 'validado', now()),
  ('ebbea238-d499-5286-afe6-175503b713ee', '162e135a-67e5-51c2-b8d3-8ae3ec09cd21', 'rqe', 'RQE em medicina de familia e comunidade', null, 'DEMO-R00550', 'RO', (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), null, null, 'validado', now()),
  ('240a787e-245b-546e-ad3b-62a4dab65bb2', '162e135a-67e5-51c2-b8d3-8ae3ec09cd21', 'residencia', 'Residência médica (demonstrativa)', 'Instituição demonstrativa', null, null, (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), 2014, 2017, 'validado', now()),
  ('7e8b8879-4528-5a03-a5ce-f77f886e683d', 'bc13bd69-3105-5a55-b2e1-b3b49863505a', 'pos_graduacao', 'Pós-graduação lato sensu em Dermatologia', 'Instituição demonstrativa', null, null, null, 2019, 2020, 'validado', now());

insert into professional_specialties (professional_id, specialty_id, rqe_credential_id, is_primary) values
  ('5bb708ad-f29a-5346-afbf-5dc5bb3188d9', (select id from specialties where slug = 'neurologia'), '0be7d4b8-cd5d-5f74-acab-e78521d2e859', true),
  ('c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', (select id from specialties where slug = 'neurologia'), '8398161b-5976-5320-a15e-749576365e2f', true),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', (select id from specialties where slug = 'neurologia'), '5bb98ae3-f565-5318-b8ef-93fbb365e6f4', true),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', (select id from specialties where slug = 'cardiologia'), '22890775-f0f5-5bad-b7f9-ce6696f48bc5', true),
  ('a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', (select id from specialties where slug = 'cardiologia'), 'edea5ba4-d588-511e-a040-54df81f3fd9a', true),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', (select id from specialties where slug = 'cardiologia'), 'cecbc3fe-4f8d-5134-82ca-5d17394e1c07', true),
  ('8acaa013-18a4-5048-bbf1-c21f0ece96f1', (select id from specialties where slug = 'endocrinologia-e-metabologia'), '237f3118-d78e-5878-8333-34a4a8d77754', true),
  ('21270d08-3ffe-5ec6-a297-1e6312600524', (select id from specialties where slug = 'endocrinologia-e-metabologia'), '2b297237-fedb-5992-abf2-17108fe1e871', true),
  ('0f04e6d4-fa77-56da-801a-1a6d30518e9a', (select id from specialties where slug = 'cirurgia-plastica'), 'a45dfaa4-4797-5598-b573-cfdf02caa1ec', true),
  ('dcf78c84-c28b-59a6-8db4-b87261c6b003', (select id from specialties where slug = 'cirurgia-plastica'), 'd6e9b42d-8df1-5bc0-9c18-4a6c5480afe3', true),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem'), '5e020266-8f63-5218-83b1-01bfe460aa4d', true),
  ('2319361c-7d47-52d2-b6f9-1487a6efa553', (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem'), '59aa2a1b-66ee-50e5-bdbe-35f9d88004c5', true),
  ('873df6be-8cba-5efb-bc60-3c806b23d3dc', (select id from specialties where slug = 'neurocirurgia'), 'ead815a1-5f6c-51db-b7d5-e5e969d9e2aa', true),
  ('cc8e6167-2a92-511c-9188-fb05028cc0ea', (select id from specialties where slug = 'neurocirurgia'), '2518bbc8-7e2c-5702-a9b2-a99f00ea71ce', true),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', (select id from specialties where slug = 'otorrinolaringologia'), '9214869e-5446-5480-b483-db0601b7b562', true),
  ('e1f06b35-485f-5c03-9959-478089d84df3', (select id from specialties where slug = 'otorrinolaringologia'), 'a39ea336-9d08-51d5-bfcc-2272b9f0ee18', true),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', (select id from specialties where slug = 'oftalmologia'), '73dff0f5-2ff6-5db5-bbb6-616aa1ecd5af', true),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', (select id from specialties where slug = 'oftalmologia'), '53d27ab3-e906-5db9-8472-6b7817c699ad', true),
  ('10c4d4af-bae0-530b-b588-4997f5b209a6', (select id from specialties where slug = 'oftalmologia'), '88871f03-a540-57bb-9129-7f9d8f9a21f0', true),
  ('9de134b6-62ca-5bf8-ba68-5bd9644618f5', (select id from specialties where slug = 'odontologia'), null, true),
  ('70c1956b-c367-5d76-aa5f-af574d854fca', (select id from specialties where slug = 'odontologia'), null, true),
  ('ec35b296-454b-55d1-a443-2da1897b98e6', (select id from specialties where slug = 'odontologia'), null, true),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', (select id from specialties where slug = 'gastroenterologia'), 'f6fb81bd-e430-5351-856d-8e6b780fb639', true),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', (select id from specialties where slug = 'hepatologia'), '8454c45e-da92-57ec-8d4e-e560e5d40b36', false),
  ('a36bc1c0-b054-5afe-bff0-a16789c443a9', (select id from specialties where slug = 'gastroenterologia'), 'b17c6ebb-04fa-55ff-9bf7-3f8fd75777e4', true),
  ('3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', (select id from specialties where slug = 'pneumologia'), 'b37428fe-d947-5af8-a270-f9a3979d9064', true),
  ('ff9c7f38-aa38-5a1b-850b-425459e1f9be', (select id from specialties where slug = 'pneumologia'), '2085d38c-35f9-5aab-a4b6-2afbe51b91f3', true),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', (select id from specialties where slug = 'ginecologia-e-obstetricia'), '4e94d8a0-9d05-54f3-b5e8-96790da55834', true),
  ('ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', (select id from specialties where slug = 'ginecologia-e-obstetricia'), '2d53a8e9-f2a6-5b49-9903-7799aa86aab8', true),
  ('766ef41f-a7a5-55fc-bb97-658e85c4503f', (select id from specialties where slug = 'ginecologia-e-obstetricia'), 'c9cb559a-fda5-58f0-8e47-8506e8c09f0d', true),
  ('f34c8f86-1973-5881-8649-a712ac24e1c8', (select id from specialties where slug = 'urologia'), 'dfc904d2-f2c9-5891-b836-e2fbb575904a', true),
  ('79c67eef-7df2-58d5-92df-c3fae6847570', (select id from specialties where slug = 'urologia'), '6268e59c-3f24-522a-b01a-9cbec9510963', true),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', (select id from specialties where slug = 'ortopedia-e-traumatologia'), '418f46d3-498a-5fc2-920c-54b25bdcadf3', true),
  ('05b07b8b-b2bc-5431-9bc7-0d8aae71891f', (select id from specialties where slug = 'ortopedia-e-traumatologia'), '4b172f30-5eea-5992-8f20-4d5b39d4dae6', true),
  ('3bc26c4a-cf25-580a-9573-6407e6a9eebd', (select id from specialties where slug = 'ortopedia-e-traumatologia'), 'f8c2f5ed-0280-53aa-b74d-495878ad1280', true),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', (select id from specialties where slug = 'dermatologia'), 'bcea82a9-1fcd-583b-9a6e-1469de2abc5e', true),
  ('7d0b6107-40d2-5e59-8c83-66fdb69a0d66', (select id from specialties where slug = 'dermatologia'), 'd9b01599-2d52-5e5e-950f-74321b78312a', true),
  ('10bda725-fb57-5df8-a3e5-920ae269c001', (select id from specialties where slug = 'psiquiatria'), '12c46bf8-9733-5bca-b95a-6f8062493ebd', true),
  ('77716602-b9a7-51e2-b876-f21677711d67', (select id from specialties where slug = 'psiquiatria'), '8f64e07a-4eee-586c-a8b0-88e1237b6dee', true),
  ('eab5cb46-bcbc-5cb8-8058-48ef93ba765d', (select id from specialties where slug = 'psicologia'), null, true),
  ('02eccae4-5eb2-54fb-b7fa-50075fd5b200', (select id from specialties where slug = 'psicologia'), null, true),
  ('7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', (select id from specialties where slug = 'pediatria'), '631c5506-8277-5246-8a33-e899bc8db983', true),
  ('ea510603-12a3-5175-9460-a2a37ff9fc64', (select id from specialties where slug = 'pediatria'), '3f66c4f8-17bd-5408-a55b-441fe85256eb', true),
  ('76ee39e7-18b5-5805-a282-8d59ceff4c92', (select id from specialties where slug = 'pediatria'), 'fe6643df-a663-5401-ab2c-6417f82550a4', true),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', (select id from specialties where slug = 'nefrologia'), '1fb492de-d4cc-5ae3-9c6c-963ea4e4cd84', true),
  ('60de0487-fe8b-544d-85bc-0e838ff369ac', (select id from specialties where slug = 'nefrologia'), '972de49f-c004-5cd2-b98a-cc0f630d368f', true),
  ('3e70c0a6-aa4f-589d-a90b-14f0f362a364', (select id from specialties where slug = 'reumatologia'), '1021c2d0-6637-511b-925b-f1dc26eb7ffe', true),
  ('62d2b33c-2160-59cc-9dfb-1a230bf29621', (select id from specialties where slug = 'reumatologia'), '55208604-894e-5294-b026-4a7b7f3744f5', true),
  ('e8cab21d-c496-5fbe-80ba-81bc9084b1ad', (select id from specialties where slug = 'mastologia'), '0db940a9-dc24-57db-b463-6f79d9b25cff', true),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', (select id from specialties where slug = 'mastologia'), 'd64f088c-e9f2-51ff-a421-3a4e8e6efbf4', true),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', (select id from specialties where slug = 'clinica-medica'), 'daea6174-995f-5b10-94be-eda59c854d0e', true),
  ('ebee5da3-9a36-5b31-8d63-a2735cb95871', (select id from specialties where slug = 'clinica-medica'), '3c86e459-5985-5b4f-a78b-03f84f8f3b9e', true),
  ('e8044a15-d387-5f17-8fbe-d1a8975a67b1', (select id from specialties where slug = 'clinica-medica'), 'f787ff2b-ad6f-53eb-8eda-6670249c3dee', true),
  ('f2b41b43-8fae-5286-b377-a259c7fe50ea', (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), 'c95ee16c-f810-5a4c-a9b0-f90cdf6ddd51', true),
  ('769dcfa4-e241-57a7-ab5a-8d5fedd87c91', (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), '6bfb985f-b187-5b55-8bd1-8a9d3cb36764', true),
  ('162e135a-67e5-51c2-b8d3-8ae3ec09cd21', (select id from specialties where slug = 'medicina-de-familia-e-comunidade'), 'ebbea238-d499-5286-afe6-175503b713ee', true),
  ('bc13bd69-3105-5a55-b2e1-b3b49863505a', (select id from specialties where slug = 'atendimento-medico-geral'), null, true),
  ('97c5a256-da7a-50bf-8cc8-bd5afa794d22', (select id from specialties where slug = 'fisioterapia'), null, true),
  ('2a65d185-ebee-5f21-84a2-af8800cc2cca', (select id from specialties where slug = 'fisioterapia'), null, true),
  ('e1a4962a-1fee-58c7-b2ac-e95873323aa1', (select id from specialties where slug = 'nutricao'), null, true),
  ('1614392a-2c85-5542-9c37-d1e079d28c24', (select id from specialties where slug = 'fonoaudiologia'), null, true);

insert into professional_municipalities (professional_id, municipality_id) values
  ('5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 1100122),
  ('c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', 1100205),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', 1100023),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', 1100452),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', 1100114),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', 1100155),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', 1100023),
  ('a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', 1100205),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 1100304),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 1100064),
  ('8acaa013-18a4-5048-bbf1-c21f0ece96f1', 1100205),
  ('21270d08-3ffe-5ec6-a297-1e6312600524', 1100049),
  ('21270d08-3ffe-5ec6-a297-1e6312600524', 1100189),
  ('0f04e6d4-fa77-56da-801a-1a6d30518e9a', 1100205),
  ('dcf78c84-c28b-59a6-8db4-b87261c6b003', 1100122),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 1100205),
  ('2319361c-7d47-52d2-b6f9-1487a6efa553', 1100049),
  ('873df6be-8cba-5efb-bc60-3c806b23d3dc', 1100205),
  ('cc8e6167-2a92-511c-9188-fb05028cc0ea', 1100049),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', 1100122),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', 1100114),
  ('e1f06b35-485f-5c03-9959-478089d84df3', 1100205),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', 1100023),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', 1100130),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', 1100288),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', 1100015),
  ('10c4d4af-bae0-530b-b588-4997f5b209a6', 1100205),
  ('9de134b6-62ca-5bf8-ba68-5bd9644618f5', 1100114),
  ('9de134b6-62ca-5bf8-ba68-5bd9644618f5', 1101609),
  ('70c1956b-c367-5d76-aa5f-af574d854fca', 1100304),
  ('ec35b296-454b-55d1-a443-2da1897b98e6', 1100106),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', 1100205),
  ('a36bc1c0-b054-5afe-bff0-a16789c443a9', 1100122),
  ('3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', 1100205),
  ('ff9c7f38-aa38-5a1b-850b-425459e1f9be', 1100023),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 1100114),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 1101609),
  ('ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', 1100304),
  ('766ef41f-a7a5-55fc-bb97-658e85c4503f', 1100106),
  ('766ef41f-a7a5-55fc-bb97-658e85c4503f', 1100338),
  ('f34c8f86-1973-5881-8649-a712ac24e1c8', 1100122),
  ('79c67eef-7df2-58d5-92df-c3fae6847570', 1100205),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 1100122),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 1100114),
  ('05b07b8b-b2bc-5431-9bc7-0d8aae71891f', 1100304),
  ('3bc26c4a-cf25-580a-9573-6407e6a9eebd', 1100205),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', 1100049),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', 1100288),
  ('7d0b6107-40d2-5e59-8c83-66fdb69a0d66', 1100205),
  ('10bda725-fb57-5df8-a3e5-920ae269c001', 1100205),
  ('77716602-b9a7-51e2-b876-f21677711d67', 1100122),
  ('eab5cb46-bcbc-5cb8-8058-48ef93ba765d', 1100114),
  ('02eccae4-5eb2-54fb-b7fa-50075fd5b200', 1100023),
  ('7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 1100114),
  ('ea510603-12a3-5175-9460-a2a37ff9fc64', 1100205),
  ('76ee39e7-18b5-5805-a282-8d59ceff4c92', 1100452),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', 1100205),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', 1100023),
  ('60de0487-fe8b-544d-85bc-0e838ff369ac', 1100122),
  ('3e70c0a6-aa4f-589d-a90b-14f0f362a364', 1100205),
  ('62d2b33c-2160-59cc-9dfb-1a230bf29621', 1100049),
  ('e8cab21d-c496-5fbe-80ba-81bc9084b1ad', 1100205),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 1100122),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 1100155),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', 1100114),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', 1101005),
  ('ebee5da3-9a36-5b31-8d63-a2735cb95871', 1100155),
  ('e8044a15-d387-5f17-8fbe-d1a8975a67b1', 1100106),
  ('f2b41b43-8fae-5286-b377-a259c7fe50ea', 1100130),
  ('769dcfa4-e241-57a7-ab5a-8d5fedd87c91', 1100254),
  ('162e135a-67e5-51c2-b8d3-8ae3ec09cd21', 1100080),
  ('bc13bd69-3105-5a55-b2e1-b3b49863505a', 1100338),
  ('97c5a256-da7a-50bf-8cc8-bd5afa794d22', 1100114),
  ('2a65d185-ebee-5f21-84a2-af8800cc2cca', 1100304),
  ('e1a4962a-1fee-58c7-b2ac-e95873323aa1', 1100122),
  ('1614392a-2c85-5542-9c37-d1e079d28c24', 1100205)
on conflict do nothing;

insert into professional_modalities (professional_id, modality_id) values
  ('5bb708ad-f29a-5346-afbf-5dc5bb3188d9', (select id from service_modalities where slug = 'particular')),
  ('5bb708ad-f29a-5346-afbf-5dc5bb3188d9', (select id from service_modalities where slug = 'convenio')),
  ('c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', (select id from service_modalities where slug = 'sus')),
  ('c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', (select id from service_modalities where slug = 'particular')),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', (select id from service_modalities where slug = 'particular')),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', (select id from service_modalities where slug = 'convenio')),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', (select id from service_modalities where slug = 'particular')),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', (select id from service_modalities where slug = 'convenio')),
  ('a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', (select id from service_modalities where slug = 'particular')),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', (select id from service_modalities where slug = 'sus')),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', (select id from service_modalities where slug = 'particular')),
  ('8acaa013-18a4-5048-bbf1-c21f0ece96f1', (select id from service_modalities where slug = 'particular')),
  ('8acaa013-18a4-5048-bbf1-c21f0ece96f1', (select id from service_modalities where slug = 'convenio')),
  ('21270d08-3ffe-5ec6-a297-1e6312600524', (select id from service_modalities where slug = 'particular')),
  ('0f04e6d4-fa77-56da-801a-1a6d30518e9a', (select id from service_modalities where slug = 'particular')),
  ('dcf78c84-c28b-59a6-8db4-b87261c6b003', (select id from service_modalities where slug = 'particular')),
  ('dcf78c84-c28b-59a6-8db4-b87261c6b003', (select id from service_modalities where slug = 'convenio')),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', (select id from service_modalities where slug = 'sus')),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', (select id from service_modalities where slug = 'particular')),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', (select id from service_modalities where slug = 'convenio')),
  ('2319361c-7d47-52d2-b6f9-1487a6efa553', (select id from service_modalities where slug = 'particular')),
  ('2319361c-7d47-52d2-b6f9-1487a6efa553', (select id from service_modalities where slug = 'convenio')),
  ('873df6be-8cba-5efb-bc60-3c806b23d3dc', (select id from service_modalities where slug = 'sus')),
  ('873df6be-8cba-5efb-bc60-3c806b23d3dc', (select id from service_modalities where slug = 'particular')),
  ('cc8e6167-2a92-511c-9188-fb05028cc0ea', (select id from service_modalities where slug = 'particular')),
  ('cc8e6167-2a92-511c-9188-fb05028cc0ea', (select id from service_modalities where slug = 'convenio')),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', (select id from service_modalities where slug = 'particular')),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', (select id from service_modalities where slug = 'convenio')),
  ('e1f06b35-485f-5c03-9959-478089d84df3', (select id from service_modalities where slug = 'particular')),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', (select id from service_modalities where slug = 'particular')),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', (select id from service_modalities where slug = 'convenio')),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', (select id from service_modalities where slug = 'sus')),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', (select id from service_modalities where slug = 'particular')),
  ('10c4d4af-bae0-530b-b588-4997f5b209a6', (select id from service_modalities where slug = 'particular')),
  ('9de134b6-62ca-5bf8-ba68-5bd9644618f5', (select id from service_modalities where slug = 'particular')),
  ('70c1956b-c367-5d76-aa5f-af574d854fca', (select id from service_modalities where slug = 'particular')),
  ('70c1956b-c367-5d76-aa5f-af574d854fca', (select id from service_modalities where slug = 'convenio')),
  ('ec35b296-454b-55d1-a443-2da1897b98e6', (select id from service_modalities where slug = 'sus')),
  ('ec35b296-454b-55d1-a443-2da1897b98e6', (select id from service_modalities where slug = 'particular')),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', (select id from service_modalities where slug = 'particular')),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', (select id from service_modalities where slug = 'convenio')),
  ('a36bc1c0-b054-5afe-bff0-a16789c443a9', (select id from service_modalities where slug = 'particular')),
  ('3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', (select id from service_modalities where slug = 'sus')),
  ('3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', (select id from service_modalities where slug = 'particular')),
  ('ff9c7f38-aa38-5a1b-850b-425459e1f9be', (select id from service_modalities where slug = 'particular')),
  ('ff9c7f38-aa38-5a1b-850b-425459e1f9be', (select id from service_modalities where slug = 'convenio')),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', (select id from service_modalities where slug = 'sus')),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', (select id from service_modalities where slug = 'particular')),
  ('ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', (select id from service_modalities where slug = 'particular')),
  ('ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', (select id from service_modalities where slug = 'convenio')),
  ('766ef41f-a7a5-55fc-bb97-658e85c4503f', (select id from service_modalities where slug = 'sus')),
  ('f34c8f86-1973-5881-8649-a712ac24e1c8', (select id from service_modalities where slug = 'particular')),
  ('f34c8f86-1973-5881-8649-a712ac24e1c8', (select id from service_modalities where slug = 'convenio')),
  ('79c67eef-7df2-58d5-92df-c3fae6847570', (select id from service_modalities where slug = 'particular')),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', (select id from service_modalities where slug = 'sus')),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', (select id from service_modalities where slug = 'particular')),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', (select id from service_modalities where slug = 'convenio')),
  ('05b07b8b-b2bc-5431-9bc7-0d8aae71891f', (select id from service_modalities where slug = 'particular')),
  ('3bc26c4a-cf25-580a-9573-6407e6a9eebd', (select id from service_modalities where slug = 'sus')),
  ('3bc26c4a-cf25-580a-9573-6407e6a9eebd', (select id from service_modalities where slug = 'particular')),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', (select id from service_modalities where slug = 'particular')),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', (select id from service_modalities where slug = 'convenio')),
  ('7d0b6107-40d2-5e59-8c83-66fdb69a0d66', (select id from service_modalities where slug = 'particular')),
  ('10bda725-fb57-5df8-a3e5-920ae269c001', (select id from service_modalities where slug = 'sus')),
  ('10bda725-fb57-5df8-a3e5-920ae269c001', (select id from service_modalities where slug = 'particular')),
  ('77716602-b9a7-51e2-b876-f21677711d67', (select id from service_modalities where slug = 'particular')),
  ('77716602-b9a7-51e2-b876-f21677711d67', (select id from service_modalities where slug = 'convenio')),
  ('eab5cb46-bcbc-5cb8-8058-48ef93ba765d', (select id from service_modalities where slug = 'particular')),
  ('02eccae4-5eb2-54fb-b7fa-50075fd5b200', (select id from service_modalities where slug = 'particular')),
  ('02eccae4-5eb2-54fb-b7fa-50075fd5b200', (select id from service_modalities where slug = 'convenio')),
  ('7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', (select id from service_modalities where slug = 'sus')),
  ('7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', (select id from service_modalities where slug = 'particular')),
  ('ea510603-12a3-5175-9460-a2a37ff9fc64', (select id from service_modalities where slug = 'particular')),
  ('ea510603-12a3-5175-9460-a2a37ff9fc64', (select id from service_modalities where slug = 'convenio')),
  ('76ee39e7-18b5-5805-a282-8d59ceff4c92', (select id from service_modalities where slug = 'sus')),
  ('76ee39e7-18b5-5805-a282-8d59ceff4c92', (select id from service_modalities where slug = 'particular')),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', (select id from service_modalities where slug = 'sus')),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', (select id from service_modalities where slug = 'particular')),
  ('60de0487-fe8b-544d-85bc-0e838ff369ac', (select id from service_modalities where slug = 'particular')),
  ('3e70c0a6-aa4f-589d-a90b-14f0f362a364', (select id from service_modalities where slug = 'particular')),
  ('3e70c0a6-aa4f-589d-a90b-14f0f362a364', (select id from service_modalities where slug = 'convenio')),
  ('62d2b33c-2160-59cc-9dfb-1a230bf29621', (select id from service_modalities where slug = 'particular')),
  ('e8cab21d-c496-5fbe-80ba-81bc9084b1ad', (select id from service_modalities where slug = 'sus')),
  ('e8cab21d-c496-5fbe-80ba-81bc9084b1ad', (select id from service_modalities where slug = 'particular')),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', (select id from service_modalities where slug = 'particular')),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', (select id from service_modalities where slug = 'convenio')),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', (select id from service_modalities where slug = 'sus')),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', (select id from service_modalities where slug = 'particular')),
  ('ebee5da3-9a36-5b31-8d63-a2735cb95871', (select id from service_modalities where slug = 'sus')),
  ('ebee5da3-9a36-5b31-8d63-a2735cb95871', (select id from service_modalities where slug = 'particular')),
  ('e8044a15-d387-5f17-8fbe-d1a8975a67b1', (select id from service_modalities where slug = 'particular')),
  ('f2b41b43-8fae-5286-b377-a259c7fe50ea', (select id from service_modalities where slug = 'sus')),
  ('769dcfa4-e241-57a7-ab5a-8d5fedd87c91', (select id from service_modalities where slug = 'sus')),
  ('162e135a-67e5-51c2-b8d3-8ae3ec09cd21', (select id from service_modalities where slug = 'sus')),
  ('bc13bd69-3105-5a55-b2e1-b3b49863505a', (select id from service_modalities where slug = 'sus')),
  ('bc13bd69-3105-5a55-b2e1-b3b49863505a', (select id from service_modalities where slug = 'particular')),
  ('97c5a256-da7a-50bf-8cc8-bd5afa794d22', (select id from service_modalities where slug = 'particular')),
  ('97c5a256-da7a-50bf-8cc8-bd5afa794d22', (select id from service_modalities where slug = 'convenio')),
  ('2a65d185-ebee-5f21-84a2-af8800cc2cca', (select id from service_modalities where slug = 'particular')),
  ('e1a4962a-1fee-58c7-b2ac-e95873323aa1', (select id from service_modalities where slug = 'particular')),
  ('1614392a-2c85-5542-9c37-d1e079d28c24', (select id from service_modalities where slug = 'particular')),
  ('1614392a-2c85-5542-9c37-d1e079d28c24', (select id from service_modalities where slug = 'convenio'))
on conflict do nothing;

insert into professional_establishments (professional_id, establishment_id, role) values
  ('5bb708ad-f29a-5346-afbf-5dc5bb3188d9', '50d637b6-9053-5cb3-a50a-3c1935db615a', null),
  ('c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('9f3c342f-0c22-590e-88de-c604476c7c25', '3f494fdf-6df7-54f1-9ea7-6aa774de8890', null),
  ('db697e9b-be10-581e-a91b-d681d7e87b14', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', null),
  ('a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', null),
  ('8acaa013-18a4-5048-bbf1-c21f0ece96f1', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('21270d08-3ffe-5ec6-a297-1e6312600524', '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', null),
  ('0f04e6d4-fa77-56da-801a-1a6d30518e9a', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('dcf78c84-c28b-59a6-8db4-b87261c6b003', '4fec1009-6282-5824-a12a-8dfa3cced5fb', null),
  ('ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('2319361c-7d47-52d2-b6f9-1487a6efa553', '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', null),
  ('873df6be-8cba-5efb-bc60-3c806b23d3dc', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('cc8e6167-2a92-511c-9188-fb05028cc0ea', '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', null),
  ('00f04054-e9df-56e8-ba48-f1e297a96458', '50d637b6-9053-5cb3-a50a-3c1935db615a', null),
  ('e1f06b35-485f-5c03-9959-478089d84df3', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('a1678ca6-0e90-519a-807f-3a10d3b71f9e', '3f494fdf-6df7-54f1-9ea7-6aa774de8890', null),
  ('be872e33-7bd2-5ea8-86c0-515357217e41', 'cdcbed65-d693-5eef-b105-38cfdde4e814', null),
  ('10c4d4af-bae0-530b-b588-4997f5b209a6', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('9de134b6-62ca-5bf8-ba68-5bd9644618f5', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', null),
  ('70c1956b-c367-5d76-aa5f-af574d854fca', 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', null),
  ('ec35b296-454b-55d1-a443-2da1897b98e6', '4ea45242-7d77-5c68-9069-143befb4fb42', null),
  ('ffb8e426-672d-5a5d-bad3-937f442afbfb', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('a36bc1c0-b054-5afe-bff0-a16789c443a9', '4fec1009-6282-5824-a12a-8dfa3cced5fb', null),
  ('3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('ff9c7f38-aa38-5a1b-850b-425459e1f9be', '3f494fdf-6df7-54f1-9ea7-6aa774de8890', null),
  ('8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', null),
  ('ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', null),
  ('766ef41f-a7a5-55fc-bb97-658e85c4503f', '4ea45242-7d77-5c68-9069-143befb4fb42', null),
  ('f34c8f86-1973-5881-8649-a712ac24e1c8', '50d637b6-9053-5cb3-a50a-3c1935db615a', null),
  ('79c67eef-7df2-58d5-92df-c3fae6847570', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('e04f9c75-4ce5-53b8-bd63-59cc47866ca0', '4fec1009-6282-5824-a12a-8dfa3cced5fb', null),
  ('05b07b8b-b2bc-5431-9bc7-0d8aae71891f', 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', null),
  ('3bc26c4a-cf25-580a-9573-6407e6a9eebd', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('09f81c57-ee60-5f5a-862c-8634a0184d90', '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', null),
  ('7d0b6107-40d2-5e59-8c83-66fdb69a0d66', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('10bda725-fb57-5df8-a3e5-920ae269c001', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('77716602-b9a7-51e2-b876-f21677711d67', '50d637b6-9053-5cb3-a50a-3c1935db615a', null),
  ('eab5cb46-bcbc-5cb8-8058-48ef93ba765d', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', null),
  ('02eccae4-5eb2-54fb-b7fa-50075fd5b200', '3f494fdf-6df7-54f1-9ea7-6aa774de8890', null),
  ('7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', null),
  ('ea510603-12a3-5175-9460-a2a37ff9fc64', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('76ee39e7-18b5-5805-a282-8d59ceff4c92', '9d8cd2d6-fee7-5cea-91a9-6c79bc0aff82', null),
  ('d7aaf944-e16f-592f-b63a-99aa4a51fcd6', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('60de0487-fe8b-544d-85bc-0e838ff369ac', '4fec1009-6282-5824-a12a-8dfa3cced5fb', null),
  ('3e70c0a6-aa4f-589d-a90b-14f0f362a364', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null),
  ('62d2b33c-2160-59cc-9dfb-1a230bf29621', '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', null),
  ('e8cab21d-c496-5fbe-80ba-81bc9084b1ad', '2792f084-f447-5e80-8cd2-36ce6da429fd', null),
  ('fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', '50d637b6-9053-5cb3-a50a-3c1935db615a', null),
  ('ffea5f45-3aa1-51f9-bc14-51f532b77471', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', null),
  ('ebee5da3-9a36-5b31-8d63-a2735cb95871', '00e2e587-1b15-5077-b45d-570681a1067a', null),
  ('e8044a15-d387-5f17-8fbe-d1a8975a67b1', '4ea45242-7d77-5c68-9069-143befb4fb42', null),
  ('97c5a256-da7a-50bf-8cc8-bd5afa794d22', '3b5e2866-3449-5a55-b07f-f9d06f555266', null),
  ('2a65d185-ebee-5f21-84a2-af8800cc2cca', 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', null),
  ('e1a4962a-1fee-58c7-b2ac-e95873323aa1', '4fec1009-6282-5824-a12a-8dfa3cced5fb', null),
  ('1614392a-2c85-5542-9c37-d1e079d28c24', '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', null);

insert into schedules (id, professional_id, municipality_id, establishment_id, weekday, start_time, end_time, frequency, status, confirmed_at, slots_confirmed_until, notes) values
  ('115ecbca-73b9-5e8d-b885-1a89db2732b3', '5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 1100122, '50d637b6-9053-5cb3-a50a-3c1935db615a', 2, '08:00', '12:00', 'semanal', 'confirmada', now(), null, null),
  ('3d33e334-f72b-56c8-9442-cd26b3ce88c0', '5bb708ad-f29a-5346-afbf-5dc5bb3188d9', 1100122, '50d637b6-9053-5cb3-a50a-3c1935db615a', 4, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('6f203daa-6597-5167-92c8-b6db0531510b', 'c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 1, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('f73b7ff9-18e5-5a1b-bb36-c8455188b562', 'c2d7a51f-f0b1-50a1-95d2-54a2ad40f820', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 3, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('31762d36-673c-5994-80d8-d08474e06e1f', '9f3c342f-0c22-590e-88de-c604476c7c25', 1100023, '3f494fdf-6df7-54f1-9ea7-6aa774de8890', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('5431d3e2-3143-5932-9653-3f4d63f3c7f8', '9f3c342f-0c22-590e-88de-c604476c7c25', 1100452, null, 4, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('01130f8e-bff3-5a5f-8798-e7d2800d1436', 'db697e9b-be10-581e-a91b-d681d7e87b14', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 1, '08:00', '17:00', 'semanal', 'confirmada', now(), current_date + 14, null),
  ('c593a1ea-518f-5b2f-8e19-d02a081d99ce', 'db697e9b-be10-581e-a91b-d681d7e87b14', 1100155, null, 3, '08:00', '12:00', 'semanal', 'confirmada', now(), null, 'Atendimento itinerante (demonstrativo)'),
  ('c8a19a81-7446-599a-8741-2fb0e62f7d0a', 'db697e9b-be10-581e-a91b-d681d7e87b14', 1100023, null, 5, '13:00', '18:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('813f3d02-1ec3-5d51-bf24-30bd8b58394d', 'a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 2, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('93d6b41b-f385-5c1d-88e6-09e3f2d26e61', 'a56c68f0-eef1-5f3a-a9df-d3f5dc4e5729', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 4, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('659e73db-a4ee-5a19-a420-8d3b2e61627d', '606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 1100304, 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('91a1953d-820d-5966-89d0-da96bd4c7366', '606aa0a6-cfe9-5f27-b8c2-a4c80a7cd3cb', 1100064, null, 4, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('d02874f4-5d41-5cff-90ae-42aa58ce97bb', '8acaa013-18a4-5048-bbf1-c21f0ece96f1', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 1, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('4d9c0e60-034b-5b5f-a841-842c67a3b1ca', '8acaa013-18a4-5048-bbf1-c21f0ece96f1', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 3, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('41f2148d-4d96-50ea-8b06-a5956df6df77', '21270d08-3ffe-5ec6-a297-1e6312600524', 1100049, '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('78661a3f-09cf-5565-94f0-0f1f7f46ab00', '21270d08-3ffe-5ec6-a297-1e6312600524', 1100189, null, 5, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('5ac98229-2b9e-5071-a7f1-dcc0cb9e7aa5', '0f04e6d4-fa77-56da-801a-1a6d30518e9a', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('82ee9567-d86f-593b-8ca4-70d003003b79', 'dcf78c84-c28b-59a6-8db4-b87261c6b003', 1100122, '4fec1009-6282-5824-a12a-8dfa3cced5fb', 5, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('9ac91e64-5fd4-5a5a-bbd5-db95c1c05b07', 'ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 1, '07:00', '13:00', 'semanal', 'informada', null, null, null),
  ('5f092bad-c53a-5bed-a964-899a0bf94e96', 'ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 2, '07:00', '13:00', 'semanal', 'informada', null, null, null),
  ('ec7e5024-160c-5d10-84c3-0cc289915189', 'ac0b47c5-cb9b-5fc8-a3ff-4d7a16d62ba7', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 3, '07:00', '13:00', 'semanal', 'informada', null, null, null),
  ('50b2ebf0-fc11-5966-a35e-9a36c376e1b3', '2319361c-7d47-52d2-b6f9-1487a6efa553', 1100049, '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 1, '07:00', '13:00', 'semanal', 'informada', null, null, null),
  ('93b0bb46-4ff2-5f58-8920-db6f31be5a56', '2319361c-7d47-52d2-b6f9-1487a6efa553', 1100049, '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 4, '07:00', '13:00', 'semanal', 'informada', null, null, null),
  ('75fb3cc7-d945-5c8b-b37d-a7b3c925ded3', '873df6be-8cba-5efb-bc60-3c806b23d3dc', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 4, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('df728605-daf3-5433-aded-49e44565ef5e', 'cc8e6167-2a92-511c-9188-fb05028cc0ea', 1100049, '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 2, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('d1cd44ef-183e-507c-a995-b07db93242fb', '00f04054-e9df-56e8-ba48-f1e297a96458', 1100122, '50d637b6-9053-5cb3-a50a-3c1935db615a', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('c53f8583-dcb1-5200-b29a-537ed5322763', '00f04054-e9df-56e8-ba48-f1e297a96458', 1100114, null, 3, '08:00', '12:00', 'semanal', 'confirmada', now(), null, 'Atendimento itinerante (demonstrativo)'),
  ('86a17471-9413-5312-993d-b683e004191a', 'e1f06b35-485f-5c03-9959-478089d84df3', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 2, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('d6f6915e-946e-559d-808d-aea2b5945665', 'e1f06b35-485f-5c03-9959-478089d84df3', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 5, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('47f040dc-c51b-5067-acf3-c06ded737c3f', 'a1678ca6-0e90-519a-807f-3a10d3b71f9e', 1100023, '3f494fdf-6df7-54f1-9ea7-6aa774de8890', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('9e996e16-4283-57da-8d4e-b6d16efe78cf', 'a1678ca6-0e90-519a-807f-3a10d3b71f9e', 1100130, null, 5, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('73c0a809-1e76-5e2a-bbea-dc1f07c4c22a', 'be872e33-7bd2-5ea8-86c0-515357217e41', 1100288, 'cdcbed65-d693-5eef-b105-38cfdde4e814', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('a7a41124-6286-5ac9-9149-840079ec73ec', 'be872e33-7bd2-5ea8-86c0-515357217e41', 1100015, null, 2, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('1403843c-7a08-5518-a430-8edf2fcfac47', '10c4d4af-bae0-530b-b588-4997f5b209a6', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('6680b55e-a840-573b-a42a-2ffe9329b741', '9de134b6-62ca-5bf8-ba68-5bd9644618f5', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 1, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('206f39f8-58f2-56fc-a28d-a6aee45755fd', '9de134b6-62ca-5bf8-ba68-5bd9644618f5', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 2, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('036a3bb5-e313-52b9-aedc-16b0d1ec6511', '9de134b6-62ca-5bf8-ba68-5bd9644618f5', 1101609, null, 4, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('3263abd2-c6fe-583a-885d-5523c729021f', '70c1956b-c367-5d76-aa5f-af574d854fca', 1100304, 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 1, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('74cfd8f8-5829-5ecb-86eb-685c1b668cbd', '70c1956b-c367-5d76-aa5f-af574d854fca', 1100304, 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 3, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('d210333a-97c7-518b-b7c9-16954b30bff8', 'ec35b296-454b-55d1-a443-2da1897b98e6', 1100106, '4ea45242-7d77-5c68-9069-143befb4fb42', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('87170f7e-0023-5e66-b386-7794e39dce64', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 1, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('974c28dc-7e9f-5d0a-a9ff-f0aa180c447b', 'ffb8e426-672d-5a5d-bad3-937f442afbfb', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 4, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('9c4ca68d-3c5f-5543-9152-851cb6e4390c', 'a36bc1c0-b054-5afe-bff0-a16789c443a9', 1100122, '4fec1009-6282-5824-a12a-8dfa3cced5fb', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('8ea768cc-9e81-51b6-8548-280251c5d812', '3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 2, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('07e03acc-b46a-5053-9c9a-8a0afc634174', '3c8dc709-b1f1-5e3d-bb83-4cf9006decc9', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 5, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('1cd58411-73bc-5aae-bb5c-0080a311b7c1', 'ff9c7f38-aa38-5a1b-850b-425459e1f9be', 1100023, '3f494fdf-6df7-54f1-9ea7-6aa774de8890', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('ab8b4493-fe0f-5f57-9f35-c0888355706b', '8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 1, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('229e20e6-db2a-54e6-8472-0c3cafcb822e', '8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 3, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('8f34c387-3405-58e3-a83d-8ba0f30b7108', '8d759db9-14a7-5f5d-b23f-7b67f3fd2872', 1101609, null, 2, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('9bbac585-3bd4-588c-af0b-ede4b7f8f814', 'ac339bb9-f602-5b5f-9cb7-c8ad20c5381f', 1100304, 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('53f5482e-0377-575a-b1d9-ee4e9f706b40', '766ef41f-a7a5-55fc-bb97-658e85c4503f', 1100106, '4ea45242-7d77-5c68-9069-143befb4fb42', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('e9897b13-a175-5515-8650-f61c462a636a', '766ef41f-a7a5-55fc-bb97-658e85c4503f', 1100338, null, 4, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('56c94f30-41cf-5f0c-8041-980041dc0590', 'f34c8f86-1973-5881-8649-a712ac24e1c8', 1100122, '50d637b6-9053-5cb3-a50a-3c1935db615a', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('3d56276c-54d1-57e0-910f-8f897eeb709a', '79c67eef-7df2-58d5-92df-c3fae6847570', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 1, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('5ddc4e3a-20bd-5f35-ad53-8d7d6fe0fb5e', 'e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 1100122, '4fec1009-6282-5824-a12a-8dfa3cced5fb', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('842acf33-43fd-579a-be98-d66b3c50cfbf', 'e04f9c75-4ce5-53b8-bd63-59cc47866ca0', 1100114, null, 5, '08:00', '12:00', 'semanal', 'desatualizada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('8b1c7329-faa1-5244-b3a9-4350ebc184aa', '05b07b8b-b2bc-5431-9bc7-0d8aae71891f', 1100304, 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('ed74c582-84a1-5cb4-bd3c-676d58a68903', '3bc26c4a-cf25-580a-9573-6407e6a9eebd', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 2, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('19ae14d7-dc8d-5618-bec5-0f183c94e843', '3bc26c4a-cf25-580a-9573-6407e6a9eebd', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 4, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('29a57673-d36b-520c-a065-a0336b5e5b0a', '09f81c57-ee60-5f5a-862c-8634a0184d90', 1100049, '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('a921bf97-2bc9-5fb3-b360-ba8cab28160a', '09f81c57-ee60-5f5a-862c-8634a0184d90', 1100288, null, 3, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('3a061abe-59cd-5e14-9853-6ab88570d018', '7d0b6107-40d2-5e59-8c83-66fdb69a0d66', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 5, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('e46591e4-85b9-5b59-a07f-ce5d9d5c1c87', '10bda725-fb57-5df8-a3e5-920ae269c001', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 1, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('e6ade35c-9fee-58d2-8f31-ac241106763b', '10bda725-fb57-5df8-a3e5-920ae269c001', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 3, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('c1ec2f33-c246-5792-b354-39374872d0d7', '77716602-b9a7-51e2-b876-f21677711d67', 1100122, '50d637b6-9053-5cb3-a50a-3c1935db615a', 4, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('1398cfb1-3cc0-5da2-b10e-e65d8b22abc4', 'eab5cb46-bcbc-5cb8-8058-48ef93ba765d', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 1, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('0d692ac7-f955-5d2b-af98-a88d58552399', 'eab5cb46-bcbc-5cb8-8058-48ef93ba765d', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 3, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('4f1f5de6-c80b-5c5b-bf15-b9a64bf8981c', '02eccae4-5eb2-54fb-b7fa-50075fd5b200', 1100023, '3f494fdf-6df7-54f1-9ea7-6aa774de8890', 2, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('80af2716-a5fd-5371-8726-ef4abbfdc13e', '02eccae4-5eb2-54fb-b7fa-50075fd5b200', 1100023, '3f494fdf-6df7-54f1-9ea7-6aa774de8890', 4, '08:00', '18:00', 'semanal', 'informada', null, null, null),
  ('e4095c39-9df2-5e7e-bfb9-a92ec06de895', '7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('6f526565-fe79-533e-a255-ce6cf56018e7', '7bcfd673-cbb7-5911-b195-a63a4eeaa3cc', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 4, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('7f59a4c2-217a-57b5-b1b8-bc716c833856', 'ea510603-12a3-5175-9460-a2a37ff9fc64', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('90ac89a9-940c-5223-9c8a-5400a8f92bba', '76ee39e7-18b5-5805-a282-8d59ceff4c92', 1100452, '9d8cd2d6-fee7-5cea-91a9-6c79bc0aff82', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('d07aa9a2-d807-5b71-b64c-e9b7510de834', 'd7aaf944-e16f-592f-b63a-99aa4a51fcd6', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 2, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('f701a7f4-5988-5912-aff3-16f614e9d394', 'd7aaf944-e16f-592f-b63a-99aa4a51fcd6', 1100023, null, 4, '14:00', '18:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('fb8f7673-0cde-5d3c-ab4a-ae94f232a16f', '60de0487-fe8b-544d-85bc-0e838ff369ac', 1100122, '4fec1009-6282-5824-a12a-8dfa3cced5fb', 3, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('bf532bc6-29bb-5176-97e1-da0f4173d4d7', '3e70c0a6-aa4f-589d-a90b-14f0f362a364', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 3, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('58173a9e-6e1d-5155-b43a-cd9e26e83e0f', '62d2b33c-2160-59cc-9dfb-1a230bf29621', 1100049, '2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', 4, '08:00', '12:00', 'semanal', 'informada', null, null, null),
  ('c40c6741-9869-560c-a760-a5f677000365', 'e8cab21d-c496-5fbe-80ba-81bc9084b1ad', 1100205, '2792f084-f447-5e80-8cd2-36ce6da429fd', 1, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('221db84b-c73b-5439-8fd4-ee45872af09a', 'fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 1100122, '50d637b6-9053-5cb3-a50a-3c1935db615a', 2, '14:00', '18:00', 'semanal', 'informada', null, null, null),
  ('99e86c1d-c776-5aea-b5ce-ac4ceb926f9f', 'fa0d2dcf-973a-5f68-8ff8-27d8ca5b2211', 1100155, null, 5, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('fbf93985-5722-5409-a238-d722f1395f47', 'ffea5f45-3aa1-51f9-bc14-51f532b77471', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('4bfeb037-1435-5ebe-9a92-27783da14311', 'ffea5f45-3aa1-51f9-bc14-51f532b77471', 1100114, 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 2, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('8a0b5e8e-bf24-57bf-9b41-84185dad1c10', 'ffea5f45-3aa1-51f9-bc14-51f532b77471', 1101005, null, 5, '08:00', '12:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('9b562afb-7763-5bae-8fdb-27406991298f', 'ebee5da3-9a36-5b31-8d63-a2735cb95871', 1100155, '00e2e587-1b15-5077-b45d-570681a1067a', 1, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('d2fdaf82-789c-51e7-87ee-86d2bdaea0d6', 'ebee5da3-9a36-5b31-8d63-a2735cb95871', 1100155, '00e2e587-1b15-5077-b45d-570681a1067a', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('0b6c8ce8-1575-57ba-845d-03727ff729c6', 'e8044a15-d387-5f17-8fbe-d1a8975a67b1', 1100106, '4ea45242-7d77-5c68-9069-143befb4fb42', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('3e971bc9-08e7-54ce-8f46-ff46f19d988e', 'f2b41b43-8fae-5286-b377-a259c7fe50ea', 1100130, null, 1, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('aac3f414-9b52-53ba-8a49-c32d36ebd8a3', 'f2b41b43-8fae-5286-b377-a259c7fe50ea', 1100130, null, 3, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('d8f77585-3b75-52f6-ba79-ba96ca7d125a', '769dcfa4-e241-57a7-ab5a-8d5fedd87c91', 1100254, null, 2, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('489b9e7b-cdc3-5755-b81d-64ba69c35bf9', '769dcfa4-e241-57a7-ab5a-8d5fedd87c91', 1100254, null, 4, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('ec8d30c7-2151-58d8-8504-1fd198da3ab6', '162e135a-67e5-51c2-b8d3-8ae3ec09cd21', 1100080, null, 1, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('737e3119-4d04-5a39-8bf5-7a2144743e46', 'bc13bd69-3105-5a55-b2e1-b3b49863505a', 1100338, null, 2, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('e1bf8667-5851-527c-b257-bbfb623367ed', 'bc13bd69-3105-5a55-b2e1-b3b49863505a', 1100338, null, 4, '07:00', '16:00', 'semanal', 'informada', null, null, 'Atendimento itinerante (demonstrativo)'),
  ('45a67522-0efa-5d93-bcf9-3f5c36564c4c', '97c5a256-da7a-50bf-8cc8-bd5afa794d22', 1100114, '3b5e2866-3449-5a55-b07f-f9d06f555266', 1, '07:00', '19:00', 'semanal', 'informada', null, null, null),
  ('28b67da8-842d-5ad4-bdd1-3fd34299fb2c', '97c5a256-da7a-50bf-8cc8-bd5afa794d22', 1100114, '3b5e2866-3449-5a55-b07f-f9d06f555266', 3, '07:00', '19:00', 'semanal', 'informada', null, null, null),
  ('80dce671-d25f-51af-8029-59fea1eb7837', '97c5a256-da7a-50bf-8cc8-bd5afa794d22', 1100114, '3b5e2866-3449-5a55-b07f-f9d06f555266', 5, '07:00', '19:00', 'semanal', 'informada', null, null, null),
  ('154e9863-1cd3-55d1-a89d-cfe934a93513', '2a65d185-ebee-5f21-84a2-af8800cc2cca', 1100304, 'be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', 2, '07:00', '19:00', 'semanal', 'informada', null, null, null),
  ('97335ac1-0116-59ab-a4af-53bae15d4dd6', 'e1a4962a-1fee-58c7-b2ac-e95873323aa1', 1100122, '4fec1009-6282-5824-a12a-8dfa3cced5fb', 3, '08:00', '17:00', 'semanal', 'informada', null, null, null),
  ('63406276-2685-5b2d-8440-0b889df1d682', '1614392a-2c85-5542-9c37-d1e079d28c24', 1100205, '6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', 4, '08:00', '17:00', 'semanal', 'informada', null, null, null);

insert into establishment_specialties (establishment_id, specialty_id) values ('50d637b6-9053-5cb3-a50a-3c1935db615a', (select id from specialties where slug = 'neurologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('50d637b6-9053-5cb3-a50a-3c1935db615a', (select id from specialties where slug = 'otorrinolaringologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('50d637b6-9053-5cb3-a50a-3c1935db615a', (select id from specialties where slug = 'urologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('50d637b6-9053-5cb3-a50a-3c1935db615a', (select id from specialties where slug = 'psiquiatria')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('50d637b6-9053-5cb3-a50a-3c1935db615a', (select id from specialties where slug = 'mastologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'neurologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'neurocirurgia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'pneumologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'ortopedia-e-traumatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'psiquiatria')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'nefrologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2792f084-f447-5e80-8cd2-36ce6da429fd', (select id from specialties where slug = 'mastologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('3f494fdf-6df7-54f1-9ea7-6aa774de8890', (select id from specialties where slug = 'neurologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('3f494fdf-6df7-54f1-9ea7-6aa774de8890', (select id from specialties where slug = 'oftalmologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('3f494fdf-6df7-54f1-9ea7-6aa774de8890', (select id from specialties where slug = 'pneumologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('3f494fdf-6df7-54f1-9ea7-6aa774de8890', (select id from specialties where slug = 'psicologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'cardiologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'odontologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'ginecologia-e-obstetricia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'psicologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'pediatria')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('d5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'clinica-medica')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'cardiologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'endocrinologia-e-metabologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'cirurgia-plastica')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'otorrinolaringologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'oftalmologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'gastroenterologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'hepatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'urologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'dermatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'pediatria')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'reumatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('6192bf48-e11e-5b12-a9c6-3fbdcc3599e4', (select id from specialties where slug = 'fonoaudiologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', (select id from specialties where slug = 'cardiologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', (select id from specialties where slug = 'odontologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', (select id from specialties where slug = 'ginecologia-e-obstetricia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', (select id from specialties where slug = 'ortopedia-e-traumatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('be2e9571-b7b9-5c27-8ab8-4267cc42bbf2', (select id from specialties where slug = 'fisioterapia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', (select id from specialties where slug = 'endocrinologia-e-metabologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', (select id from specialties where slug = 'radiologia-e-diagnostico-por-imagem')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', (select id from specialties where slug = 'neurocirurgia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', (select id from specialties where slug = 'dermatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('2a3df0e8-0dad-5529-b9e3-89ed22ec7e1d', (select id from specialties where slug = 'reumatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4fec1009-6282-5824-a12a-8dfa3cced5fb', (select id from specialties where slug = 'cirurgia-plastica')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4fec1009-6282-5824-a12a-8dfa3cced5fb', (select id from specialties where slug = 'gastroenterologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4fec1009-6282-5824-a12a-8dfa3cced5fb', (select id from specialties where slug = 'ortopedia-e-traumatologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4fec1009-6282-5824-a12a-8dfa3cced5fb', (select id from specialties where slug = 'nefrologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4fec1009-6282-5824-a12a-8dfa3cced5fb', (select id from specialties where slug = 'nutricao')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('cdcbed65-d693-5eef-b105-38cfdde4e814', (select id from specialties where slug = 'oftalmologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4ea45242-7d77-5c68-9069-143befb4fb42', (select id from specialties where slug = 'odontologia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4ea45242-7d77-5c68-9069-143befb4fb42', (select id from specialties where slug = 'ginecologia-e-obstetricia')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('4ea45242-7d77-5c68-9069-143befb4fb42', (select id from specialties where slug = 'clinica-medica')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('9d8cd2d6-fee7-5cea-91a9-6c79bc0aff82', (select id from specialties where slug = 'pediatria')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('00e2e587-1b15-5077-b45d-570681a1067a', (select id from specialties where slug = 'clinica-medica')) on conflict do nothing;

insert into establishment_specialties (establishment_id, specialty_id) values ('3b5e2866-3449-5a55-b07f-f9d06f555266', (select id from specialties where slug = 'fisioterapia')) on conflict do nothing;

insert into professionals (id, full_name, display_name, category, council, council_number, council_uf, phone, whatsapp, email,
  data_origin, verification_status, is_published, consent_publication_at)
values ('a2d78eda-c510-5fbc-8994-6d3f5b1b9887', 'Vitor Hugo Lins', 'Dr. Vitor Hugo Lins', 'medico', 'CRM', 'DEMO-0900', 'RO', '69000000900',
  '69000000900', 'vitor.hugo.lins@exemplo.invalid', 'demonstrativo', 'pendente', false, now());

insert into professional_credentials (id, professional_id, kind, title, registry_number, registry_uf, specialty_id)
values ('ff87d4eb-2d05-57c4-8695-7a602a7b2a96', 'a2d78eda-c510-5fbc-8994-6d3f5b1b9887', 'rqe', 'RQE em neurologia', 'DEMO-R09000', 'RO', (select id from specialties where slug = 'neurologia'));

insert into professional_specialties (professional_id, specialty_id, rqe_credential_id, is_primary) values ('a2d78eda-c510-5fbc-8994-6d3f5b1b9887', (select id from specialties where slug = 'neurologia'), 'ff87d4eb-2d05-57c4-8695-7a602a7b2a96', true);

insert into professional_municipalities (professional_id, municipality_id) values ('a2d78eda-c510-5fbc-8994-6d3f5b1b9887', 1100114);

insert into professional_modalities (professional_id, modality_id) select 'a2d78eda-c510-5fbc-8994-6d3f5b1b9887', id from service_modalities where slug = 'particular';

insert into schedules (id, professional_id, municipality_id, weekday, start_time, end_time, status)
values ('e33e0100-75e8-578d-85d8-c252b5e99bcf', 'a2d78eda-c510-5fbc-8994-6d3f5b1b9887', 1100114, 1, '08:00', '12:00', 'informada');

insert into schedules (id, professional_id, municipality_id, weekday, start_time, end_time, status)
values ('b081fdb3-48fd-5436-8d19-97c6ff46eb11', 'a2d78eda-c510-5fbc-8994-6d3f5b1b9887', 1100114, 3, '14:00', '18:00', 'informada');

insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, created_at)
values ('novo_profissional', 'a2d78eda-c510-5fbc-8994-6d3f5b1b9887', '{"full_name":"Vitor Hugo Lins","category":"medico","specialties":["neurologia"],"municipality":"Jaru","demo":true}'::jsonb,
  'Vitor Hugo Lins', 'vitor.hugo.lins@exemplo.invalid', now() - interval '1 days');

insert into professionals (id, full_name, display_name, category, council, council_number, council_uf, phone, whatsapp, email,
  data_origin, verification_status, is_published, consent_publication_at)
values ('6c8afad4-3363-5853-9581-d0d68ebc1e7b', 'Marina Azevedo', 'Dra. Marina Azevedo', 'medico', 'CRM', 'DEMO-0901', 'RO', '69000000901',
  '69000000901', 'marina.azevedo@exemplo.invalid', 'demonstrativo', 'pendente', false, now());

insert into professional_credentials (id, professional_id, kind, title, registry_number, registry_uf, specialty_id)
values ('93a48c32-aa0c-5892-a8b6-cc4c68aee473', '6c8afad4-3363-5853-9581-d0d68ebc1e7b', 'rqe', 'RQE em pediatria', 'DEMO-R09010', 'RO', (select id from specialties where slug = 'pediatria'));

insert into professional_specialties (professional_id, specialty_id, rqe_credential_id, is_primary) values ('6c8afad4-3363-5853-9581-d0d68ebc1e7b', (select id from specialties where slug = 'pediatria'), '93a48c32-aa0c-5892-a8b6-cc4c68aee473', true);

insert into professional_municipalities (professional_id, municipality_id) values ('6c8afad4-3363-5853-9581-d0d68ebc1e7b', 1100056);

insert into professional_modalities (professional_id, modality_id) select '6c8afad4-3363-5853-9581-d0d68ebc1e7b', id from service_modalities where slug = 'sus';

insert into professional_modalities (professional_id, modality_id) select '6c8afad4-3363-5853-9581-d0d68ebc1e7b', id from service_modalities where slug = 'particular';

insert into schedules (id, professional_id, municipality_id, weekday, start_time, end_time, status)
values ('2c6d6783-e255-55a6-8842-921b8ae3faa3', '6c8afad4-3363-5853-9581-d0d68ebc1e7b', 1100056, 2, '08:00', '17:00', 'informada');

insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, created_at)
values ('novo_profissional', '6c8afad4-3363-5853-9581-d0d68ebc1e7b', '{"full_name":"Marina Azevedo","category":"medico","specialties":["pediatria"],"municipality":"Cerejeiras","demo":true}'::jsonb,
  'Marina Azevedo', 'marina.azevedo@exemplo.invalid', now() - interval '2 days');

insert into professionals (id, full_name, display_name, category, council, council_number, council_uf, phone, whatsapp, email,
  data_origin, verification_status, is_published, consent_publication_at)
values ('4a24baae-82e6-5f12-aaf1-205deed687e9', 'Renan Duarte', 'Renan Duarte', 'psicologo', 'CRP', 'DEMO-0902', 'RO', '69000000902',
  '69000000902', 'renan.duarte@exemplo.invalid', 'demonstrativo', 'pendente', false, now());

insert into professional_specialties (professional_id, specialty_id, rqe_credential_id, is_primary) values ('4a24baae-82e6-5f12-aaf1-205deed687e9', (select id from specialties where slug = 'psicologia'), null, true);

insert into professional_municipalities (professional_id, municipality_id) values ('4a24baae-82e6-5f12-aaf1-205deed687e9', 1100288);

insert into professional_modalities (professional_id, modality_id) select '4a24baae-82e6-5f12-aaf1-205deed687e9', id from service_modalities where slug = 'particular';

insert into schedules (id, professional_id, municipality_id, weekday, start_time, end_time, status)
values ('55764a1b-3790-524c-92e7-1ea0e91cac6c', '4a24baae-82e6-5f12-aaf1-205deed687e9', 1100288, 5, '08:00', '18:00', 'informada');

insert into change_requests (request_type, entity_id, payload, requester_name, requester_email, created_at)
values ('novo_profissional', '4a24baae-82e6-5f12-aaf1-205deed687e9', '{"full_name":"Renan Duarte","category":"psicologo","specialties":["psicologia"],"municipality":"Rolim de Moura","demo":true}'::jsonb,
  'Renan Duarte', 'renan.duarte@exemplo.invalid', now() - interval '3 days');

insert into establishments (id, name, type_id, municipality_id, address_street, phone, email, opening_hours, description,
  data_origin, verification_status, is_published)
values ('cd3d393e-2d36-5ba5-bcdd-7013298496ab', 'Clínica Demonstrativa Sul', (select id from establishment_types where slug = 'clinica-especializada'),
  1100064, 'Endereço demonstrativo — não é um local real', '69000000199', 'sul@exemplo.invalid',
  'Segunda a sexta (demonstrativo)', 'Cadastro demonstrativo aguardando análise.', 'demonstrativo', 'pendente', false);

insert into change_requests (request_type, entity_id, payload, requester_name, requester_email)
values ('novo_estabelecimento', 'cd3d393e-2d36-5ba5-bcdd-7013298496ab', '{"name": "Clínica Demonstrativa Sul", "demo": true}'::jsonb, 'Responsável demonstrativo', 'sul@exemplo.invalid');

insert into change_requests (request_type, entity_id, payload, requester_name, requester_email)
values ('atualizacao_profissional', 'c2d7a51f-f0b1-50a1-95d2-54a2ad40f820',
  '{"changes": {"phone": "6900000777", "bio": "Atualização demonstrativa de apresentação."}, "message": "Troquei de telefone (demonstrativo).", "demo": true}'::jsonb,
  'Rafael Antunes', 'rafael.antunes@exemplo.invalid');

insert into campaigns (id, title, description, establishment_id, specialty_id, municipality_id, starts_at, ends_at, status,
  is_sponsored, responsible_note, data_origin) values
  ('1871e076-7cac-5ed8-8b04-aebec160436a', 'Mês da saúde ocular', 'Campanha demonstrativa: desconto em consultas oftalmológicas particulares durante o período.',
   '3f494fdf-6df7-54f1-9ea7-6aa774de8890', (select id from specialties where slug = 'oftalmologia'), 1100023, current_date - 3, current_date + 60, 'ativa', true,
   'Responsável técnica: Dra. Camila Duarte — MÉDICA — CRM-RO DEMO-0017 — Oftalmologia, RQE DEMO-R00170 (demonstrativo)', 'demonstrativo'),
  ('8aa7a5c8-efe1-5d46-9714-5988f057f69d', 'Semana da saúde da mulher', 'Campanha demonstrativa: desconto em consulta ginecológica particular.',
   'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', (select id from specialties where slug = 'ginecologia-e-obstetricia'), 1100114, current_date - 1, current_date + 30, 'ativa', true,
   'Responsável técnica: Dra. Natália Pires — MÉDICA — CRM-RO DEMO-0027 — Ginecologia e obstetrícia, RQE DEMO-R00270 (demonstrativo)', 'demonstrativo');

insert into coupons (code, campaign_id, establishment_id, service_description, discount_type, discount_value, rules,
  valid_from, valid_until, max_uses, data_origin) values
  ('VISAO-DEMO10', '1871e076-7cac-5ed8-8b04-aebec160436a', '3f494fdf-6df7-54f1-9ea7-6aa774de8890', 'Consulta oftalmológica particular', 'percentual', 10,
   'Cupom demonstrativo. Desconto simples, sem vínculo a outros produtos ou serviços (Res. CFM 2.336/2023, art. 9º, VIII).',
   current_date - 3, current_date + 60, 100, 'demonstrativo'),
  ('MULHER-DEMO', '8aa7a5c8-efe1-5d46-9714-5988f057f69d', 'd5e5a5b1-c39d-58e2-92fc-30018cdbb9fb', 'Consulta ginecológica particular', 'valor_fixo', 30,
   'Cupom demonstrativo. Desconto simples, sem vínculo a outros produtos ou serviços.', current_date - 1, current_date + 30, 50, 'demonstrativo');

insert into advertisements (title, body, advertiser_name, placement, target_url, municipality_id, starts_at, ends_at,
  responsible_note, data_origin) values
  ('Clínica Demonstrativa Centro', 'Espaço publicitário demonstrativo. Anúncios são sempre identificados e não alteram a ordem dos resultados.',
   'Clínica Demonstrativa Centro', 'home_destaque', null, 1100205, current_date - 1, current_date + 90,
   'Diretor técnico: Dr. Marcos Vieira — MÉDICO — CRM-RO DEMO-0005 (demonstrativo)', 'demonstrativo'),
  ('Centro de Reabilitação Demonstrativo Jaru', 'Espaço publicitário demonstrativo nos resultados de busca.',
   'Centro de Reabilitação Demonstrativo Jaru', 'resultados_lateral', null, 1100114, current_date - 1, current_date + 90,
   'Responsável técnica: Carla Monteiro — CREFITO DEMO-0057 (demonstrativo)', 'demonstrativo'),
  ('Consultório Demonstrativo Jaru', 'Espaço publicitário demonstrativo acima da lista. A lista continua ordenada só por distância.',
   'Consultório Demonstrativo Jaru', 'resultados_topo', null, 1100114, current_date - 1, current_date + 90,
   'Responsável técnica: Dra. Natália Pires — MÉDICA — CRM-RO DEMO-0027 — Ginecologia e obstetrícia, RQE DEMO-R00270 (demonstrativo)', 'demonstrativo'),
  ('Clínica Demonstrativa Centro', 'Espaço publicitário demonstrativo em páginas de perfil. Não indica relação com o perfil exibido.',
   'Clínica Demonstrativa Centro', 'perfil', null, 1100205, current_date - 1, current_date + 90,
   'Diretor técnico: Dr. Marcos Vieira — MÉDICO — CRM-RO DEMO-0005 (demonstrativo)', 'demonstrativo');

commit;
