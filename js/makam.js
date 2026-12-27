// =====================================================
// MAKAM (10 basit makam) + GÖÇÜRME motoru
// Kaynak: TDV İslâm Ansiklopedisi maddeleri, MEB müzik okulları programı
// =====================================================
'use strict';

const MAKAM_HAM = [
  { id: 'cargah',   ad: 'Çargâh',          alt: ['b-cargah', 'Çargâh'], ust: ['d-cargah', 'Gerdâniye'], karar: 'Çargâh', guclu: 'Gerdâniye', yeden: 'Bûselik',     donanim: [],
    not: 'Bu dizi, sistemin temel dizisi olarak kullanılır; işaret almadığı için öğrenmeye de kolay bir başlangıçtır. Tek başına bestelenmiş eseri azdır. Eski eserlerdeki Çargâh başka bir makamdır: Zirgüleli Hicaz dizisinin Çargâh perdesindeki halidir.' },
  { id: 'rast',     ad: 'Rast',            alt: ['b-rast', 'Rast'],     ust: ['d-rast', 'Neva'],        karar: 'Rast',   guclu: 'Neva',      yeden: 'Irak',        donanim: ['Si4-k', 'Fa5+bk'],
    not: 'İnerken Neva’daki Rast dörtlüsünün yerini Bûselik dörtlüsü alır (Evç yerine Acem).' },
  { id: 'ussak',    ad: 'Uşşak',           alt: ['d-ussak', 'Dügâh'],   ust: ['b-buselik', 'Neva'],     karar: 'Dügâh',  guclu: 'Neva',      yeden: 'Rast',        donanim: ['Si4-k'],
    not: 'En belirgin asma kararı Segâh’tadır. Segâh perdesi, özellikle inerken, yazılandan 1–2 koma pest basılır; yazımı değişmez. Rast’ta da kalınır; ezgi kararın altına, Yegâh’taki Rast çeşnisine doğru genişler.' },
  { id: 'kurdi',    ad: 'Kürdi',           alt: ['d-kurdi', 'Dügâh'],   ust: ['b-buselik', 'Neva'],     karar: 'Dügâh',  guclu: 'Neva',      yeden: 'Rast',        donanim: ['Si4-km'],
    not: 'Seyir sırasında Rast’a inilirse Rast’ta Bûselik, yani Nihâvend rengi duyulur; bu sırada Nim Hisar da kullanılabilir. Çargâh’ta da asma karar yapılır.' },
  { id: 'huseyni',  ad: 'Hüseyni',         alt: ['b-huseyni', 'Dügâh'], ust: ['d-ussak', 'Hüseyni'],    karar: 'Dügâh',  guclu: 'Hüseyni',   yeden: 'Rast',        donanim: ['Si4-k', 'Fa5+bk'],
    not: 'İnişlerde Evç yerine Acem kullanılınca Uşşak dörtlüsünün yerini Kürdi dörtlüsü alır.' },
  { id: 'buselik',  ad: 'Bûselik',         alt: ['b-buselik', 'Dügâh'], ust: ['d-hicaz', 'Hüseyni'],    karar: 'Dügâh',  guclu: 'Hüseyni',   yeden: 'Nim Zirgüle', donanim: [],
    ust2: ['d-kurdi', 'Hüseyni'], donanimYazilmaz: true,
    not: 'İkinci dizi: Bûselik beşlisi + Hüseyni’de Kürdi dörtlüsü. Donanıma işaret yazılmaz; değişiklikler nota üzerinde gösterilir.' },
  { id: 'hicaz',    ad: 'Hicaz',           alt: ['d-hicaz', 'Dügâh'],   ust: ['b-rast', 'Neva'],        karar: 'Dügâh',  guclu: 'Neva',      yeden: 'Rast',        donanim: ['Si4-bk', 'Fa5+bk', 'Do5+bk'],
    not: 'Hicaz ailesinin dört makamı seyir sırasında birbirine sık sık geçer. Rast’ta Nikriz çeşnisiyle, Nim Hicaz ve Dik Kürdi’de çeşnisiz asma karar yapılır. Ezgi çıkarken Evç’i, inerken çoğu zaman Acem’i kullanır.' },
  { id: 'humayun',  ad: 'Hümayun',         alt: ['d-hicaz', 'Dügâh'],   ust: ['b-buselik', 'Neva'],     karar: 'Dügâh',  guclu: 'Neva',      yeden: 'Rast',        donanim: ['Si4-bk', 'Do5+bk'],
    not: 'Hicaz’dan farkı Neva’nın üstündedir: burada Rast yerine Bûselik beşlisi bulunur, bu yüzden Acem kullanılır. Neva’da Bûselik ile yarım karar yapılır; Hüseyni’de Uşşak ile kalınırsa Uzzal’a geçilmiş olur.' },
  { id: 'uzzal',    ad: 'Uzzal',           alt: ['b-hicaz', 'Dügâh'],   ust: ['d-ussak', 'Hüseyni'],    karar: 'Dügâh',  guclu: 'Hüseyni',   yeden: 'Rast',        donanim: ['Si4-bk', 'Fa5+bk', 'Do5+bk'],
    not: 'Yarım karar Hüseyni’de, Uşşak çeşnisiyle yapılır. İnerken Evç yerine Acem gelince Hüseyni’de Kürdi dörtlüsü duyulur. Neva’da kalınınca Hicaz ya da Hümayun rengi öne çıkar.' },
  { id: 'zirguleli',ad: 'Zirgüleli Hicaz', alt: ['b-hicaz', 'Dügâh'],   ust: ['d-hicaz', 'Hüseyni'],    karar: 'Dügâh',  guclu: 'Hüseyni',   yeden: 'Nim Zirgüle', donanim: ['Si4-bk', 'Fa5+k', 'Do5+bk', 'Sol5+bk'],
    not: 'Kendi yerinde az kullanılmıştır; Rast’a göçürülmüş hali olan Hicazkâr çok daha yaygındır. Hüseyni’nin üstündeki Hicaz dörtlüsü eserlerde sık sık ailenin diğer makamlarındaki çeşnilerle yer değiştirir.' },
  // 2.5: Neva'da Hicaz çeşnisi olan iki makam (Sûzinâk dizisinin Dügâh'taki parçası Karcığar'dır)
  { id: 'karcigar', ad: 'Karcığar',        alt: ['d-ussak', 'Dügâh'],   ust: ['b-hicaz', 'Neva'],       karar: 'Dügâh',  guclu: 'Neva',      yeden: 'Rast',        donanim: ['Si4-k', 'Mi5-bk', 'Fa5+bk'],
    not: 'Tiz bölgede Muhayyer’de Uşşak dörtlüsü (Tiz Segâh), inerken Kürdi dörtlüsü (Sünbüle) kullanılır. Seyri inici-çıkıcıdır.' },
  { id: 'suzinak',  ad: 'Sûzinâk',         alt: ['b-rast', 'Rast'],     ust: ['d-hicaz', 'Neva'],       karar: 'Rast',   guclu: 'Neva',      yeden: 'Irak',        donanim: ['Si4-k', 'Mi5-bk', 'Fa5+bk'],
    not: 'Rast beşlisinin üstüne Neva’da Hicaz dörtlüsü. Dizinin Dügâh’tan başlayan kısmı Karcığar’ı verir. En belirgin asma kararı Segâh’ta Hüzzam çeşnisiyledir. Yedeni Irak’tır, ama eserlerde karar çoğu zaman yedensiz verilir.' },
  // 3.0: yedi makam (TDV İslâm Ansiklopedisi maddeleri). kes: alt çeşninin son kaç aralığı üst çeşniyle örtüşür.
  { id: 'acemasiran', ad: 'Acemaşiran',  alt: ['b-cargah', 'Acem Aşiran'], ust: ['d-cargah', 'Çargâh'], karar: 'Acem Aşiran', guclu: 'Çargâh', yeden: 'Hüseyni Aşiran', donanim: ['Si4-km'], seyir: 'inici',
    not: 'Acem makamı icra edildikten sonra Çargâh dörtlüsüyle Acem Aşiran’da karar verilir. TDV, Acem ve Dügâh’ı da güçlü olarak sayar. Bazı nazariyat kitaplarında birinci güçlü Acem, ikinci güçlü Çargâh’tır. Meyan geçkisi çoğunlukla Saba’ya yapılır.' },
  { id: 'muhayyer', ad: 'Muhayyer',      alt: ['b-huseyni', 'Dügâh'], ust: ['d-ussak', 'Hüseyni'],  karar: 'Dügâh',  guclu: 'Muhayyer', yeden: 'Rast', donanim: ['Si4-k', 'Fa5+bk'], seyir: 'inici', gucluFarkli: true,
    not: 'Hüseyni makamının inici şekli; dizisi Hüseyni ile aynıdır. Tiz durak Muhayyer çevresinden başlanır, Muhayyer’de yarım karar yapılır (ikinci güçlü Hüseyni).' },
  { id: 'muhayyerkurdi', ad: 'Muhayyerkürdi', alt: ['d-kurdi', 'Dügâh'], ust: ['b-buselik', 'Neva'], karar: 'Dügâh', guclu: 'Muhayyer', yeden: 'Rast', donanim: ['Si4-k', 'Fa5+bk'], seyir: 'inici', gucluFarkli: true, donanimFarkli: true,
    not: 'Önce Muhayyer makamı bütün gerekleriyle icra edilir, sonra Kürdi’ye geçilip Dügâh’ta Kürdi ile karar verilir. Gösterilen dizi kararın (Kürdi) dizisidir; donanım Muhayyer’inki gibi yazılır.' },
  { id: 'acemkurdi', ad: 'Acemkürdi',    alt: ['d-kurdi', 'Dügâh'], ust: ['b-buselik', 'Neva'], karar: 'Dügâh', guclu: 'Acem', yeden: 'Rast', donanim: ['Si4-km'], seyir: 'inici', gucluFarkli: true,
    not: 'Güçlüleri Acem ve Çargâh’tır; bazı kaynaklar ikinci güçlüyü Neva sayar. İnici seyirle Acem bölgesinden inilir; Kürdi nağmeleriyle, çoğu zaman Nim Hisar da kullanılarak Dügâh’ta karar verilir.' },
  { id: 'saba', ad: 'Saba',              alt: ['d-saba', 'Dügâh'], ust: ['d-hicaz', 'Çargâh'], kes: 1, karar: 'Dügâh', guclu: 'Çargâh', yeden: 'Rast', donanim: ['Si4-k', 'Re5-bk'], seyir: 'çıkıcı', donanimFarkli: true,
    not: 'Dügâh’taki Saba dörtlüsü (K S S, eksik dörtlü) Çargâh’taki Hicaz çeşnisiyle iç içedir. Çargâh’ta yarım karar yapılır. Genişletilmemiş bir makamdır; donanıma yalnız Si koma ve Re bakiye bemolü yazılır. İcrada Hicaz perdesi yazılandan biraz dik basılır.' },
  { id: 'segah', ad: 'Segâh',            alt: ['b-segah', 'Segâh'], ust: ['d-ussak', 'Neva'], kes: 2, karar: 'Segâh', guclu: 'Neva', yeden: 'Kürdi', donanim: ['Si4-k', 'Mi5-k', 'Fa5+bk'], seyir: 'çıkıcı', donanimFarkli: true,
    not: 'Segâh’ta Segâh çeşnisi, Neva’da Uşşak; Neva’da yarım karar yapılır. Tek dizili bir makam değildir: Uşşak, Bûselik, Ferahnâk ve Rast çeşnileri de karışır. Evç’te Hicaz dörtlüsü nadirdir, yerine çoğu zaman Acem gelir. Sonunda Segâh’ta genellikle yedenli tam karar verilir.' },
  { id: 'huzzam', ad: 'Hüzzam',          alt: ['b-huzzam', 'Segâh'], ust: ['d-hicaz', 'Neva'], kes: 2, karar: 'Segâh', guclu: 'Neva', yeden: 'Kürdi', donanim: ['Si4-k', 'Mi5-bk', 'Fa5+bk'], seyir: 'inici-çıkıcı',
    not: 'Segâh’taki Hüzzam beşlisi Neva’daki Hicaz dörtlüsüyle iç içedir. Durak ya da güçlü civarından başlanır, Neva’da Hicaz ile yarım karar yapılır, Segâh’ta yedenli tam karar verilir. Pest tarafa genişler. Tek dizili bir makam değildir; Rast’ta Sûzinâk, Dügâh’ta Karcığar da duyulur. İcrada Hisar perdesi yazılandan biraz dik basılır.' },
  // 0.45: dizisi Uşşak ve Hüseyni ile aynı olan üç makam; güçlü ve seyirle ayrılırlar
  { id: 'beyati', ad: 'Beyâtî',          alt: ['d-ussak', 'Dügâh'], ust: ['b-buselik', 'Neva'], karar: 'Dügâh', guclu: 'Neva', yeden: 'Rast', donanim: ['Si4-k'], seyir: 'inici-çıkıcı',
    not: 'Dizisi Uşşak ile aynıdır; ikisini seyir ayırır. Uşşak karar civarından, Beyâtî güçlü Neva çevresinden başlar. Acem perdesi öne çıkar. Ezgi sık sık Karcığar’a uğrar: o sırada Neva’da Hicaz, Çargâh’ta Nikriz duyulur. Sonunda Uşşak çeşnisiyle Dügâh’ta karar verilir.' },
  { id: 'neva', ad: 'Neva',              alt: ['d-ussak', 'Dügâh'], ust: ['b-rast', 'Neva'],    karar: 'Dügâh', guclu: 'Neva', yeden: 'Rast', donanim: ['Si4-k', 'Fa5+bk'], seyir: 'inici-çıkıcı',
    not: 'Sesleri Hüseyni ile aynıdır; farkı güçlüsündedir. Yarım karar Hüseyni’de değil Neva’da, Rast çeşnisiyle yapılır. En belirgin asma kararı Evç’te Segâh çeşnisiyledir. İnerken Evç yerine Acem gelince Neva’da Bûselik duyulur. Neva hem perdenin hem makamın adıdır.' },
  { id: 'tahir', ad: 'Tahir',            alt: ['d-ussak', 'Dügâh'], ust: ['b-rast', 'Neva'],    karar: 'Dügâh', guclu: 'Muhayyer', yeden: 'Rast', donanim: ['Si4-k', 'Fa5+bk'], seyir: 'inici', gucluFarkli: true,
    not: 'Neva makamının inici şeklidir. Tiz durak Muhayyer çevresinden başlar ve Muhayyer’de Uşşak çeşnisiyle yarım karar yapar; ikinci güçlüsü Neva’dır. Muhayyer makamıyla karışmasın diye Hüseyni’de kalmaktan kaçınılır.' },
  // 0.46: adını çeşnisinden alan üç mürekkeb makam; Müstear ve Ferahnâk'ta karardaki dizi gösterilir
  { id: 'nikriz', ad: 'Nikriz',          alt: ['b-nikriz', 'Rast'], ust: ['d-rast', 'Neva'],    karar: 'Rast', guclu: 'Neva', yeden: 'Irak', donanim: ['Si4-bk', 'Fa5+bk', 'Do5+bk'], seyir: 'inici-çıkıcı',
    not: 'Nikriz beşlisi, Hicaz dörtlüsünün altına bir tanini eklenerek kurulur. Bu yüzden sesleri Hicaz ile aynıdır, ama karar Dügâh’ta değil Rast’tadır. Neva’nın üstünde çıkarken Rast, inerken Bûselik duyulur (Evç yerine Acem). Ezgi sık sık Segâh’ta da kalır; o sırada Dik Kürdi ve Nim Hicaz’ın yerini Segâh ve Çargâh alır.' },
  { id: 'mustear', ad: 'Müstear',        alt: ['b-mustear', 'Segâh'], ust: ['d-ussak', 'Neva'], kes: 2, karar: 'Segâh', guclu: 'Neva', yeden: 'Kürdi', donanim: ['Si4-k', 'Mi5-k', 'Fa5+bk'], seyir: 'çıkıcı', donanimFarkli: true,
    not: 'Segâh makamına zaman zaman Müstear beşlisinin karışmasıyla oluşur: o sırada Çargâh yerine Nim Hicaz basılır. Gösterilen dizi bu haldir; ezgi Segâh ile Müstear arasında gidip gelir. Donanım Segâh’ınki gibidir, Nim Hicaz eserin içinde yazılır. Çoğu zaman Segâh çeşnisiyle, yedenli karar verilir.' },
  { id: 'ferahnak', ad: 'Ferahnâk',      alt: ['b-ferahnak', 'Irak'], ust: ['b-rast', 'Dügâh'], kes: 2, karar: 'Irak', guclu: 'Neva', yeden: 'Acem Aşiran', donanim: ['Fa5+bk', 'Do5+bk'], seyir: 'inici', gucluFarkli: true,
    not: 'Şakir Ağa’nın buluşudur. Birkaç çeşninin iç içe geçmesiyle oluşur; burada karara en yakın ikisi gösteriliyor. Tiz bölgeden başlar, Neva’da Rast çeşnisiyle yarım karar yapar; bazı eserlerde güçlü Evç’tir. Dügâh’ta Uşşak değil Rast çeşnisi duyulması ayırt edici yanıdır.' },
  // 0.47: birkaç bölümden kurulan dört makam. Dizi olarak karar bölümü gösterilir; bölümlerin hepsi MAKAM_BOLUM'dadır.
  // uzat: iki parça sekiz sesi doldurmuyorsa, üst parçanın içinden başlayıp diziyi tamamlayan üçüncü çeşni
  { id: 'acem', ad: 'Acem',              alt: ['d-ussak', 'Dügâh'], ust: ['b-buselik', 'Neva'], karar: 'Dügâh', guclu: 'Acem', yeden: 'Rast', donanim: ['Si4-k'], seyir: 'inici', gucluFarkli: true,
    not: 'Beyâtî’ye tizde Acem’deki Çargâh beşlisi eklenir. Gösterilen dizi karar bölümüdür; ezgi onun üstünde Sünbüle’ye ve Tiz Çargâh’a kadar çıkar. Güçlüleri Acem ve Neva’dır; bazı kitaplar önce Neva’yı sayar. Aynı ezgi Kürdi ile karar verirse Acemkürdi, Acem Aşiran’a inerse Acemaşiran olur.' },
  { id: 'sehnaz', ad: 'Şehnaz',          alt: ['d-hicaz', 'Dügâh'], ust: ['b-rast', 'Neva'],    karar: 'Dügâh', guclu: 'Muhayyer', yeden: 'Rast', donanim: ['Si4-bk', 'Do5+bk'], seyir: 'inici', gucluFarkli: true, donanimFarkli: true,
    not: 'Tizde, Hüseyni üzerindeki Hümayun dizisiyle başlar; sonra Hicaz ailesine geçer ve Dügâh’ta karar verir. Gösterilen dizi karar bölümüdür, sesleri Hicaz ile aynıdır. Yarım karar Muhayyer’de Bûselik çeşnisiyle yapılır; ikinci güçlüsü Hüseyni’dir. Tizdeki Nim Şehnaz donanıma yazılmaz, eserin içinde gösterilir.' },
  { id: 'evic', ad: 'Eviç',              alt: ['d-segah', 'Irak'], ust: ['d-ussak', 'Dügâh'], kes: 1, uzat: ['b-rast', 'Neva'], karar: 'Irak', guclu: 'Evç', yeden: 'Acem Aşiran', donanim: ['Si4-k', 'Fa5+bk'], seyir: 'inici', gucluFarkli: true,
    not: 'Adını tiz durağından alır: Evç perdesinde Segâh çeşnisiyle yarım karar yapar. İkinci güçlüsü Dügâh’tır; oraya Uşşak çeşnisiyle inilir, sonra Irak’ta karar verilir. Dügâh’taki Uşşak iyice duyurulmazsa ezgi Ferahnâk’a benzer.' },
  { id: 'bestenigar', ad: 'Bestenigâr',  alt: ['d-segah', 'Irak'], ust: ['d-saba', 'Dügâh'], kes: 1, uzat: ['d-hicaz', 'Çargâh'], karar: 'Irak', guclu: 'Çargâh', yeden: 'Acem Aşiran', donanim: ['Si4-k', 'Re5-bk'], seyir: 'inici-çıkıcı', gucluFarkli: true, donanimFarkli: true,
    not: 'Saba makamı uzunca gösterilir, sonra Irak’taki Segâh dörtlüsüyle biter. Yarım karar, Saba’daki gibi Çargâh’tadır. Dügâh’ta Saba çeşnisiyle durmak, Irak’a inmeden önceki son molaya benzer. Irak ile Hicaz arka arkaya gelince Hicaz biraz dik basılır; yazımı değişmez.' },
  // 0.48: Zirgüleli Hicaz dizisinin dört göçürülmüşü. aralik: yazıda bir koma kayan dizilerin kendi aralıkları (A 12 ya da 13, B 4 ya da S 5)
  { id: 'zsuzinak', ad: 'Zirgüleli Sûzinâk', alt: ['b-hicaz', 'Rast'], ust: ['d-hicaz', 'Neva'], karar: 'Rast', guclu: 'Neva', yeden: 'Irak', donanim: ['Si4-k', 'Mi5-bk', 'La4-bk', 'Fa5+bk'], seyir: 'inici-çıkıcı', gocmus: true,
    not: 'Zirgüleli Hicaz dizisinin Rast’a göçürülmüşüdür. Dizisi ve donanımı Hicazkâr ile aynıdır; ikisini güçlü ve seyir ayırır. Zirgüleli Sûzinâk Neva çevresinden başlar, Hicazkâr tizden iner. Neva’da Hicaz çeşnisiyle yarım karar yapılır. Belirgin asma kararı, Sûzinâk’taki gibi Segâh’ta Hüzzam çeşnisiyledir.' },
  { id: 'sedaraban', ad: 'Şedarabân',    alt: ['b-hicaz', 'Yegâh'], ust: ['d-hicaz', 'Dügâh'], karar: 'Yegâh', guclu: 'Neva', yeden: 'Kaba Nim Hicaz', donanim: ['Si4-bk', 'Mi5-bk', 'Fa5+bk', 'Do5+bk'], seyir: 'inici', gucluFarkli: true, gocmus: true,
    not: 'Zirgüleli Hicaz dizisinin Yegâh’a göçürülmüşüdür. Tiz durak Neva’da Hicaz çeşnisiyle yarım karar yapar. İkinci güçlüsü iki parçanın birleştiği Dügâh değil, Rast’tır: ezgi oraya Nikriz ya da Bûselik çeşnisiyle iner. Sonra Yegâh’ta Hicaz ile karar verilir.' },
  { id: 'suzidil', ad: 'Sûzidil',        alt: ['b-hicaz', 'Hüseyni Aşiran'], ust: ['d-hicaz', 'Bûselik'], aralik: [5, 12, 5, 9, 4, 13, 5], karar: 'Hüseyni Aşiran', guclu: 'Hüseyni', yeden: 'Kaba Nim Hisar', donanim: ['Fa5+k', 'Sol5+bk', 'Re5+bk'], seyir: 'inici', gucluFarkli: true, gocmus: true,
    not: 'Abdülhalim Ağa’nın buluşudur; Zirgüleli Hicaz dizisini Hüseyni Aşiran’a göçürür. Hüseyni’de yarım karar yapar, ikinci güçlüsü Bûselik’tir. İnerken Nim Hisar yerine Neva basılır ve Dügâh’ta Bûselik çeşnisiyle durulur. Göçürülürken bazı sesler yazıda bir koma kayar: Bûselik’ten sonra Çargâh yazılır.' },
  { id: 'evcara', ad: 'Evcârâ',          alt: ['b-hicaz', 'Irak'], ust: ['d-hicaz', 'Nim Hicaz'], aralik: [5, 13, 4, 9, 5, 13, 4], karar: 'Irak', guclu: 'Evç', yeden: 'Acem Aşiran', donanim: ['Si4-k', 'Fa5+bk', 'Do5+bk', 'La4+bk', 'Mi5+bk'], seyir: 'inici', gucluFarkli: true, gocmus: true,
    not: 'III. Selim’in buluşudur. Zirgüleli Hicaz dizisini Irak’a göçürür, ama tizde Evç üzerindeki Segâh ve Müstear çeşnileriyle başlar; bu iki çeşni ana dizide olmadığı için birleşik makam sayılır. Evç’te yarım karar yapılır, ikinci güçlüsü Nim Hicaz’dır. Donanımına beş işaret yazılır.' }
];
// 2.12: seyir türleri (TDV ve MEB programı)
const MAKAM_SEYIR = { cargah: 'çıkıcı', rast: 'çıkıcı', ussak: 'çıkıcı', kurdi: 'çıkıcı', huseyni: 'inici-çıkıcı', buselik: 'çıkıcı', hicaz: 'inici-çıkıcı',
  humayun: 'inici-çıkıcı', uzzal: 'inici-çıkıcı', zirguleli: 'inici-çıkıcı', karcigar: 'inici-çıkıcı', suzinak: 'inici-çıkıcı' };
