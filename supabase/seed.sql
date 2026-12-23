-- 7 Pilot Şehir Seed Verisi (Kırşehir, Erzincan, İstanbul, Ankara, Manisa, Kocaeli, Hakkari)

insert into public.cities (slug, name, plate_code, tagline, universities)
values
  (
    'kirsehir',
    'Kırşehir',
    '40',
    'Merkez ve Bağbaşı çevresinde öğrenci evi ve oda',
    array['Kırşehir Ahi Evran Üniversitesi']
  ),
  (
    'erzincan',
    'Erzincan',
    '24',
    'Yalnızbağ ve Merkez kampüs çevresi barınma ve iş fırsatları',
    array['Erzincan Binali Yıldırım Üniversitesi']
  ),
  (
    'istanbul',
    'İstanbul',
    '34',
    'Avrupa ve Anadolu yakasında kampüse yakın ev, yurt ve part-time işler',
    array[
      'İstanbul Teknik Üniversitesi',
      'İstanbul Üniversitesi',
      'Boğaziçi Üniversitesi',
      'Yıldız Teknik Üniversitesi',
      'Marmara Üniversitesi'
    ]
  ),
  (
    'ankara',
    'Ankara',
    '06',
    'Çankaya, Bahçelievler, Cebeci ve kampüs hatlarında öğrenci ilanları',
    array[
      'Orta Doğu Teknik Üniversitesi',
      'Hacettepe Üniversitesi',
      'Ankara Üniversitesi',
      'Gazi Üniversitesi'
    ]
  ),
  (
    'manisa',
    'Manisa',
    '45',
    'Muradiye ve Yunusemre çevresinde öğrenci dostu seçenekler',
    array['Manisa Celal Bayar Üniversitesi']
  ),
  (
    'kocaeli',
    'Kocaeli',
    '41',
    'Umuttepe, İzmit merkez ve Gebze hattında barınma ve çalışma imkanları',
    array['Kocaeli Üniversitesi', 'Gebze Teknik Üniversitesi']
  ),
  (
    'hakkari',
    'Hakkari',
    '30',
    'Zeynel Bey yerleşkesi ve şehir merkezinde güvenli barınma ve işler',
    array['Hakkari Üniversitesi']
  )
on conflict (slug) do update set
  name = excluded.name,
  plate_code = excluded.plate_code,
  tagline = excluded.tagline,
  universities = excluded.universities;
