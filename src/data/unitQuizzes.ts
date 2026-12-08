// Her ünite için rozet bilgisi ve ünite sonu karma 3 soruluk hızlı sınav
export interface UnitQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const unitBadges: Record<string, { title: string; icon: string }> = {
  kinematik: { title: 'Hareket Ustası', icon: '🏃' },
  'newton-yasalari': { title: 'Newton’un Çırağı', icon: '🍎' },
  'is-ve-enerji': { title: 'Enerji Koruyucusu', icon: '⚡' },
  momentum: { title: 'Çarpışma Uzmanı', icon: '🎱' },
  'dairesel-hareket': { title: 'Yörünge Mühendisi', icon: '🛰️' },
  elektrik: { title: 'Devre Kurucusu', icon: '🔌' },
  'dalgalar-ve-optik': { title: 'Dalga Sörfçüsü', icon: '🌊' },
  'donme-ve-tork': { title: 'Denge Ustası', icon: '⚖️' },
  manyetizma: { title: 'Faraday’ın İzinde', icon: '🧲' },
  'termodinamik-modern': { title: 'Einstein’ın Çırağı', icon: '⚛️' },
  akiskanlar: { title: 'Arşimet’in Varisi', icon: '💧' },
  'harmonik-hareket': { title: 'Rezonans Ustası', icon: '〰️' },
  'ozel-gorelilik': { title: 'Uzay-Zaman Yolcusu', icon: '🚀' },
  kuantum: { title: 'Kuantum Kâşifi', icon: '⚛️' },
  'nukleer-fizik': { title: 'Çekirdek Mühendisi', icon: '☢️' },
  astrofizik: { title: 'Kozmos Gözlemcisi', icon: '🌌' },
  'geometrik-optik': { title: 'Optik Ustası', icon: '🔍' },
  'alternatif-akim': { title: 'Maxwell’in Varisi', icon: '📡' },
  'yari-iletkenler': { title: 'Silikon Mimarı', icon: '💻' },
  'parcacik-fizigi': { title: 'Standart Model Ustası', icon: '🧬' },
  'madde-ve-ozellikleri': { title: 'Madde Kâşifi', icon: '🧪' },
  'isi-ve-sicaklik': { title: 'Kalorimetre Ustası', icon: '🌡️' },
  'dalga-optigi': { title: 'Girişim Mimarı', icon: '🌈' },
  'genel-gorelilik': { title: 'Uzay-Zaman Bükücü', icon: '🕳️' },
  'kaos-ve-entropi': { title: 'Kaos Kâşifi', icon: '🦋' },
};