MAKAM_HAM.forEach(function (m) { if (!m.seyir) m.seyir = MAKAM_SEYIR[m.id]; });
const MK_YENI7 = ['acemasiran', 'muhayyer', 'muhayyerkurdi', 'acemkurdi', 'saba', 'segah', 'huzzam'];
const MK_ILK10 = ['cargah', 'rast', 'ussak', 'kurdi', 'huseyni', 'buselik', 'hicaz', 'humayun', 'uzzal', 'zirguleli'];
const MK_TUM12 = MK_ILK10.concat(['karcigar', 'suzinak']);
const MAKAM_PERDE_SECENEK = ['Rast', 'Dügâh', 'Segâh', 'Bûselik', 'Çargâh', 'Neva', 'Hüseyni', 'Gerdâniye', 'Irak', 'Nim Zirgüle', 'Acem', 'Evç', 'Yegâh', 'Geveşt', 'Acem Aşiran', 'Muhayyer', 'Kürdi', 'Hüseyni Aşiran'];

// ---- Göçürme motoru ----
// Aralıkları (koma) verilen bir yapıyı, verilen ilk notadan başlayarak yazar.
// Her ses bir sonraki harfe yazılır; koma farkı AEU işaretiyle gösterilir.
function gocurNota(araliklar, ilk) {
  const L = [ilk];
  let k = komaOf(ilk);
  for (let i = 0; i < araliklar.length; i++) {
    const on = L[L.length - 1];
    const h_ = (on.h + 1) % 7, o = on.o + (on.h === 6 ? 1 : 0);
    k += araliklar[i];
    const a = farktanAeu(k - (o * 53 + KOMA_TABAN[h_]));
    if (a === undefined) return null;
    L.push({ h: h_, o: o, a: a });
  }
  return L;
}
// Bir perdeden başlayarak göçür: iki yazımdan geçerli olanı ve en az işaretli olanı seç
function gocurPerde(araliklar, perde, smin, smax) {
  smin = smin || 27; smax = smax || 43;
  let en = null, enPuan = 1e9;
  perde.parcalar.forEach(function (ilk) {
    const L = gocurNota(araliklar, ilk);
    if (!L) return;
    if (!L.every(function (n) { return KOMADAN_PERDE[komaOf(n)] && adim(n) >= smin && adim(n) <= smax; })) return;
    // perdenin bilinen yazımları tercih edilir (Segâh = Si koma bemol, Nim Hicaz = Do bakiye diyez…)
    const bilinmeyen = L.filter(function (n) { return !KOMADAN_PERDE[komaOf(n)].parcalar.some(function (x) { return x.h === n.h && (x.a || null) === (n.a || null); }); }).length;
    const puan = L.filter(function (n) { return n.a; }).length + 10 * bilinmeyen;
    if (puan < enPuan) { en = L; enPuan = puan; }
  });
  return en;
}

