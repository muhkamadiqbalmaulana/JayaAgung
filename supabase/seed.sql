-- Data awal selaras dengan desain referensi (foto ada di /public/images)
insert into kategori (nama, slug, urutan) values
  ('Sofa & Kursi', 'sofa-kursi', 1),
  ('Meja', 'meja', 2),
  ('Lemari', 'lemari', 3),
  ('Rak & Penyimpanan', 'rak-penyimpanan', 4),
  ('Tempat Tidur', 'tempat-tidur', 5)
on conflict (slug) do nothing;

with k as (select id, slug from kategori)
insert into produk (kode, slug, nama, kategori_id, deskripsi, ukuran_p, ukuran_l, ukuran_t, terlaris, unggulan)
select v.kode, v.slug, v.nama, k.id, v.deskripsi, v.p, v.l, v.t, v.terlaris, v.unggulan
from (values
  ('KJ-001','kursi-minimalis-jati','Kursi Minimalis Jati','sofa-kursi','Kursi jati dengan desain minimalis, nyaman untuk ruang makan maupun ruang kerja. Sambungan kokoh dan finishing halus.',45,50,88,true,true),
  ('MJ-002','meja-tamu-jati','Meja Tamu Jati','meja','Meja tamu kayu jati solid dengan serat alami yang hangat. Cocok untuk ruang keluarga.',120,60,45,true,true),
  ('LP-003','lemari-pakaian-jati','Lemari Pakaian Jati','lemari','Lemari pakaian dua pintu dari kayu jati pilihan. Ruang luas dengan panel pintu berukir halus.',100,50,200,true,true),
  ('MJ-004','meja-makan-jati','Meja Makan Jati','meja','Meja makan jati kokoh untuk keluarga. Permukaan rata, tepi halus, tahan pemakaian harian.',160,80,75,true,true),
  ('SF-005','sofa-jati-3-dudukan','Sofa Jati 3 Dudukan','sofa-kursi','Sofa rangka jati dengan bantalan lembut. Rangka kuat, awet bertahun-tahun.',200,85,80,false,false),
  ('RK-006','rak-penyimpanan-jati','Rak Penyimpanan Jati','rak-penyimpanan','Rak serbaguna dari kayu jati untuk ruang tamu atau ruang kerja.',120,35,80,false,false),
  ('TT-007','tempat-tidur-jati','Tempat Tidur Jati','tempat-tidur','Tempat tidur rangka jati dengan kepala ranjang sederhana dan kokoh.',200,160,90,false,false),
  ('KJ-008','kursi-santai-jati','Kursi Santai Jati','sofa-kursi','Kursi santai berlengan dengan dudukan empuk, pas untuk sudut baca.',70,75,80,false,false)
) as v(kode, slug, nama, kat, deskripsi, p, l, t, terlaris, unggulan)
join k on k.slug = v.kat
on conflict (kode) do nothing;

insert into produk_gambar (produk_id, url, alt, urutan)
select p.id, v.url, p.nama, 0
from produk p
join (values
  ('KJ-001','/images/p-kursi.jpg'),
  ('MJ-002','/images/p-meja-tamu.jpg'),
  ('LP-003','/images/p-lemari.jpg'),
  ('MJ-004','/images/p-meja-makan.jpg'),
  ('SF-005','/images/kat-sofa.jpg'),
  ('RK-006','/images/kat-rak.jpg'),
  ('TT-007','/images/kat-tidur.jpg'),
  ('KJ-008','/images/p-kursi-santai.jpg')
) as v(kode, url) on v.kode = p.kode
where not exists (select 1 from produk_gambar g where g.produk_id = p.id);