export const unitQuizzes: Record<string, UnitQuestion[]> = {
  kinematik: [
    { q: 'Bir $v$–$t$ grafiğinin eğimi ve altındaki alan sırasıyla neyi verir?', options: ['İvme ve yer değiştirme', 'Yer değiştirme ve ivme', 'Hız ve kuvvet', 'Konum ve sürat'], answer: 0, explanation: '$v$–$t$ grafiğinin eğimi ivmeyi, altındaki alan ise yer değiştirmeyi verir.' },
    { q: 'Yukarı atılan bir top en tepe noktasındayken hızı ve ivmesi nedir?', options: ['Hız 0, ivme 0', 'Hız 0, ivme aşağı g', 'Hız v₀, ivme 0', 'Hız 0, ivme yukarı g'], answer: 1, explanation: 'Tepede anlık hız sıfırdır ama yerçekimi hep etki ettiği için ivme aşağı yönde $g$ değerindedir.' },
    { q: 'Eğik atışta aynı hızla atılan bir cismin yatay menzili hangi açıda en büyüktür? (hava direnci yok)', options: ['30°', '45°', '60°', '90°'], answer: 1, explanation: '$R = v_0^2 \\sin(2\\theta)/g$ olduğundan $\\sin 90^\\circ = 1$ için $\\theta = 45^\\circ$ en büyük menzili verir.' },
  ],
  'newton-yasalari': [
    { q: 'Sabit hızla düz yolda giden bir araca etki eden net kuvvet nedir?', options: ['Ağırlığına eşittir', 'Hızla doğru orantılıdır', 'Sıfırdır', 'Sürtünmeden büyüktür'], answer: 2, explanation: 'Hız sabit ise ivme $a = 0$, dolayısıyla $F_{net} = ma = 0$ olur.' },
    { q: 'Etki–tepki kuvvetleri neden birbirini yok etmez?', options: ['Büyüklükleri farklıdır', 'Farklı cisimlere etki ederler', 'Aynı yöndedirler', 'Biri daha sonra oluşur'], answer: 1, explanation: 'Etki ve tepki her zaman farklı iki cisme etki ettiği için aynı cismin net kuvvetinde toplanmaz.' },
    { q: 'Eğik düzlemdeki bloğun kaymaya başlama koşulu hangisidir?', options: ['$\\tan\\theta > \\mu_s$', '$\\sin\\theta > m$', '$\\cos\\theta > \\mu_s$', 'Kütle büyük olmalıdır'], answer: 0, explanation: '$mg\\sin\\theta > \\mu_s mg\\cos\\theta \\Rightarrow \\tan\\theta > \\mu_s$; kütleden bağımsızdır.' },
  ],
  'is-ve-enerji': [
    { q: 'Bir arabanın hızı 2 katına çıkarsa aynı fren kuvvetiyle durma mesafesi kaç katına çıkar?', options: ['2 katına', '3 katına', '4 katına', 'Değişmez'], answer: 2, explanation: '$E_k = \\frac{1}{2}mv^2$ olduğundan kinetik enerji ve fren mesafesi $4$ katına çıkar.' },
    { q: 'Yatay yolda çantayı sabit yükseklikte taşıyan kişinin yukarı kuvveti kaç Joule iş yapar?', options: ['0 J', 'mgh', 'F·d', 'Negatif iş'], answer: 0, explanation: 'Kuvvet yer değiştirmeye dik ($90^\\circ$) olduğu için yapılan fiziksel iş sıfırdır.' },
    { q: 'Elektrik faturasındaki kWh hangi büyüklüğün birimidir?', options: ['Güç', 'Enerji', 'Gerilim', 'Akım'], answer: 1, explanation: 'Güç × zaman = Enerji ($1\\ \\text{kWh} = 3{,}6\\ \\text{MJ}$).' },
  ],
  momentum: [
    { q: 'Otomobildeki hava yastığı çarpışma sırasında hangi büyüklüğü azaltarak hayat kurtarır?', options: ['İtmeyi', 'Momentum değişimini', 'Ortalama çarpışma kuvvetini', 'Arabanın kütlesini'], answer: 2, explanation: 'İtme ($\\Delta p$) aynıdır; hava yastığı durma süresini ($\\Delta t$) uzatarak kuvveti azaltır.' },
    { q: 'Dış kuvvetin olmadığı tam esnek olmayan (yapışan) çarpışmada hangisi korunur?', options: ['Yalnızca kinetik enerji', 'Yalnızca toplam momentum', 'Hem momentum hem kinetik enerji', 'Hiçbiri'], answer: 1, explanation: 'Kinetik enerjinin bir kısmı ısıya dönüşür ama toplam momentum daima korunur.' },
    { q: 'Eşit kütleli iki bilardo topu tam esnek ve merkezi çarpışırsa ne olur?', options: ['Birbirine yapışırlar', 'Hızlarını takas ederler', 'İkisi de durur', 'Hızları 2 katına çıkar'], answer: 1, explanation: 'Eşit kütleli tam esnek çarpışmada cisimler hızlarını birbirleriyle değiştirir.' },
  ],
  'dairesel-hareket': [
    { q: 'İpe bağlı dönen taşta ip koptuğu anda taş hangi yönde gider?', options: ['Merkezden dışarı düz', 'Çembere teğet düz', 'Merkeze doğru', 'Spiral çizerek'], answer: 1, explanation: 'Net kuvvet sıfırlandığı için taş o andaki teğet hız vektörü doğrultusunda düz gider.' },
    { q: 'Yatay virajda arabayı döndüren merkezcil kuvveti ne sağlar?', options: ['Ağırlık', 'Normal kuvvet', 'Statik sürtünme kuvveti', 'Merkezkaç kuvveti'], answer: 2, explanation: 'Lastikler ile asfalt arasındaki statik sürtünme merkeze doğru etki eder.' },
    { q: 'İki gezegen arasındaki uzaklık 2 katına çıkarsa kütle çekim kuvveti nasıl değişir?', options: ['2 kat azalır', '4 kat azalır', '2 kat artar', 'Değişmez'], answer: 1, explanation: 'Ters kare yasası ($F \\propto 1/r^2$) gereği kuvvet $2^2 = 4$ kat azalır.' },
  ],
  elektrik: [
    { q: 'Sabit bir $R$ direncinin uçlarındaki gerilim 2 katına çıkarsa harcadığı güç nasıl değişir?', options: ['2 katına çıkar', '4 katına çıkar', 'Yarıya iner', 'Değişmez'], answer: 1, explanation: '$P = V^2/R$ olduğundan gerilim 2 katına çıkınca güç $4$ katına çıkar.' },
    { q: 'Paralel bir devreye yeni bir ampul eklenirse eşdeğer direnç ve ana kol akımı nasıl değişir?', options: ['Direnç artar, akım azalır', 'Direnç azalır, akım artar', 'İkisi de değişmez', 'Direnç azalır, akım azalır'], answer: 1, explanation: 'Yeni paralel kol toplam direnci küçültür ve ana kol akımını artırır.' },
    { q: 'Elektrik alan çizgilerinin yönü nasıldır?', options: ['Eksi yükten artı yüke', 'Artı yükten dışa, eksi yüke içe', 'Her zaman yukarı', 'Yüklere paralel çember'], answer: 1, explanation: 'Elektrik alanı pozitif yüklerden dışarı çıkar, negatif yüklere doğru girer.' },
  ],
  'dalgalar-ve-optik': [
    { q: 'Bir dalganın yayılma hızı yalnızca neye bağlıdır?', options: ['Frekansa', 'Genliğe', 'Ortamın özelliklerine', 'Dalga boyuna'], answer: 2, explanation: 'Dalga hızı yalnızca ortama, frekans ise yalnızca kaynağa bağlıdır.' },
    { q: 'Sana doğru yaklaşan bir ambulansın siren sesi nasıl duyulur?', options: ['Daha ince (yüksek frekans)', 'Daha kalın (düşük frekans)', 'Aynı frekansta', 'Hiç duyulmaz'], answer: 0, explanation: 'Doppler olayı gereği yaklaşan kaynakta dalgalar sıkışır ve frekans artar.' },
    { q: 'Işığın tam yansıma yapabilmesi için hangi ortamdan hangisine geçmeye çalışması gerekir?', options: ['Az yoğundan çok yoğuna', 'Çok yoğundan az yoğuna', 'Eşit yoğunluklu ortamlara', 'Fark etmez'], answer: 1, explanation: 'Tam yansıma yalnızca $n_1 > n_2$ (çok yoğundan az yoğuna) ve $\\theta_1 > \\theta_{\\text{sınır}}$ iken olur.' },
  ],
  'donme-ve-tork': [
    { q: 'Aynı kütleli ve yarıçaplı dolu küre ile içi boş halka rampadan yuvarlanırsa hangisi kazanır?', options: ['İçi boş halka', 'Dolu küre', 'Berabere kalırlar', 'Açıya bağlıdır'], answer: 1, explanation: 'Dolu kürenin eylemsizlik momenti daha küçük ($\\frac{2}{5}mR^2 < mR^2$) olduğu için her zaman kazanır.' },
    { q: 'Dönen buz patencisi kollarını kapatınca hangisi **sabit kalır**?', options: ['Eylemsizlik momenti I', 'Açısal hız ω', 'Açısal momentum L', 'Dönme kinetik enerjisi'], answer: 2, explanation: 'Dış tork sıfır olduğundan $L = I\\omega$ sabit kalır; $I$ küçülür, $\\omega$ ve $E_k$ artar.' },
    { q: 'Kuvvetin uzantısı dönme ekseninden geçiyorsa oluşturduğu tork nedir?', options: ['Maksimumdur', 'Sıfırdır', 'Negatiftir', 'F·r kadardır'], answer: 1, explanation: 'Dik uzaklık $r_\\perp = 0$ olduğundan tork sıfırdır.' },
  ],
  manyetizma: [
    { q: 'Düzgün manyetik alana dik giren yüklü parçacığa etki eden manyetik kuvvet kaç Joule iş yapar?', options: ['0 J', 'qvB·r', '½mv²', 'Negatif iş'], answer: 0, explanation: 'Manyetik kuvvet daima hıza diktir ($F_B \\perp v$), bu yüzden asla iş yapmaz ve sürati değiştirmez.' },
    { q: 'Paralel iki telden zıt yönlerde akım geçerse teller birbirine ne yapar?', options: ['Çeker', 'İter', 'Etkileşmez', 'Döner'], answer: 1, explanation: 'Paralel tellerde aynı yönlü akımlar çeker, zıt yönlü akımlar iter.' },
    { q: 'Faraday yasasına göre bobinde indüksiyon akımı oluşması için ne gerekir?', options: ['Mıknatısın bobinde durması', 'Manyetik akının zamanla değişmesi', 'Pilin bağlı olması', 'Bobinin soğutulması'], answer: 1, explanation: '$\\varepsilon = -N\\Delta\\Phi/\\Delta t$: akım yalnızca akı değişirken oluşur.' },
  ],
  'termodinamik-modern': [
    { q: 'İdeal gaz yasasında ($PV = nRT$) sıcaklık hangi birimde kullanılmalıdır?', options: ['Santigrat (°C)', 'Fahrenheit (°F)', 'Kelvin (K)', 'Fark etmez'], answer: 2, explanation: 'Gaz yasaları ve Carnot veriminde sıcaklık her zaman mutlak ölçek olan Kelvin cinsinden yazılır.' },
    { q: '$600\\ \\text{K}$ ile $300\\ \\text{K}$ arasında çalışan bir ısı makinesinin maksimum verimi nedir?', options: ['%25', '%50', '%75', '%100'], answer: 1, explanation: '$\\eta_{\\text{Carnot}} = 1 - 300/600 = 0{,}5 = \\%50$.' },
    { q: 'Fotoelektrik olayda metalden elektron kopup kopmayacağını hangisi belirler?', options: ['Işığın şiddeti (parlaklığı)', 'Işığın frekansı (rengi)', 'Işığın tutulma süresi', 'Levhanın kalınlığı'], answer: 1, explanation: 'Tek bir fotonun enerjisi $E = hf$ eşik enerjisini ($\\phi$) aşmalıdır; bunu ışığın frekansı belirler.' },
  ],
  akiskanlar: [
    { q: 'Su yüzeyinde dengede yüzen $30\\ \\text{N}$ ağırlığındaki bir cisme etki eden kaldırma kuvveti nedir?', options: ['30 N’dan büyük', 'Tam 30 N', '30 N’dan küçük', 'Sıfır'], answer: 1, explanation: 'Yüzen cisim dengededir, dolayısıyla $F_k = G = 30\\ \\text{N}$.' },
    { q: 'Yatay bir su borusu daraldığında, dar kısımda suyun hızı ve basıncı nasıl değişir?', options: ['Hız artar, basınç artar', 'Hız artar, basınç azalır', 'Hız azalır, basınç artar', 'Değişmez'], answer: 1, explanation: 'Süreklilik gereği hız artar, Bernoulli ilkesi gereği basınç azalır.' },
    { q: 'Hidrolik krikoda büyük pistonun alanı küçüğün $10$ katıysa kuvvet ve yükselme mesafesi nasıl değişir?', options: ['Kuvvet 10 kat artar, yol 10 kat azalır', 'İkisi de 10 kat artar', 'Kuvvet 10 kat azalır, yol 10 kat artar', 'Değişmez'], answer: 0, explanation: 'Pascal prensibi kuvveti $10$ kat büyütür; işin korunumu gereği yol $10$ kat kısalır.' },
  ],
  'harmonik-hareket': [
    { q: 'Basit harmonik harekette cisim denge konumundan ($x = 0$) geçerken hız ve ivme nedir?', options: ['Hız 0, ivme maks', 'Hız maks, ivme 0', 'İkisi de maks', 'İkisi de 0'], answer: 1, explanation: 'Denge konumunda $F = -kx = 0$ olduğundan ivme 0, hız ise maksimumdur.' },
    { q: 'Basit sarkacın ip uzunluğu $4$ katına çıkarılırsa periyodu kaç katına çıkar?', options: ['2 katına', '4 katına', 'Yarıya iner', 'Değişmez'], answer: 0, explanation: '$T = 2\\pi\\sqrt{L/g}$ olduğundan $L$ $4$ katına çıkınca $T$ $\\sqrt{4} = 2$ katına çıkar.' },
    { q: 'Rezonans hangi koşulda gerçekleşir?', options: ['Sürtünme maksimumken', 'Dış itme frekansı doğal frekansa eşitken ($f = f_0$)', 'Kütle sıfırken', 'Hız sabitken'], answer: 1, explanation: 'Dış etki sistemin doğal frekansıyla eşleştiğinde ($f = f_0$) salınım genliği maksimum olur.' },
  ],
  'ozel-gorelilik': [
    { q: 'Işık hızına yakın hareket eden bir uzay gemisindeki saat, Dünya’daki gözlemciye göre nasıl işler?', options: ['Daha hızlı', 'Daha yavaş ($\\Delta t = \\gamma \\Delta t_0$)', 'Aynı hızda', 'Geriye doğru'], answer: 1, explanation: 'Zaman genişlemesi gereği hareketli saat durgun gözlemciye göre $\\gamma$ kat daha yavaş işler.' },
    { q: 'Yatay doğrultuda $0{,}8c$ hızla giden bir uzay gemisinin hangi boyutu kısalır?', options: ['Tüm boyutları eşit kısalır', 'Yalnızca yüksekliği kısalır', 'Yalnızca hareket doğrultusundaki boyu ($L = L_0/\\gamma$)', 'Hiçbir boyutu değişmez'], answer: 2, explanation: 'Boy kısalması yalnızca hareket ekseni boyunca gerçekleşir; dik boyutlar değişmez.' },
    { q: 'Kütlesi olan bir cisim neden ışık hızına ($v = c$) ulaşamaz?', options: ['Hız $c$’ye yaklaştıkça gereken kinetik enerji sonsuza gider', 'Uzayda sürtünme artar', 'Kütle sıfıra düşer', 'Zaman hızlanır'], answer: 0, explanation: '$E_k = (\\gamma - 1)mc^2$ ifadesinde $v \\to c$ iken $\\gamma \\to \\infty$ olur; sonsuz enerji gerekir.' },
  ],
  kuantum: [
    { q: 'Bir elektronun momentumu $2$ katına çıkarılırsa de Broglie dalga boyu ($\\lambda = h/p$) nasıl değişir?', options: ['2 katına çıkar', 'Yarıya iner', '4 katına çıkar', 'Değişmez'], answer: 1, explanation: '$\\lambda = h / p$ olduğundan momentum $2$ katına çıkınca dalga boyu yarıya iner.' },
    { q: 'Heisenberg belirsizlik ilkesine göre konum belirsizliği $\\Delta x$ küçüldükçe momentum belirsizliği $\\Delta p$ nasıl değişir?', options: ['Büyür', 'Küçülür', 'Sıfırlanır', 'Değişmez'], answer: 0, explanation: '$\\Delta x \\cdot \\Delta p \\ge \\hbar / 2$ olduğundan $\\Delta x$ küçüldükçe $\\Delta p$ büyümek zorundadır.' },
    { q: 'Taban enerjisi $E_1$ olan 1B sonsuz kuantum kuyusunda $n = 3$ seviyesinin enerjisi nedir?', options: ['$3E_1$', '$6E_1$', '$9E_1$', '$E_1/3$'], answer: 2, explanation: '$E_n = n^2 E_1$ olduğundan $n = 3$ için $E_3 = 3^2 E_1 = 9E_1$ olur.' },
  ],
  'nukleer-fizik': [
    { q: 'Hangi radyoaktif ışımada çekirdeğin proton sayısı ($Z$) ve kütle numarası ($A$) değişmez?', options: ['Alfa ($\\alpha$)', 'Beta ($\\beta^-$)', 'Gama ($\\gamma$)', 'Hepsinde değişir'], answer: 2, explanation: 'Gama ışıması yüksüz ve kütlesiz bir fotondur; çekirdeğin $Z$ ve $A$ değerlerini değiştirmez.' },
    { q: 'Nükleon başına bağlanma enerjisi ($B/A$) eğrisinin en kararlı zirvesi hangi çekirdektedir?', options: ['Hidrojen ($^1\\text{H}$)', 'Demir-56 ($^{56}\\text{Fe}$)', 'Uranyum-235 ($^{235}\\text{U}$)', 'Karbon-12 ($^{12}\\text{C}$)'], answer: 1, explanation: '$^{56}\\text{Fe}$, nükleon başına yaklaşık $8{,}79\\ \\text{MeV}$ ile en kararlı çekirdek zirvesidir.' },
    { q: 'Nükleer güç reaktörlerinde kontrol çubukları ne işe yarar?', options: ['Fazla nötronları soğurarak tepkimeyi dengede tutar', 'Uranyum üretir', 'Suyu ısıtır', 'Proton hızlandırır'], answer: 0, explanation: 'Bor/kadmiyum kontrol çubukları fazla nötronları yutarak zincir tepkimesini kritik düzeyde tutar.' },
  ],
  astrofizik: [
    { q: 'Güneş çevresinde yarı büyük ekseni $a = 4\\ \\text{AU}$ olan bir gezegenin periyodu ($T^2 = a^3$) kaç yıldır?', options: ['4 yıl', '8 yıl', '16 yıl', '64 yıl'], answer: 1, explanation: '$T^2 = 4^3 = 64 \\implies T = 8\\ \\text{yıl}$.' },
    { q: 'Hangi renkte parlayan bir yıldızın yüzey sıcaklığı en yüksektir?', options: ['Kırmızı', 'Turuncu', 'Sarı', 'Mavi-beyaz'], answer: 3, explanation: 'Wien yasası gereği en kısa dalga boylu mavi-beyaz yıldızlar en sıcaktır.' },
    { q: 'Hubble yasasına ($v = H_0 d$) göre bizden $2$ kat daha uzaktaki bir galaksi kaç kat hızlı uzaklaşır?', options: ['Aynı hızda', '2 kat hızlı', '4 kat hızlı', 'Yarı hızda'], answer: 1, explanation: 'Uzaklaşma hızı uzaklıkla doğrudan orantılıdır: $v = H_0 d$.' },
  ],
  'geometrik-optik': [
    { q: 'Tümsek aynada cisim aynanın önünde nerede olursa olsun görüntü nasıldır?', options: ['Gerçek, ters, büyük', 'Sanal, düz, küçük', 'Sanal, düz, büyük', 'Gerçek, ters, eşit boy'], answer: 1, explanation: 'Tümsek ayna ($f < 0$) her konumda ayna arkasında sanal, düz ve cisimden küçük görüntü verir.' },
    { q: 'İnce kenarlı bir merceğin büyüteç olarak çalışıp düz ve büyük görüntü vermesi için cisim nereye konmalıdır?', options: ['$2F$ dışına', 'Tam $2F$ noktasına', '$F$ ile $2F$ arasına', 'Odak ile mercek arasına ($d_o < f$)'], answer: 3, explanation: 'Cisim odak içine ($d_o < f$) alındığında sanal, düz ve büyümüş görüntü oluşur.' },
    { q: 'Miyop (uzağı bulanık gören) bir göz hangi tür mercekle düzeltilir?', options: ['İnce kenarlı (+) mercek', 'Kalın kenarlı (−) mercek', 'Düz cam', 'Çukur ayna'], answer: 1, explanation: 'Miyop gözde odak retinanın önüne düşer; kalın kenarlı (−) mercek ışınları açarak odağı retinaya taşır.' },
  ],
  'alternatif-akim': [
    { q: 'Paralel plakalı bir sığacın plakaları arasındaki uzaklık yarıya indirilirse sığası ($C = \\varepsilon A/d$) nasıl değişir?', options: ['Yarıya iner', '2 katına çıkar', '4 katına çıkar', 'Değişmez'], answer: 1, explanation: '$C = \\varepsilon A/d$ olduğundan $d$ yarıya inince sığa $2$ katına çıkar.' },
    { q: 'İdeal bir transformatörün girişine sabit doğru akım (pil) bağlanırsa çıkış gerilimi ne olur?', options: ['2 katına çıkar', 'Sabit kalır', 'Sıfır (0 V) olur', 'Yarıya iner'], answer: 2, explanation: 'Transformatör yalnızca değişen manyetik akı (AC) ile çalışır; sabit DC’de çıkış 0 V olur.' },
    { q: 'Radyo dalgaları ile gama ışınlarının boşluktaki yayılma hızları nasıl karşılaştırılır?', options: ['Gama çok daha hızlıdır', 'Radyo daha hızlıdır', 'İkisi de tam aynı c hızıyla yayılır', 'Frekansa göre değişir'], answer: 2, explanation: 'Tüm elektromanyetik dalgalar boşlukta aynı $c = 3 \\times 10^8\\ \\text{m/s}$ hızıyla yayılır.' },
  ],
  'yari-iletkenler': [
    { q: 'Sıcaklık artırıldığında saf bir yarı iletkenin (Silisyum) elektrik iletkenliği nasıl değişir?', options: ['Azalır', 'Artar', 'Değişmez', 'Sıfırlanır'], answer: 1, explanation: 'Isındıkça daha fazla elektron yasak aralığı ($E_g$) aşıp iletim bandına geçer ve iletkenlik artar.' },
    { q: 'İdeal bir p–n diyot devrede hangi bağlantıda akım geçirir?', options: ['Ters polarmada', 'Doğru polarmada (p → +, n → −)', 'Her iki yönde', 'Hiçbir yönde'], answer: 1, explanation: 'Doğru polarmada tüketim bölgesi daralır ve eşik gerilimi aşılınca akım akar.' },
    { q: 'Süperiletkenin kritik sıcaklığın ($T_c$) altında manyetik alanı içinden dışarı atmasına ne ad verilir?', options: ['Fotoelektrik etki', 'Meissner etkisi', 'Doppler olayı', 'Rezonans'], answer: 1, explanation: 'Meissner etkisi süperiletkenlerin mükemmel diyamanyetik davranarak mıknatısı havada tutmasını sağlar.' },
  ],
  'parcacik-fizigi': [
    { q: 'Proton ($uud$) ve nötron ($udd$) hangi parçacık ailesine aittir?', options: ['Lepton', 'Baryon (3 kuarklı hadron)', 'Mezon', 'Ayar bozonu'], answer: 1, explanation: '$3$ kuarktan oluşan hadronlara baryon denir; proton ve nötron baryon ailesindedir.' },
    { q: 'Güçlü nükleer kuvvetin taşıyıcı (aracı) bozonu hangisidir?', options: ['Foton', 'Gluon', 'W bozonu', 'Higgs bozonu'], answer: 1, explanation: 'Kuarkları birbirine bağlayan güçlü nükleer kuvvetin aracı parçacığı gluon ($g$)’dur.' },
    { q: 'Standart Model’de temel parçacıklara kütle kazandıran alanın 2012’de CERN’de keşfedilen parçacığı hangisidir?', options: ['Nötrino', 'Pozitron', 'Higgs bozonu', 'Pion'], answer: 2, explanation: 'Higgs alanı kuark, lepton ve W/Z bozonlarına kütle verir; kuantumu Higgs bozonudur ($125\\ \\text{GeV}$).' },
  ],
  'madde-ve-ozellikleri': [
    { q: 'Sabit sıcaklıkta saf bir sıvının kütlesi $2$ katına çıkarılırsa özkütlesi ($d$) nasıl değişir?', options: ['2 katına çıkar', 'Yarıya iner', 'Değişmez', '4 katına çıkar'], answer: 2, explanation: 'Özkütle madde miktarına bağlı değildir; $m$ ve $V$ birlikte 2 katına çıkar, $d$ sabit kalır.' },
    { q: 'Su dolu bir kaba daha ince bir cam boru daldırılırsa kılcallık yükselmesi ($h$) nasıl değişir?', options: ['Azalır', 'Artar ($h \\propto 1/r$)', 'Değişmez', 'Alçalır'], answer: 1, explanation: 'Boru yarıçapı küçüldükçe kılcallık yükselmesi ters orantılı olarak artar.' },
    { q: 'Ayrıtları $2$ katına çıkarılan bir küpün kendi ağırlığına karşı dayanıklılığı nasıl değişir?', options: ['Yarıya iner ($1/2$)', '2 katına çıkar', '4 katına çıkar', 'Değişmez'], answer: 0, explanation: '$D \\propto A/V \\propto 1/h$ olduğundan boyutlar $2$ kat artınca dayanıklılık yarıya iner.' },
  ],
  'isi-ve-sicaklik': [
    { q: 'Saf bir katı erirken sıcaklığı ve iç potansiyel enerjisi nasıl değişir?', options: ['Sıcaklık artar, potansiyel sabit', 'Sıcaklık sabit, potansiyel artar', 'İkisi de artar', 'İkisi de azalır'], answer: 1, explanation: 'Hâl değişimi sırasında sıcaklık sabit kalır; alınan ısı bağları kırmaya (potansiyel enerjiye) gider.' },
    { q: 'Güneş’in ısısı uzay boşluğunu aşarak Dünya’ya hangi yolla ulaşır?', options: ['İletim', 'Konveksiyon', 'Işıma (Radyasyon)', 'Kılcallık'], answer: 2, explanation: 'Boşlukta ısı yalnızca elektromanyetik dalgalarla (ışıma) yayılır.' },
    { q: 'Ortasında delik bulunan metal bir levha ısıtılırsa delik nasıl değişir?', options: ['Küçülür', 'Büyür', 'Değişmez', 'Kapanır'], answer: 1, explanation: 'Isıtılan levha tüm boyutlarıyla (içindeki delik dâhil) aynı oranda büyür.' },
  ],
  'dalga-optigi': [
    { q: 'Young çift yarık deneyinde kırmızı yerine mor ışık kullanılırsa saçak aralığı ($\\Delta x$) nasıl değişir?', options: ['Artar', 'Azalır', 'Değişmez', 'Sıfırlanır'], answer: 1, explanation: '$\\Delta x = L\\lambda/d$; mor ışığın dalga boyu küçük olduğu için $\\Delta x$ azalır.' },
    { q: 'Tek yarıkta kırınımda merkezi aydınlık saçağın genişliği yan saçakların kaç katıdır?', options: ['Aynı ($1\\times$)', '2 katı ($2\\Delta x$)', '3 katı', 'Yarısı'], answer: 1, explanation: 'Tek yarık kırınımında merkezi aydınlık saçak daima $2\\Delta x$ genişliğindedir.' },
    { q: 'Polarizasyon olayı ışığın hangi özelliğini kanıtlar?', options: ['Boyuna dalga olduğunu', 'Enine dalga olduğunu', 'Sesle aynı hızda gittiğini', 'Kütlesi olduğunu'], answer: 1, explanation: 'Yalnızca enine dalgalar polarize edilebilir (ses boyuna olduğu için polarize edilemez).' },
  ],
  'genel-gorelilik': [
    { q: 'Einstein’ın Eşdeğerlik İlkesine göre serbest düşen kapalı bir asansördeki gözlemci ne hisseder?', options: ['Ağırlığı 2 katına çıkar', 'Ağırlıksızlık (yerçekimsiz ortamla ayırt edilemez)', 'Tavana yapışır', 'Işık yukarı sapar'], answer: 1, explanation: 'Serbest düşme yerel olarak kütle çekimini ortadan kaldırır; ivmeli referans sistemiyle kütle çekimi yerel olarak eşdeğerdir.' },
    { q: 'Bir kara deliğin olay ufkuna ($r \\to R_s$) yaklaşan saatin uzak gözlemciye göre işleyişi nasıl değişir?', options: ['Hızlanır', 'Yavaşlar ve ufukta durmuş gibi görünür', 'Değişmez', 'Geriye akar'], answer: 1, explanation: '$\\Delta t_r = \\Delta t_\\infty\\sqrt{1 - R_s/r}$ olduğundan $r \\to R_s$ iken zaman akışı durma noktasına yavaşlar.' },
    { q: 'LIGO dedektörü kütle çekim dalgalarını hangi yöntemle tespit etmiştir?', options: ['Radyo teleskoplarla', '4 km’lik dik lazer interferometre kollarındaki mikroskobik uzunluk farkıyla', 'Sismograflarla', 'X-ışını uydularıyla'], answer: 1, explanation: 'Geçen kütle çekim dalgası bir kolu uzatıp dik kolu kısaltır ($h = \\Delta L / L \\sim 10^{-21}$) ve lazer girişim deseni kayar.' },
  ],
  'kaos-ve-entropi': [
    { q: 'Boltzmann entropisi $S = k_B \\ln\\Omega$ formülündeki $\\Omega$ neyi ifade eder?', options: ['Sıcaklığı', 'Aynı makro-duruma karşılık gelen mikro-durum sayısını', 'Kinetik enerjiyi', 'Hacmi'], answer: 1, explanation: '$\\Omega$ erişilebilir mikro-durumların sayısıdır; sistem en büyük $\\Omega$’ya (maksimum entropiye) sürüklenir.' },
    { q: 'Deterministik bir sistemin kaotik olduğunu kanıtlayan nicel ölçüt hangisidir?', options: ['Rastgele gürültü içermesi', 'En büyük Lyapunov üssünün pozitif olması ($\\lambda > 0$)', 'Enerjinin sıfır olması', 'Sürtünmesiz olması'], answer: 1, explanation: '$\\lambda > 0$ ise başlangıç farkı $\\delta(t) \\approx \\delta_0 e^{\\lambda t}$ biçiminde üstel büyür (Kelebek Etkisi).' },
    { q: 'Sürekli ve özerk bir dinamik sistemde kaosun oluşması için faz uzayı en az kaç boyutlu olmalıdır?', options: ['1', '2', '3', '5'], answer: 2, explanation: 'Poincaré–Bendixson teoremine göre 2 boyutlu düzlemde yörüngeler kesişemediğinden kaos için en az 3 boyut gerekir.' },
  ],
};