const MAKAMLAR = MAKAM_HAM.map(function (m) {
  const alt = CESNI[m.alt[0]], ust = CESNI[m.ust[0]], kes = m.kes || 0;
  let ara = alt.araliklar.slice(0, alt.araliklar.length - kes).concat(ust.araliklar);
  if (m.aralik) ara = m.aralik;
  if (m.uzat) {
    let k = PERDE[m.karar].koma, i = 0;
    while (k < PERDE[m.uzat[1]].koma) k += ara[i++];
    ara = ara.slice(0, i).concat(CESNI[m.uzat[0]].araliklar).slice(0, 7);
  }
  const dizi = gocurPerde(ara, PERDE[m.karar], 20, 50);
  const o = Object.assign({}, m, {
    oge: 'm:' + m.id,
    altC: alt, ustC: ust,
    altAd: alt.ad + ' (' + m.alt[1] + ')', ustAd: ust.ad + ' (' + m.ust[1] + ')',
    uzatAd: m.uzat ? CESNI[m.uzat[0]].ad + ' (' + m.uzat[1] + ')' : null,
    dizi: dizi, gucluIdx: alt.notalar.length - 1 - kes,
    donanimNota: m.donanim.map(function (x) { return notaOku(x); })
  });
  if (!dizi) console.warn('Makam dizisi yazılamadı: ' + m.ad);
  // denetim: güçlü perde dizideki birleşme sesi mi?
  if (dizi && !m.gucluFarkli && KOMADAN_PERDE[komaOf(dizi[o.gucluIdx])] !== PERDE[m.guclu] && KOMADAN_PERDE[komaOf(dizi[o.gucluIdx])].ad !== m.ust[1]) console.warn(m.ad + ': güçlü uyuşmuyor');
  if (dizi && KOMADAN_PERDE[komaOf(dizi[o.gucluIdx])].ad !== m.ust[1]) console.warn(m.ad + ': üst parça yeri uyuşmuyor');
  // denetim: donanım dizideki işaretlerle tutarlı mı?
  if (dizi && !m.donanimYazilmaz && !m.donanimFarkli) {
    const d1 = benzersiz(dizi.filter(function (n) { return n.a; }).map(function (n) { return n.h + n.a; })).sort().join();
    const d2 = benzersiz(o.donanimNota.map(function (n) { return n.h + n.a; })).sort().join();
    if (d1 !== d2) console.warn(m.ad + ': donanım dizi ile tutarsız ' + d1 + ' / ' + d2);
  }
  return o;
});
const MAKAM = {};
MAKAMLAR.forEach(function (m) { MAKAM[m.id] = m; });
// 0.47: tek diziye sığmayan makamların bölümleri, tizden karara doğru. 'çeşni@perde' ya da kendi yerindeki makam dizisi
const MAKAM_BOLUM = {};
Object.entries({
  acem: ['b-cargah@Acem', 'beyati'],
  sehnaz: ['d-hicaz@Hüseyni', 'hicaz'],
  evic: ['d-segah@Evç', 'b-rast@Neva', 'ussak', 'd-segah@Irak'],
  bestenigar: ['saba', 'd-segah@Irak'],
  acemasiran: ['b-cargah@Acem', 'beyati', 'acemasiran'],
  acemkurdi: ['b-cargah@Acem', 'beyati', 'kurdi'],
  muhayyerkurdi: ['muhayyer', 'kurdi'],
  ferahnak: ['b-rast@Neva', 'b-rast@Dügâh', 'b-ferahnak@Irak'],
  sedaraban: ['b-hicaz@Neva', 'b-nikriz@Rast', 'sedaraban'],
  suzidil: ['b-hicaz@Hüseyni', 'b-buselik@Dügâh', 'suzidil'],
  evcara: ['d-segah@Evç', 'evcara']
}).forEach(function (x) {
  MAKAM_BOLUM[x[0]] = x[1].map(function (b) {
    const p = b.split('@');
    // makamın kendi adını taşıyan bölüm cevabı söylerdi
    if (b === x[0]) return { ad: (b === 'acemasiran' ? 'Çargâh' : 'Zirgüleli Hicaz') + ' dizisi (' + MAKAM[b].karar + ')', notalar: MAKAM[b].dizi };
    return p[1] ? { ad: CESNI[p[0]].ad + ' (' + p[1] + ')', notalar: gocurPerde(CESNI[p[0]].araliklar, PERDE[p[1]], 20, 50) } : { ad: MAKAM[b].ad + ' dizisi (' + MAKAM[b].karar + ')', notalar: MAKAM[b].dizi };
  });
});
function bolumMetni(m) { return MAKAM_BOLUM[m.id].map(function (b) { return '<b>' + b.ad + '</b>'; }).join(', sonra '); }
function makamYapisi(m) { return m.altAd + ' + ' + m.ustAd + (m.uzatAd ? ' + ' + m.uzatAd : ''); }
function makamlar(idler) { return idler.map(function (i) { return MAKAM[i]; }); }

function donanimAnahtar(m) { return m.donanimNota.map(function (n) { return n.h + n.a; }).sort().join() || '-'; }
function diziAnahtar(m) { return m.dizi.map(function (n) { return komaOf(n); }).join(); }

function makamDiziPorte(m) {
  // güçlü her zaman iki parçanın birleştiği ses değildir (Muhayyer, Acemkürdi): dizideki gerçek yerini bul
  const gi = m.dizi.findIndex(function (n) { return komaOf(n) === PERDE[m.guclu].koma; }), g = gi > 0 ? gi : m.gucluIdx;
  const et = m.dizi.map(function () { return ''; });
  et[0] = 'karar'; et[g] = 'güçlü';
  return { notalar: m.dizi.map(function (n, i) { return i === g ? Object.assign({ renk: 'var(--vurgu)' }, n) : n; }), aralik: 34, enAz: 330, etiketler: et };
}
function makamAciklama(m) {
  return '<b>' + m.ad + '</b> = ' + makamYapisi(m) + '<br>Karar: ' + m.karar + ' · Güçlü: ' + m.guclu + ' · Yeden: ' + m.yeden +
    '<br><span class="soluk">Donanım: ' + (m.donanimYazilmaz ? 'yazılmaz' : (m.donanimNota.length ? m.donanimNota.map(function (n) { return HARF_AD[n.h] + ' ' + isaretAdi(n.a); }).join(', ') : 'yok')) + '</span>';
}
// Aynı iki parçadan kurulan makamlar (Hüseyni/Muhayyer, Kürdi/Muhayyerkürdi/Acemkürdi) birleşimden ayırt edilemez
function parcaAnahtar(m) { return m.altAd + '+' + m.ustAd; }
function kimlikAnahtar(m) { return m.karar + '|' + m.guclu + '|' + parcaAnahtar(m); }
// Kaynakların ikinci güçlü saydığı perdeler: "güçlüsü hangisi?" sorusunda yanlış şık olarak verilmez
const MAKAM_GUCLU2 = { acemasiran: ['Acem', 'Dügâh'], muhayyer: ['Hüseyni'], muhayyerkurdi: ['Hüseyni', 'Neva'], acemkurdi: ['Çargâh', 'Neva'], hicazkar: ['Neva'], sultaniyegah: ['Dügâh'], mahur: ['Neva'], tahir: ['Neva'], ferahnak: ['Evç'], acem: ['Neva'], sehnaz: ['Hüseyni'], evic: ['Dügâh'], bestenigar: ['Dügâh', 'Segâh'], sedaraban: ['Rast'], suzidil: ['Bûselik'], evcara: ['Nim Hicaz'], kurdilihicazkar: ['Çargâh', 'Neva'] };
function gucluMu(m, perde) { return m.guclu === perde || (MAKAM_GUCLU2[m.id] || []).indexOf(perde) >= 0; }
function makamCeldirici(m, havuz, sayi, ayirt) {
  return karistir(havuz.filter(function (x) { return x !== m && (!ayirt || ayirt(x) !== ayirt(m)); })).slice(0, sayi);
}
function parcaKey(c, yer) { return c + '@' + yer; }
function parcaMetin(key) { const p = key.split('@'); return CESNI[p[0]].ad + ' · ' + p[1]; }

// İpucu yolu gösterir, perdenin adını söylemez: alt parça kaç sesse karardan o kadar ses sayılır
function gucluIpucu(m) {
  if (m.gucluFarkli) return 'Bu makamın güçlüsü iki parçanın birleştiği ses değil; seyrine göre belirlenir.';
  const c = CESNI[m.alt[0]], n = c.notalar.length;
  return 'Güçlü, iki parçanın birleştiği perdedir. Alt parça bir ' + (n === 5 ? 'beşli' : 'dörtlü') + ': ' + m.karar + ' ilk ses, ' + n + '. sesi bul.';
}
function makamSoru(tip, m, havuz) {
  const q = { oge: m.oge, yon: makamYonu(tip), tip: 'secim', aciklama: makamAciklama(m), ipucu: 'Karar: ' + m.karar + ', güçlü: ' + m.guclu };
  const adSik = function (L) { return L.map(function (x) { return { key: x.id, metin: x.ad }; }); };
  // 3.5: makam adının verildiği sorularda isteğe bağlı "Dinle" (otomatik çalmaz)
  if (['karar', 'guclu', 'yeden', 'kararPorte', 'gucluPorte', 'yedenPorte', 'gucluDokun', 'makamDonanim', 'makamDiziSec'].indexOf(tip) >= 0) q.dinleSecenek = { makam: m.id };
  const perdeNota = function (ad) { const p = PERDE[ad]; return p ? { h: p.parcalar[0].h, o: p.parcalar[0].o, a: p.parcalar[0].a || null } : null; };
  if (tip === 'kararPorte' || tip === 'gucluPorte' || tip === 'yedenPorte') {
    // 3.5: şıklar yazı değil, portede perde
    const alan = tip.replace('Porte', ''), ad = { karar: 'karar', guclu: 'güçlü', yeden: 'yeden' }[alan], dogru = m[alan];
    if (!perdeNota(dogru)) return makamSoru(alan, m, havuz);
    const kd = PERDE[dogru].koma;
    const yakin = MAKAM_PERDE_SECENEK.filter(function (x) { return x !== dogru && !(alan === 'guclu' && gucluMu(m, x)) && perdeNota(x) && Math.abs(PERDE[x].koma - kd) <= 31; });
    const dis = karistir(yakin).slice(0, 3);
    q.soru = { metin: m.ad }; q.alt = 'Bu makamın ' + ad + ' perdesi portede hangisi?';
    q.siklar = [dogru].concat(dis).map(function (x) { return { key: x, porte: { notalar: [perdeNota(x)], enAz: 130 } }; });
    q.dogru = dogru; q.dogruMetin = dogru;
    q.ipucu = alan === 'guclu' ? gucluIpucu(m) : alan === 'karar' ? 'Alt parçanın yeri' : 'Kararın hemen altındaki ses';
  } else if (tip === 'gucluDokun') {
    // 3.5: dizi portede, güçlü perdeye dokun
    const gk = PERDE[m.guclu] ? PERDE[m.guclu].koma : null;
    const gi = m.dizi.findIndex(function (n) { return komaOf(n) === gk; });
    if (gi < 0) return makamSoru('guclu', m, havuz);
    q.soru = { metin: m.ad }; q.alt = (MAKAM_GUCLU2[m.id] || []).some(function (p) { return m.dizi.some(function (n) { return komaOf(n) === PERDE[p].koma; }); }) ? 'Dizide birinci güçlü perdeye dokun' : 'Dizide güçlü perdeye dokun';
    q.dogruMetin = m.guclu;
    q.ipucu = gucluIpucu(m);
    porteDokunSoru(q, { notalar: m.dizi.map(function (n) { return { h: n.h, o: n.o, a: n.a || null }; }), aralik: 36, enAz: 330, hedef: [gi], coklu: false });
  } else if (tip === 'makamDiziSec') {
    // 3.5: makam adından dizi; şıklar başka makamların dizileri
    // geniş porteli şıklar üç tane: dar ekranda kaydırma azalsın
    const dis = benzersiz(makamCeldirici(m, havuz.length >= 4 ? havuz : MAKAMLAR, 9, diziAnahtar), diziAnahtar).slice(0, 2);
    const ek = dis.length < 2 ? benzersiz(makamCeldirici(m, MAKAMLAR, 20, diziAnahtar), diziAnahtar).filter(function (x) { return dis.indexOf(x) < 0; }).slice(0, 2 - dis.length) : [];
    const porte = function (x) { return { notalar: x.dizi, aralik: 33, enAz: 320 }; };
    q.soru = { metin: m.ad }; q.alt = 'Bu makamın dizisi hangisi?';
    q.siklar = [m].concat(dis, ek).map(function (x) { return { key: x.id, porte: porte(x), genis: true }; });
    q.dogru = m.id; q.dogruMetin = m.dizi.map(perdeAdiNota).join(' – ');
    q.ipucu = m.altAd + ' + ' + m.ustAd;
  } else if (tip === 'parcaAd') {
    q.soru = { metin: m.altAd + ' + ' + m.ustAd, kucuk: true }; q.alt = 'Bu birleşim hangi makamın dizisi?';
    // 3.5: birleşim portede de görünür; alt parça mavi, üst parça turuncu, birleşme sesi (güçlü) koyu
    q.soru.porte = { notalar: m.dizi.map(function (n, i) { return Object.assign({ renk: i < m.gucluIdx ? 'var(--kobalt)' : i > m.gucluIdx ? 'var(--vurgu)' : null }, n); }), aralik: 33, enAz: 320, kirp: true, ayrac: [] };
    // Parçanın adını taşıyan makam (Uşşak Dörtlüsü → Uşşak) hep şıklarda: ad benzerliğinden seçmek yetmesin
    const cel = makamCeldirici(m, havuz, havuz.length, parcaAnahtar), adli = cel.filter(function (x) { return q.soru.metin.indexOf(x.ad + ' ') >= 0; });
    q.siklar = adSik([m].concat(benzersiz(adli.concat(cel), function (x) { return x.id; }).slice(0, 3)));
    q.dogru = m.id; q.dogruMetin = m.ad;
  } else if (tip === 'karar' || tip === 'guclu' || tip === 'yeden') {
    const ad = { karar: 'karar', guclu: 'güçlü', yeden: 'yeden' }[tip];
    q.soru = { metin: m.ad }; q.alt = 'Bu makamın ' + ad + ' perdesi hangisi?';
    const dogru = m[tip];
    const dis = karistir(MAKAM_PERDE_SECENEK.filter(function (x) { return x !== dogru && !(tip === 'guclu' && gucluMu(m, x)); })).slice(0, 3);
    q.siklar = [dogru].concat(dis).map(function (x) { return { key: x, metin: x }; });
    q.dogru = dogru; q.dogruMetin = dogru;
    q.ipucu = tip === 'guclu' ? gucluIpucu(m) : tip === 'karar' ? 'Alt parçanın yeri' : 'Kararın hemen altındaki ses';
  } else if (tip === 'donanimMakam') {
    q.soru = { porte: { notalar: [], donanim: m.donanimNota, enAz: 160 } }; q.alt = 'Bu donanım hangi makamın?';
    q.siklar = adSik([m].concat(makamCeldirici(m, havuz.filter(function (x) { return !x.donanimYazilmaz; }), 3, donanimAnahtar)));
    q.dogru = m.id; q.dogruMetin = m.ad;
  } else if (tip === 'makamDonanim') {
    q.soru = { metin: m.ad }; q.alt = 'Donanımı hangisi?';
    // önce öğrenilen makamların donanımları; dördü dolmazsa ötekiler
    const yazilan = function (L) { return makamCeldirici(m, L.filter(function (x) { return !x.donanimYazilmaz; }), 30, donanimAnahtar); };
    const dis = benzersiz(yazilan(havuz || []).concat(yazilan(MAKAMLAR)), donanimAnahtar).slice(0, 3);
    q.siklar = [m].concat(dis).map(function (x) { return { key: x.id, porte: { notalar: [], donanim: x.donanimNota, enAz: 140 } }; });
    q.dogru = m.id; q.dogruMetin = m.donanimNota.length ? m.donanimNota.map(function (n) { return HARF_AD[n.h] + ' ' + isaretAdi(n.a); }).join(', ') : 'Donanımsız';
  } else if (tip === 'diziMakam') {
    q.soru = { porte: makamDiziPorte(m) }; q.alt = 'Bu dizi hangi makamın?';
    q.siklar = adSik([m].concat(makamCeldirici(m, havuz, 3, diziAnahtar)));
    q.dogru = m.id; q.dogruMetin = m.ad;
  } else if (tip === 'benKimim') {
    q.tip = 'secim';
    q.soru = { metin: 'Ben kimim?' }; q.alt = 'İpuçlarına bak; ne kadar az ipucuyla bilirsen o kadar iyi!';
    q.ipuclari = [
      'Kararım ' + m.karar + ' perdesi.',
      'Güçlüm ' + m.guclu + ' perdesi.',
      'Alt parçam: ' + m.altAd + '.',
      'Üst parçam: ' + m.ustAd + '.'
    ];
    q.siklar = adSik([m].concat(makamCeldirici(m, havuz, 3, kimlikAnahtar)));
    q.dogru = m.id; q.dogruMetin = m.ad;
    q.ipucu = null;
  } else if (tip === 'kimlik3') {
    q.soru = { metin: 'Karar: ' + m.karar + ' · Güçlü: ' + m.guclu, kucuk: true };
    if (!m.donanimYazilmaz) q.soru.porte = { notalar: [], donanim: m.donanimNota, enAz: 170 };
    q.alt = m.donanimYazilmaz ? 'Donanıma işaret yazılmıyor. Hangi makam?' : 'Donanımı bu. Hangi makam?';
    // Karar, donanım ve güçlü üçü de tutan makam şık olamaz (Hüseyni sorulurken Muhayyer: ikinci güçlüsü Hüseyni)
    const donanimi = function (x) { return x.donanimYazilmaz ? 'y' : donanimAnahtar(x); };
    const uygun = havuz.filter(function (x) { return !(x.karar === m.karar && gucluMu(x, m.guclu) && donanimi(x) === donanimi(m)); });
    q.siklar = adSik([m].concat(makamCeldirici(m, uygun, 3)));
    q.dogru = m.id; q.dogruMetin = m.ad; q.ipucu = null;
  } else if (tip === 'diziDogru') {
    const yanlislar = [];
    for (let d = 0; d < 30 && yanlislar.length < 3; d++) {
      const y = yanlisYazim(m.dizi), k = diziImza(y);
      if (k !== diziImza(m.dizi) && yanlislar.indexOf(k) < 0) yanlislar.push(k);
    }
    const porte = function (L) { return { notalar: L, aralik: 33, enAz: 320 }; };
    q.soru = { metin: m.ad }; q.alt = 'Doğru dizi hangisi?';
    q.siklar = [{ key: 'd', porte: porte(m.dizi), genis: true }].concat(yanlislar.map(function (k, i) { return { key: 'y' + i, porte: porte(JSON.parse(k)), genis: true }; }));
    q.dogru = 'd'; q.dogruMetin = m.dizi.map(perdeAdiNota).join(' – ');
    q.ipucu = m.altAd + ' + ' + m.ustAd;
  } else if (tip === 'diziYaz') {
    q.tip = 'yer';
    q.soru = { metin: m.ad, kucuk: true }; q.alt = 'İlk ses verildi. Makamın dizisini porteye yaz';
    q.yer = { slotlar: m.dizi.map(function (n, i) { return i === 0 ? { sabit: n } : {}; }), palet: 'aeu', beklenen: m.dizi, harfSirali: true, smin: 24, smax: 45 };
    q.dogruMetin = m.dizi.map(perdeAdiNota).join(' – ');
    q.ipucu = m.altAd + ' + ' + m.ustAd;
    q.formul = formulMetni(m.dizi.slice(1).map(function (n, i) { return komaOf(n) - komaOf(m.dizi[i]); }));
  } else if (tip === 'makamKur') {
    q.tip = 'dizi';
    q.soru = { metin: m.ad }; q.alt = 'Makamın dizisini kur: önce alt parça, sonra üst parça';
    const dogru = [parcaKey(m.alt[0], m.alt[1]), parcaKey(m.ust[0], m.ust[1])];
    const kabul = [dogru];
    if (m.ust2) kabul.push([dogru[0], parcaKey(m.ust2[0], m.ust2[1])]);
    // Çeldirici parçalar önce öğrenilen makamlardan gelir; Saba gibi henüz işlenmemiş çeşniler yalnızca havuz yetmezse
    const parcaTopla = function (L) {
      const P = [];
      L.forEach(function (x) { P.push(parcaKey(x.alt[0], x.alt[1]), parcaKey(x.ust[0], x.ust[1])); });
      return karistir(benzersiz(P).filter(function (k) { return dogru.indexOf(k) < 0 && !(m.ust2 && k === parcaKey(m.ust2[0], m.ust2[1])); }));
    };
    const parcalar = benzersiz(parcaTopla(havuz || []).concat(parcaTopla(MAKAMLAR))).slice(0, 4);
    if (m.ust2) parcalar[0] = parcaKey(m.ust2[0], m.ust2[1]);   // Bûselik’in ikinci dizisi de seçilebilir ve doğru sayılır
    q.dizi = { havuz: karistir(dogru.concat(parcalar)).map(function (k) { return { key: k, metin: parcaMetin(k) }; }), uzunluk: 2, beklenen: dogru, kabul: kabul, tekrarli: false, genis: true };
    q.dogruMetin = m.altAd + ' + ' + m.ustAd;
  }
  return q;
}

function diziImza(L) { return JSON.stringify(L.map(function (n) { return { h: n.h, o: n.o, a: n.a || null }; })); }
function makamUretici(o) {
  return function (n) {
    const havuz = makamlar(o.havuz);
    const yeni = o.yeni ? makamlar(o.yeni) : [];
    const L = [];
    let onceki = null;
    for (let j = 0; j < n; j++) {
      let m = null;
      for (let d = 0; d < 10; d++) {
        m = rastgele(yeni.length && Math.random() < (o.yeniOran || 0.65) ? yeni : havuz);
        if (m !== onceki) break;
      }
      let tip = o.tipler[j % o.tipler.length];
      // Makamların çoğunda karar Dügâh, güçlü Neva'dır. Hep aynı cevap ezberlenmesin: soruların yarısında önce cevap, sonra makam seçilir
      const alan = { karar: 'karar', kararPorte: 'karar', guclu: 'guclu', yeden: 'yeden', yedenPorte: 'yeden' }[tip];
      if (alan && Math.random() < 0.5) {
        const deger = rastgele(benzersiz(havuz.map(function (x) { return x[alan]; })));
        const uygun = havuz.filter(function (x) { return x[alan] === deger && x !== onceki; });
        if (uygun.length) m = rastgele(uygun);
      }
      onceki = m;
      if (tip === 'donanimMakam' && m.donanimYazilmaz) tip = 'makamDonanim';
      if (tip === 'makamDonanim' && m.donanimYazilmaz) tip = 'parcaAd';
      L.push(makamSoru(tip, m, havuz));
    }
    return karistir(L);
  };
}

const MK_KIMLIK = ['parcaAd', 'kararPorte', 'gucluDokun', 'makamDiziSec', 'yedenPorte', 'guclu', 'parcaAd', 'karar'];   // 3.5: görsel ağırlıklı
const MK_TANI = ['benKimim', 'diziMakam'];
const MK_DON = ['donanimMakam', 'makamDonanim'];

function mkUnite(id, no, ad, kisa, ogeler, havuz) {
  return {
    id: id, dal: 'makam', no: no, ad: ad, kisa: kisa,
    ogeler: ogeler.map(function (i) { return 'm:' + i; }),
    seviyeler: [
      { id: id + '-1', tip: 'seviye', ad: 'Parçalar ve kimlik kartı', soruSay: 8, uret: makamUretici({ havuz: havuz, yeni: ogeler, tipler: MK_KIMLIK }) },
      { id: id + '-2', tip: 'seviye', ad: 'Ben kimim? ve dizi', soruSay: 8, uret: makamUretici({ havuz: havuz, yeni: ogeler, tipler: MK_TANI }) },
      { id: id + '-3', tip: 'seviye', ad: 'Donanım', soruSay: 8, uret: makamUretici({ havuz: havuz, yeni: ogeler, tipler: MK_DON }) },
      { id: id + '-yer', tip: 'yer', ad: 'Makamı kur', soruSay: 6, uret: makamUretici({ havuz: havuz, yeni: ogeler, yeniOran: 0.75, tipler: ['makamKur'] }) },
      { id: id + '-boss', tip: 'boss', ad: 'Ünite finali', soruSay: 10, uret: makamUretici({ havuz: havuz, yeni: ogeler, tipler: MK_KIMLIK.concat(MK_TANI, MK_DON, ['makamKur']) }) }
    ]
  };
}

const MAKAM_UNITELER = [
  mkUnite('mk1', 1, 'İlk makamlar', 'Rast, Çargâh, Uşşak, Kürdi', ['rast', 'cargah', 'ussak', 'kurdi'], ['rast', 'cargah', 'ussak', 'kurdi']),
  mkUnite('mk2', 2, 'Hüseyni ve Bûselik', 'Güçlüsü Hüseyni olan iki makam', ['huseyni', 'buselik'], ['cargah', 'rast', 'ussak', 'kurdi', 'huseyni', 'buselik']),
  mkUnite('mk3', 3, 'Hicaz ailesi', 'Hicaz, Hümayun, Uzzal, Zirgüleli Hicaz', ['hicaz', 'humayun', 'uzzal', 'zirguleli'], MK_ILK10),
  mkUnite('mk4', 4, 'Karcığar ve Sûzinâk', 'Neva’da Hicaz çeşnisi olan iki makam', ['karcigar', 'suzinak'], MK_TUM12),
  {
    id: 'mk5', dal: 'makam', no: 5, ad: 'Makam ustalığı', kisa: 'İpucusuz tanıma, doğru dizi, diziyi porteye yazma', ogeler: [],
    seviyeler: [
      { id: 'mk5-1', tip: 'seviye', ad: 'Üç bilgiden makamı bul', soruSay: 8, uret: makamUretici({ havuz: MK_TUM12, tipler: ['kimlik3'] }) },
      { id: 'mk5-2', tip: 'seviye', ad: 'Doğru dizi hangisi?', soruSay: 8, uret: makamUretici({ havuz: MK_TUM12, tipler: ['diziDogru'] }) },
      { id: 'mk5-yer', tip: 'yer', ad: 'Diziyi porteye yaz', soruSay: 5, uret: makamUretici({ havuz: MK_TUM12, tipler: ['diziYaz'] }) },
      { id: 'mk5-boss', tip: 'boss', ad: 'Makam ustalığı finali', soruSay: 10, uret: makamUretici({ havuz: MK_TUM12, tipler: ['kimlik3', 'diziDogru', 'benKimim', 'diziYaz', 'donanimMakam'] }) }
    ]
  }
];

function makamKarti(m) {
  return {
    baslik: m.ad,
    cizim: function () {
      return h('div', null,
        h('div', { class: 'kartPorte' }, porteSVG(makamDiziPorte(m))),
        m.donanimNota.length ? h('div', { class: 'kartPorte kucuk' }, porteSVG({ notalar: [], donanim: m.donanimNota, enAz: 150 })) : null);
    },
    metin: '<p><b>' + kacis(m.altAd) + '</b> + <b>' + kacis(m.ustAd) + '</b>' + (m.uzatAd ? ' + <b>' + kacis(m.uzatAd) + '</b>' : '') + '</p>' +
      (MAKAM_BOLUM[m.id] ? '<p>Bölümleri: ' + bolumMetni(m) + '</p>' : '') +
      '<p>Karar: <b>' + m.karar + '</b> · Güçlü: <b>' + m.guclu + '</b> · Yeden: <b>' + m.yeden + '</b></p>' +
      '<p>Donanım: ' + (m.donanimYazilmaz ? 'işaret yazılmaz' : m.donanimNota.length ? m.donanimNota.map(function (n) { return HARF_AD[n.h] + ' ' + isaretAdi(n.a); }).join(', ') : 'yok') + '</p>' +
      (m.not ? '<p class="soluk">' + kacis(m.not) + '</p>' : '')
  };
}

MAKAM_UNITELER[0].ders = function () {
  return [
    { baslik: 'Makam nedir?', metin:
      '<p>Basit makamların <b>dizisi</b>, bir dörtlü ile bir beşlinin (ya da bir beşli ile bir dörtlünün) birleşmesinden oluşur. Segâh, Hüzzam ve Saba gibi makamlar tek bir diziyle anlatılamaz; onları ileride göreceksin.</p>' +
      '<p><b>Karar</b>: makamın bittiği, durduğu perde. <b>Güçlü</b>: makamın en önemli ikinci perdesi; çoğu makamda iki parçanın birleştiği yerdedir. <b>Yeden</b>: kararın hemen altındaki, karara çeken ses.</p>' +
      '<p><b>Donanım</b>: dizideki değişmez işaretlerin anahtarın yanına yazılması.</p>' }
  ].concat(makamlar(['rast', 'cargah', 'ussak', 'kurdi']).map(makamKarti));
};
MAKAM_UNITELER[1].ders = function () {
  return [{ baslik: 'Güçlüsü Hüseyni', metin: '<p>Bu iki makamın alt parçası bir <b>beşli</b>, bu yüzden güçlü perdesi Neva değil <b>Hüseyni</b>.</p>' }]
    .concat(makamlar(['huseyni', 'buselik']).map(makamKarti));
};
MAKAM_UNITELER[2].ders = function () {
  return [{ baslik: 'Hicaz ailesi', metin:
    '<p>Dört makamın da kararı <b>Dügâh</b> ve hepsinde Hicaz çeşnisi var. Farkları parçalarda:</p>' +
    '<p><b>Hicaz</b>: Hicaz dörtlüsü + Rast beşlisi<br><b>Hümayun</b>: Hicaz dörtlüsü + Bûselik beşlisi<br><b>Uzzal</b>: Hicaz beşlisi + Uşşak dörtlüsü<br><b>Zirgüleli Hicaz</b>: Hicaz beşlisi + Hicaz dörtlüsü</p>' +
    '<p>Hicaz ile Uzzal’ın sesleri aynıdır; ayıran şey güçlüleri: Neva ve Hüseyni.</p>' }]
    .concat(makamlar(['hicaz', 'humayun', 'uzzal', 'zirguleli']).map(makamKarti));
};

MAKAM_UNITELER[3].ders = function () {
  return [{ baslik: 'Neva’da Hicaz', metin:
    '<p>Bu iki makamın ortak noktası: <b>Neva</b> perdesinde bir <b>Hicaz</b> çeşnisi. Donanımları da aynı: Si koma bemolü, Mi bakiye bemolü, Fa bakiye diyezi.</p>' +
    '<p><b>Karcığar</b>: Dügâh’ta Uşşak dörtlüsü + Neva’da Hicaz beşlisi. Karar Dügâh.<br><b>Sûzinâk</b>: Rast’ta Rast beşlisi + Neva’da Hicaz dörtlüsü. Karar Rast.</p>' +
    '<p>Sûzinâk dizisini Dügâh’tan okursan Karcığar’ı bulursun: ayıran şey <b>karar perdesi</b>.</p>' }]
    .concat(makamlar(['karcigar', 'suzinak']).map(makamKarti));
};
MAKAM_UNITELER[4].ders = function () {
  return [
    { baslik: 'Ustalık', metin:
      '<p>Bu ünitede ipucu yok. Bir makamı üç bilgiden tanıyacaksın: <b>karar</b>, <b>güçlü</b> ve <b>donanım</b>.</p>' +
      '<p>Sonra makamın dizisini kendin yazacaksın: ilk ses verilir, gerisini alt ve üst parçanın aralıklarıyla porteye kurarsın.</p>' },
    { baslik: 'Diziyi yazmanın yolu', cizim: function () { return h('div', { class: 'kartPorte' }, porteSVG(makamDiziPorte(MAKAM.karcigar))); }, metin:
      '<p>1️⃣ Alt parçanın aralıklarını karardan başlayarak yaz.<br>2️⃣ Güçlüden itibaren üst parçanın aralıklarını ekle.<br>3️⃣ Her ses bir sonraki harfe yazılır; işareti göçürmedeki gibi doğal aralıkla karşılaştırarak bul.</p>' }
  ];
};

// =====================================================
// GÖÇÜRÜLMÜŞ (ŞED) MAKAMLAR
// Kaynak: TDV İslâm Ansiklopedisi (Mâhur, Hicazkâr, Kürdîlihicazkâr, Nihâvend, Sultânîyegâh maddeleri)
// Dizi, kaynak makamın aralıklarından göçürme motoruyla hesaplanır; donanım dizideki işaretlerdir.
// =====================================================
const SED_HAM = [
  { id: 'mahur', ad: 'Mahur', kaynak: 'cargah', perde: 'Rast', guclu: 'Gerdâniye', yeden: 'Geveşt', seyir: 'inici',
    not: 'Dizisi Batı müziğindeki Sol majöre denk gelir. Seyri inicidir. Klasik eserlerde yalnız bu dizi kullanılmaz, Rast çeşnisi de sık sık karışır.' },
  { id: 'hicazkar', ad: 'Hicazkâr', kaynak: 'zirguleli', perde: 'Rast', guclu: 'Gerdâniye', yeden: 'Irak', seyir: 'inici',
    not: 'Seyri inicidir; ikinci güçlüsü Neva’dır.' },
  { id: 'kurdilihicazkar', ad: 'Kürdîlihicazkâr', kaynak: 'kurdi', perde: 'Rast', guclu: 'Gerdâniye', yeden: 'Acem Aşiran', seyir: 'inici',
    not: 'Hacı Ârif Bey’in terkibi. Seyri inicidir; tam karar Rast’ta Kürdi çeşnisiyle verilir.' },
  { id: 'nihavend', ad: 'Nihâvend', kaynak: 'buselik', ust: 'd-kurdi', perde: 'Rast', guclu: 'Neva', yeden: 'Irak', seyir: 'inici-çıkıcı',
    not: 'Neva’daki dörtlü Kürdi ya da Hicaz olabilir; burada Kürdi’li hali gösteriliyor. Yarım karar Neva’da Kürdi çeşnisiyle yapılır.' },
  { id: 'sultaniyegah', ad: 'Sultânîyegâh', kaynak: 'buselik', perde: 'Yegâh', guclu: 'Neva', yeden: 'Kaba Nim Hicaz', seyir: 'inici',
    not: 'Dügâh’taki dörtlü Hicaz ya da Kürdi olabilir; burada Hicaz’lı hali gösteriliyor. İkinci güçlüsü Dügâh’tır.' }
];
const SEDLER = SED_HAM.map(function (s) {
  const k = MAKAM[s.kaynak], alt = k.altC, ust = s.ust ? CESNI[s.ust] : k.ustC;
  const dizi = gocurPerde(alt.araliklar.concat(ust.araliklar), PERDE[s.perde], 20, 50);
  if (!dizi) { console.warn('Şed dizisi yazılamadı: ' + s.ad); return null; }
  const birlesme = alt.notalar.length - 1;
  const ustYer = KOMADAN_PERDE[komaOf(dizi[birlesme])].ad;
  let gi = dizi.findIndex(function (n) { return KOMADAN_PERDE[komaOf(n)].ad === s.guclu; });
  if (gi < 0) gi = birlesme;
  const isaretli = [];
  dizi.forEach(function (n) { if (n.a && !isaretli.some(function (x) { return x.h === n.h && x.a === n.a; })) isaretli.push({ h: n.h, o: n.o, a: n.a }); });
  return Object.assign({}, s, {
    sed: true, oge: 'm:' + s.id, karar: s.perde, kaynakAd: k.ad,
    altC: alt, ustC: ust, alt: [alt.id, s.perde], ust: [ust.id, ustYer],
    altAd: alt.ad + ' (' + s.perde + ')', ustAd: ust.ad + ' (' + ustYer + ')',
    dizi: dizi, gucluIdx: gi, gucluFarkli: ustYer !== s.guclu, donanim: [], donanimNota: isaretli,
    not: k.ad + ' makamı dizisinin ' + s.perde + ' perdesine göçürülmüşü. ' + s.not
  });
}).filter(Boolean);
SEDLER.forEach(function (m) { MAKAM[m.id] = m; });
// 0.44: bir makamın ayrı ayrı bilinen yönleri. Seyir yalnız sorulduysa Tekrar'a girer
const MAKAM_YON_AD = { karar: 'karar', guclu: 'güçlü', donanim: 'donanım', dizi: 'dizi', seyir: 'seyir' };
const MAKAM_TIP_YON = { karar: 'karar', kararPorte: 'karar', yeden: 'karar', yedenPorte: 'karar', perde: 'karar', perdePorte: 'karar', guclu: 'guclu', gucluPorte: 'guclu', gucluDokun: 'guclu',
  donanimMakam: 'donanim', makamDonanim: 'donanim', kimlik3: 'donanim' };
function makamYonu(tip) { return MAKAM_TIP_YON[tip] || 'dizi'; }
function makamYonleri(m) { return ['karar', 'guclu', 'donanim', 'dizi'].filter(function (y) { return y !== 'donanim' || !m.donanimYazilmaz; }); }
function makamBul(oge) { oge = oge.split(':').slice(0, 2).join(':'); return MAKAMLAR.find(function (x) { return x.oge === oge; }) || SEDLER.find(function (x) { return x.oge === oge; }); }
const SED_PERDE_SECENEK = ['Rast', 'Yegâh', 'Dügâh', 'Çargâh', 'Neva', 'Segâh', 'Acem Aşiran', 'Hüseyni Aşiran', 'Irak'];

function sedSoru(tip, m) {
  if (tip === 'kaynakPorte' || tip === 'perdePorte') {
    // 3.5: şed makam soruları portede
    const q = { oge: m.oge, yon: makamYonu(tip), tip: 'secim', aciklama: makamAciklama(m) + '<br>' + kacis(m.not), ipucu: 'Dizisi: ' + m.altAd + ' + ' + m.ustAd, dinleSecenek: { makam: m.id } };
    const diziP = function (x) { return { notalar: x.dizi, aralik: 33, enAz: 320 }; };
    if (tip === 'kaynakPorte') {
      const dis = benzersiz(karistir(MK_ILK10.filter(function (x) { return x !== m.kaynak; }).map(function (x) { return MAKAM[x]; })), diziAnahtar).filter(function (x) { return diziAnahtar(x) !== diziAnahtar(MAKAM[m.kaynak]); }).slice(0, 2);
      q.soru = { metin: m.ad, kucuk: true, porte: Object.assign({ kirp: true }, diziP(m)) }; q.alt = 'Bu dizi hangi dizinin göçürülmüşü? Asıl diziyi seç';
      q.siklar = [MAKAM[m.kaynak]].concat(dis).map(function (x) { return { key: x.id, porte: diziP(x), genis: true }; });
      q.dogru = m.kaynak; q.dogruMetin = m.kaynakAd;
    } else {
      const nota = function (ad) { const p = PERDE[ad]; return p ? p.parcalar[0] : null; };
      const dis = karistir(SED_PERDE_SECENEK.filter(function (x) { return x !== m.perde && x !== MAKAM[m.kaynak].karar && nota(x); })).slice(0, 3);
      q.soru = { metin: m.ad, kucuk: true }; q.alt = m.kaynakAd + ' dizisi hangi perdeye göçürülmüş? Portede seç';
      q.siklar = [m.perde].concat(dis).map(function (x) { return { key: x, porte: { notalar: [nota(x)], enAz: 130 } }; });
      q.dogru = m.perde; q.dogruMetin = m.perde;
      q.ipucu = 'Göçürülen makamın kararı, şeddin kararıdır.';
    }
    return q;
  }
  if (tip === 'kaynak' || tip === 'perde') {
    const q = { oge: m.oge, yon: makamYonu(tip), tip: 'secim', aciklama: makamAciklama(m) + '<br>' + kacis(m.not), ipucu: 'Karar: ' + m.karar };
    if (tip === 'kaynak') {
      q.soru = { metin: m.ad }; q.alt = 'Hangi makamın göçürülmüşüdür (şeddi)?';
      const dis = karistir(MK_ILK10.filter(function (x) { return x !== m.kaynak; })).slice(0, 3);
      q.siklar = [m.kaynak].concat(dis).map(function (x) { return { key: x, metin: MAKAM[x].ad }; });
      q.dogru = m.kaynak; q.dogruMetin = m.kaynakAd;
      q.ipucu = 'Dizisi: ' + m.altAd + ' + ' + m.ustAd;
    } else {
      q.soru = { metin: m.ad, kucuk: true }; q.alt = m.kaynakAd + ' makamı dizisinin hangi perdeye göçürülmüşüdür?';
      const dis = karistir(SED_PERDE_SECENEK.filter(function (x) { return x !== m.perde && x !== MAKAM[m.kaynak].karar; })).slice(0, 3);
      q.siklar = [m.perde].concat(dis).map(function (x) { return { key: x, metin: x }; });
      q.dogru = m.perde; q.dogruMetin = m.perde;
      q.ipucu = 'Göçürülen makamın kararı, şeddin kararıdır.';
    }
    return q;
  }
  const havuz = tip === 'makamDonanim' ? SEDLER.concat(MAKAMLAR) : SEDLER;
  const q = makamSoru(tip, m, havuz);
  q.aciklama = makamAciklama(m) + '<br><span class="soluk">' + kacis(m.not) + '</span>';
  return q;
}
function sedUretici(tipler) {
  return function (n) {
    const L = [];
    let onceki = null;
    for (let i = 0; i < n; i++) {
      let m;
      for (let d = 0; d < 10; d++) { m = rastgele(SEDLER); if (m !== onceki) break; }
      onceki = m;
      L.push(sedSoru(tipler[i % tipler.length], m));
    }
    return karistir(L);
  };
}

function makamOgeSorusu(id) {
  const m = makamBul(id), yon = id.split(':')[2];
  const sec = function (L) { return rastgele(yon ? L.filter(function (t) { return makamYonu(t) === yon; }) : L); };
  if (yon === 'seyir') return makamSeyirSorusu(m);
  if (m.sed) return sedSoru(sec(['kaynak', 'perde', 'karar', 'guclu', 'donanimMakam', 'diziDogru']), m);
  let tip = sec(MK_KIMLIK.concat(MK_TANI, MK_DON, ['makamKur']));
  if ((tip === 'donanimMakam' || tip === 'makamDonanim') && m.donanimYazilmaz) tip = 'parcaAd';
  return makamSoru(tip, m, ogrenilenHavuz(MAKAMLAR, m.oge));
}

// =====================================================
// GÖÇÜRME ANTRENMANI
// =====================================================
const GOCURME_BASLANGIC = ['Yegâh', 'Hüseyni Aşiran', 'Acem Aşiran', 'Irak', 'Rast', 'Dügâh', 'Kürdi', 'Segâh', 'Bûselik', 'Çargâh',
  'Nim Hicaz', 'Neva', 'Hüseyni', 'Acem', 'Evç', 'Gerdâniye', 'Zirgüle', 'Nim Zirgüle', 'Dik Kürdi', 'Hisar'];
const SIRA_AD = ['1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.'];

// Bir yapının (aralıklar, ad, orijinal yer) geçerli bir göçürmesini bul
// Göçürme sonuçları sık kullanılan perdelerde (1–3. paket) kalsın
const GOCURME_YAYGIN = {};
PAKET.slice(0, 3).forEach(function (pk) { pk.forEach(function (ad) { GOCURME_YAYGIN[ad] = true; }); });
// Perde adı sorulmayan ilk ünitelerde başlangıç sesi işaretsiz olsun (kolaydan zora)
const GOCURME_BASLANGIC_TAM = ['Yegâh', 'Hüseyni Aşiran', 'Acem Aşiran', 'Rast', 'Dügâh', 'Bûselik', 'Çargâh', 'Neva', 'Hüseyni', 'Acem', 'Gerdâniye'];
function gocurmeBul(araliklar, orijinalYer, baslangiclar) {
  const adaylar = karistir(perdeler(baslangiclar || GOCURME_BASLANGIC).filter(function (p) { return p.ad !== orijinalYer; }));
  for (let i = 0; i < adaylar.length; i++) {
    const L = gocurPerde(araliklar, adaylar[i]);
    if (L && L.every(function (n) { return GOCURME_YAYGIN[KOMADAN_PERDE[komaOf(n)].ad]; })) return { perde: adaylar[i], notalar: L };
  }
  return null;
}
// bir notanın işaretini komşu bir işaretle değiştir (yanlış şık için)
function yanlisYazim(notalar) {
  const L = notalar.map(function (n) { return Object.assign({}, n); });
  const i = 1 + Math.floor(Math.random() * (L.length - 1));
  const sec = [null, '+k', '-k', '+bk', '-bk', '+km', '-km', '+bm', '-bm'].filter(function (a) { return a !== L[i].a; });
  // yakın işaretleri tercih et
  const yakin = sec.filter(function (a) { return Math.abs(aeuFark(a) - aeuFark(L[i].a)) <= 5; });
  L[i].a = rastgele(yakin.length ? yakin : sec);
  return L;
}

function gocurmeSorusu(asama, tip, perdesiz) {
  if (Array.isArray(asama)) asama = rastgele(asama);
  let yapi, ad, yer, gucluIdx = null, oge = null;
  const sabit = GOCURME_SABIT; GOCURME_SABIT = null;
  if (asama === 'makam') {
    // perde adı sorulmayan kip Göçürme 3'tür; Karcığar ve Sûzinâk ondan sonra öğrenilir
    const m = sabit && MAKAM[sabit.slice(2)] ? MAKAM[sabit.slice(2)] : rastgele(makamlar(perdesiz ? MK_ILK10 : MK_TUM12));
    yapi = m.dizi.slice(1).map(function (n, i) { return komaOf(n) - komaOf(m.dizi[i]); }); ad = m.ad + ' makamı dizisi'; yer = m.karar; gucluIdx = m.gucluIdx; oge = 'g:' + m.id;
  } else {
    const c = sabit && CESNI[sabit.slice(2)] ? CESNI[sabit.slice(2)] : rastgele(cesniler(asama === 'dortlu' ? D_TEMEL : B_TEMEL));
    yapi = c.araliklar; ad = c.ad; yer = c.yer; oge = 'g:' + c.id;
  }
  const g = gocurmeBul(yapi, yer, perdesiz ? GOCURME_BASLANGIC_TAM : null);
  if (!g) return gocurmeSorusu(asama, tip, perdesiz);
  const hedef = g.perde.ad;
  // Perde adı sorulmayan kipte yalnızca "doğru yazım" ve "porteye kur" soruları
  const r = tip === 'perde' ? 0.1 : tip === 'porte' ? 0.5 : tip === 'kur' ? 0.9 : (perdesiz ? 0.4 + Math.random() * 0.6 : Math.random());
  const formul = formulMetni(yapi);
  const aciklama = perdesiz
    ? '<b>' + ad + '</b> (' + formul + '): ' + g.notalar.map(notaKisa).join(' – ') + gocurmeAdimlari(g.notalar, true) + arizaDipnotu(g.notalar)
    : '<b>' + ad + '</b> ' + hedef + ' perdesinde: ' +
      g.notalar.map(function (n) { return KOMADAN_PERDE[komaOf(n)].ad; }).join(' – ') +
      gocurmeAdimlari(g.notalar);
  const baslik = perdesiz ? ad : ad + ' → ' + hedef;
  if (r < 0.4) {
    // n. ses hangi perde
    let i = gucluIdx && Math.random() < 0.5 ? gucluIdx : 1 + Math.floor(Math.random() * (g.notalar.length - 1));
    const dogru = KOMADAN_PERDE[komaOf(g.notalar[i])];
    const komsu = PERDELER.filter(function (p) { return p !== dogru && p !== g.perde && Math.abs(p.koma - dogru.koma) <= 9; });   // başlangıç perdesi soruda yazılı
    const dis = karistir(komsu).slice(0, 3);
    // 3.5: çoğu soruda kaynak portede (sorulan ses renkli), şıklar portede; isteğe bağlı dinleme: yerinde ve göçürülmüş
    const kaynak = gocurPerde(yapi, PERDE[yer], 20, 50);
    const dinle = kaynak && typeof kulakDiziOlay === 'function' ? { olaylar: [{ etiket: 'Yerinde', olaylar: kulakDiziOlay(kaynak.map(komaOf), 'c') }, { etiket: 'Göçürülmüş', olaylar: kulakDiziOlay(g.notalar.map(komaOf), 'c') }] } : null;
    if (kaynak && Math.random() < 0.7) {
      const genisK = kaynak.length > 5;
      return {
        oge: oge, tip: 'secim', dinleSecenek: dinle,
        soru: { metin: ad + ' → ' + hedef, kucuk: true, porte: { notalar: kaynak.map(function (n, j) { return j === i ? Object.assign({ renk: 'var(--vurgu)' }, n) : n; }), aralik: genisK ? 33 : 38, enAz: genisK ? 320 : 240, kirp: true } },
        alt: 'Renkli ses (' + SIRA_AD[i] + ') ' + hedef + ' perdesine göçürülünce portede hangisi olur?',
        siklar: [{ key: dogru.id, porte: { notalar: [g.notalar[i]], enAz: 130 } }].concat(dis.map(function (p) { return { key: p.id, porte: { notalar: [p.parcalar[0]], enAz: 130 } }; })),
        dogru: dogru.id, dogruMetin: dogru.ad, aciklama: aciklama,
        ipucu: 'Aralık dizilişi aynı kalır, sadece başlangıç perdesi değişir.'
      };
    }
    return {
      oge: oge, tip: 'secim', dinleSecenek: dinle,
      soru: { metin: ad + ' → ' + hedef, kucuk: true },
      alt: (i === gucluIdx ? 'Güçlü perdesi (' + SIRA_AD[i] + ' ses)' : SIRA_AD[i] + ' ses') + ' hangi perde olur?',
      siklar: [dogru].concat(dis).map(function (p) { return { key: p.id, metin: p.ad }; }),
      dogru: dogru.id, dogruMetin: dogru.ad, aciklama: aciklama,
      ipucu: 'Aralık dizilişi aynı kalır, sadece başlangıç perdesi değişir.'
    };
  }
  if (r < 0.75) {
    const yanlislar = [];
    for (let d = 0; d < 20 && yanlislar.length < 3; d++) {
      const y = yanlisYazim(g.notalar);
      const k = JSON.stringify(y);
      if (k !== JSON.stringify(g.notalar) && yanlislar.every(function (x) { return x.k !== k; })) yanlislar.push({ k: k, n: y });
    }
    const genis = g.notalar.length > 5;
    return {
      oge: oge, tip: 'secim',
      soru: { metin: baslik, kucuk: true }, alt: perdesiz ? 'Aynı sesten başlayan dört yazım var. Doğru göçürülmüş olan hangisi?' : 'Doğru yazım hangisi?',
      siklar: [{ key: 'd', porte: { notalar: g.notalar, aralik: genis ? 33 : 38, enAz: genis ? 320 : 250 }, genis: true }]
        .concat(yanlislar.map(function (y, i) { return { key: 'y' + i, porte: { notalar: y.n, aralik: genis ? 33 : 38, enAz: genis ? 320 : 250 }, genis: true }; })),
      dogru: 'd', dogruMetin: g.notalar.map(perdesiz ? notaKisa : perdeAdiNota).join(' – '), aciklama: aciklama, formul: perdesiz ? formul : null,
      ipucu: perdesiz ? 'Her adımda doğal aralığı bul (Mi–Fa ve Si–Do bakiye, diğerleri tanini), gereken aralıkla farkını işarete çevir.' : 'Her sesin perdesini bul, sonra o harfe göre işaretini seç.'
    };
  }
  return {
    oge: oge, tip: 'yer',
    soru: { metin: baslik, kucuk: true }, alt: perdesiz ? 'İlk ses verildi. Aynı aralıklarla kalan sesleri porteye kur' : 'İlk ses verildi. Göçürülmüş diziyi porteye kur',
    yer: { slotlar: g.notalar.map(function (n, i) { return i === 0 ? { sabit: n } : {}; }), palet: 'aeu', beklenen: g.notalar, harfSirali: true },
    dogruMetin: g.notalar.map(function (n) { return perdesiz ? notaKisa(n) : KOMADAN_PERDE[komaOf(n)].ad; }).join(' – '),
    aciklama: aciklama, ipucu: 'Her ses bir sonraki harfe yazılır.', formul: formul
  };
}
let GOCURME_SABIT = null;   // Tekrar: belirli bir yapının göçürme sorusu
function gocurmeOgeSorusu(id) {
  const kim = id.slice(2);
  GOCURME_SABIT = id;
  const asama = MAKAM[kim] ? 'makam' : (CESNI[kim] && CESNI[kim].tur === 'Beşli' ? 'besli' : 'dortlu');
  return gocurmeSorusu(asama, rastgele(['porte', 'kur']), true);
}
function gocurmeUretici(asama, perdesiz) {
  return function (n) { const L = []; for (let i = 0; i < n; i++) L.push(gocurmeSorusu(asama, undefined, perdesiz)); return L; };
}
const GOCURME_ASAMALAR = [
  { id: 'dortlu', ad: 'Dörtlüleri göçür', ikon: '4️⃣', uret: gocurmeUretici('dortlu', true) },
  { id: 'besli', ad: 'Beşlileri göçür', ikon: '5️⃣', uret: gocurmeUretici('besli', true) },
  { id: 'makam', ad: 'Makam dizilerini göçür', ikon: '🏵️', uret: gocurmeUretici('makam', true) },
  { id: 'adlar', ad: 'Perde adlarıyla göçür', ikon: '🏷️', uret: gocurmeUretici(['dortlu', 'besli', 'makam'], false) }
];
// ---- Göçürmenin hesabı (adım adım) ----
// Her harfin oktav içindeki doğal yeri (koma): Do 0, Re 9, Mi 18, Fa 22, Sol 31, La 40, Si 49
function perdeAdiNota(n) { const p = KOMADAN_PERDE[komaOf(n)]; return p ? p.ad : notaMetni(n); }
function notaKisa(n) { return HARF_AD[n.h] + (n.a ? ' ' + isaretAdi(n.a).replace(/ (diyezi|bemolü)$/, function (m) { return m === ' diyezi' ? ' diyez' : ' bemol'; }) : ''); }
// Göçürme: her adımda iki harf arasındaki doğal aralığı (tanini 9 ya da bakiye 4)
// gereken aralıkla karşılaştır; önceki ses işaretliyse onu da hesaba kat. Fark yeni sesin işaretidir.
const ARALIK_ADI = { 1: 'koma', 4: 'bakiye', 5: 'küçük mücenneb', 8: 'büyük mücenneb', 9: 'tanini', 12: 'artık ikili', 13: 'artık ikili' };
const YONELME_EKI = ['’ya', '’ye', '’ye', '’ya', '’e', '’ya', '’ye'];   // Do’ya, Re’ye, Mi’ye, Fa’ya, Sol’e, La’ya, Si’ye
function dogalAralik(n) { return n.h === 2 || n.h === 6 ? 4 : 9; }   // Mi–Fa ve Si–Do bakiye, diğerleri tanini
function gocurmeAdimlari(notalar, perdesiz) {
  const L = [];
  const ilk = notalar[0];
  L.push(perdesiz ? '<li>Başlangıç: <b>' + notaKisa(ilk) + '</b></li>' : '<li>Başlangıç: <b>' + perdeAdiNota(ilk) + '</b> (' + notaKisa(ilk) + ')</li>');
  for (let i = 1; i < notalar.length; i++) {
    const on = notalar[i - 1], n = notalar[i];
    const gereken = komaOf(n) - komaOf(on);
    const dogal = dogalAralik(on), e = aeuFark(on.a), mevcut = dogal - e, fark = gereken - mevcut;
    let s = '<li>' + HARF_AD[on.h] + ' → ' + HARF_AD[n.h] + ': doğal aralık ' + ARALIK_ADI[dogal] + ' (' + dogal + ')';
    if (e) s += ', ama ' + HARF_AD[on.h] + ' ' + Math.abs(e) + ' koma ' + (e > 0 ? 'yükseltilmiş' : 'alçaltılmış') + ' → arada ' + dogal + (e > 0 ? ' − ' : ' + ') + Math.abs(e) + ' = ' + mevcut;
    s += '. Gereken <b>' + (ARALIK_HARF[gereken] || '?') + '</b> (' + ARALIK_ADI[gereken] + ', ' + gereken + '). ';
    const sonuc = fark === 0 ? HARF_AD[n.h] + ' işaretsiz' : HARF_AD[n.h] + YONELME_EKI[n.h] + ' ' + isaretAdi(n.a);
    s += gereken + ' − ' + mevcut + ' = ' + (fark > 0 ? '+' : '') + fark + ' → ' + (perdesiz ? '<b>' + sonuc + '</b></li>' : sonuc + ' → <b>' + perdeAdiNota(n) + '</b></li>');
    L.push(s);
  }
  return '<div class="hesapBaslik">🧮 Hesap</div><ol class="hesap">' + L.join('') + '</ol>';
}
// Perde adı sorulmayan göçürmelerde: arızalı (işaretli) seslerin perde adları dipnot olarak
function arizaDipnotu(notalar) {
  const gor = {};
  const L = [];
  notalar.forEach(function (n) {
    if (!n.a) return;
    const p = KOMADAN_PERDE[komaOf(n)];
    if (!p || gor[p.ad]) return;
    gor[p.ad] = 1;
    L.push(HARF_AD[n.h] + ' ' + isaretAdi(n.a) + ' = <b>' + p.ad + '</b>');
  });
  if (!L.length) return '';
  return '<div class="dipnot">📝 <b>Dipnot · perde adları:</b> ' + L.join(' · ') + '</div>';
}
function formulMetni(araliklar) { return araliklar.map(function (k) { return ARALIK_HARF[k] || '?'; }).join(' '); }
const HARF_ARALIK_TABLOSU = '<div class="harfAralik">' + [['Do', 'Re', 9], ['Re', 'Mi', 9], ['Mi', 'Fa', 4], ['Fa', 'Sol', 9], ['Sol', 'La', 9], ['La', 'Si', 9], ['Si', 'Do', 4]].map(function (x) {
  return '<span class="' + (x[2] === 4 ? 'bakiyeli' : '') + '"><b>' + x[0] + '–' + x[1] + '</b>' + (x[2] === 4 ? 'B · 4' : 'T · 9') + '</span>';
}).join('') + '</div>';

function gocurmeDersi() {
  const rast = CESNI['d-rast'];
  const ornek = gocurPerde(rast.araliklar, PERDE['Dügâh']);
  return [
    { baslik: 'Göçürme nedir?', metin:
      '<p><b>Göçürme</b>, bir dörtlüyü, beşliyi ya da makam dizisini başka bir perdeye taşımaktır. <b>Aralıklar aynı kalır</b>, perdeler değişir.</p>' +
      '<p>Bunun için iki şeyi bilmek yeter: aralıkların kaç koma olduğu ve yan yana iki harf arasındaki doğal aralık.</p>' },
    { baslik: 'Aralıkların koma değerleri', cizim: komaCetveliSVG, metin:
      '<p><b>T</b> tanini = <b>9</b> koma<br><b>K</b> büyük mücenneb = <b>8</b> koma<br><b>S</b> küçük mücenneb = <b>5</b> koma<br><b>B</b> bakiye = <b>4</b> koma<br><b>A</b> artık ikili = <b>12–13</b> koma</p>' +
      '<p>Örnek: Rast dörtlüsü <b>T K S</b>: tanini (9), büyük mücenneb (8), küçük mücenneb (5).</p>' },
    { baslik: 'Harfler arası doğal aralıklar', metin:
      '<p>İşaretsiz iki komşu harf arasındaki aralık hep aynıdır:</p>' + HARF_ARALIK_TABLOSU +
      '<p>Çoğu komşu harf arası <b>tanini</b> (T, 9 koma). Yalnızca <b>Mi–Fa</b> ve <b>Si–Do</b> arası <b>bakiye</b>dir (B, 4 koma); tanini değil.</p>' },
    { baslik: 'Önce yerinde: Rast’ta Rast dörtlüsü', cizim: function () {
        return h('div', { class: 'kartPorte' }, porteSVG({ notalar: rast.notalar, aralik: 38, enAz: 240, etiketler: ['Rast', 'T', 'K', 'S'] }));
      }, metin: gocurmeAdimlari(rast.notalar) +
      '<p>La–Si doğal olarak tanini (9), ama dörtlü burada K (8) istiyor: 8 − 9 = −1 → Si’ye <b>koma bemolü</b>. Si koma bemol = <b>Segâh</b>.</p>' },
    { baslik: 'Dügâh’a göçür: adım adım', cizim: function () {
        return h('div', { class: 'kartPorte' }, porteSVG({ notalar: ornek, aralik: 38, enAz: 240, etiketler: ['Dügâh', 'T', 'K', 'S'] }));
      }, metin: gocurmeAdimlari(ornek) +
      '<p>Aralıklar aynı kalmalı: <b>T K S</b>. Ama Dügâh’tan başlayınca harfler arası doğal aralıklar değişiyor: Si–Do bir bakiye (4). K (8) olması için Do’ya <b>bakiye diyezi</b> gerekiyor (8 − 4 = +4) → <b>Nim Hicaz</b>. Sonra Do zaten 4 koma yükseldiği için Do–Re arası 9 − 4 = 5 kalıyor; bu da istenen S (5), Re işaretsiz kalıyor. Sonuç: <b>' +
      ornek.map(perdeAdiNota).join(' – ') + '</b>.</p>' },
    { baslik: 'Kural', metin:
      '<p>Her adımda:</p><p>1️⃣ Bir sonraki <b>harfi</b> yaz.<br>2️⃣ İki harf arasındaki <b>doğal aralığı</b> bul: tanini (9), Mi–Fa ve Si–Do’da bakiye (4). Önceki ses işaretliyse onu da hesaba kat: diyezliyse aralık o kadar daralır, bemollüyse genişler.<br>3️⃣ <b>Gereken aralıkla</b> karşılaştır: aradaki fark yeni sesin işaretidir.</p>' +
      '<p><b>+1</b> koma diyezi · <b>+4</b> bakiye diyezi · <b>+5</b> küçük mücenneb diyezi · <b>+8</b> büyük mücenneb diyezi<br>Eksi değerler aynı adlı bemoller.</p>' +
      '<p>Fark bu sayılardan biri değilse (ör. +3), yapı o perdeden bu yazımla kurulamaz; başlangıç perdesinin öteki yazımını dene.</p>' }
  ];
}
