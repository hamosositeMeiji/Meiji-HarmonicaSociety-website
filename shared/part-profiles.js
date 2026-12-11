const partData = {
      harmonica: { name: "ハーモニカ", english: "HARMONICA", image: "images/harmonica.avif", fallback: "images/HARMONICA-SAMPLE.svg", role: "01 / MELODY", intro: "ハモソの主役。主にメロディーを担当します。", detail: "穴に息を吹き込んだり吸ったりすることで音が出る楽器です。たくさんの音が重なったときの一体感も、ハーモニカならではの魅力です。", group: "フルート、クラリネットとともに、曲のメロディーを中心に担う『前パ』の一つです。" },
      flute: { name: "フルート", english: "FLUTE", image: "images/flute.avif", fallback: "images/FLUTE-SAMPLE.svg", role: "02 / MELODY", intro: "高音を担当し、きらきらと美しい音色を響かせます。", detail: "メロディーだけでなく、伴奏やコーラスも担当します。曲に合わせて、さまざまな表情をつくるパートです。", group: "ハーモニカ、クラリネットとともに、曲のメロディーを中心に担う『前パ』の一つです。" },
      clarinet: { name: "クラリネット", english: "CLARINET", image: "images/cla.avif", fallback: "images/CLARINET-SAMPLE.svg", role: "03 / MELODY", intro: "メロディーから伴奏、時にはソロまで。幅広く活躍するパートです。", detail: "いろいろな役割をこなし、深みのある音色も特徴です。曲ごとに違う役割に挑戦できる楽しさがあります。", group: "ハーモニカ、フルートとともに、曲のメロディーを中心に担う『前パ』の一つです。" },
      keyboard: { name: "キーボード", english: "KEYBOARD", image: "images/keyboard.avif", fallback: "images/KEYBOARD-SAMPLE.svg", role: "04 / HARMONY", intro: "ピアノやシンセサイザー、アコーディオンで音の広がりをつくります。", detail: "伴奏だけでなく、曲によってはソロを担当することもあります。多彩な音色でバンドを彩るパートです。", group: "ギター、ベース、パーカッションとともに、後ろから演奏を支える『コンボ』の一つです。" },
      guitar: { name: "ギター", english: "GUITAR", image: "images/guitar.avif", fallback: "images/GUITAR-SAMPLE.svg", role: "05 / HARMONY", intro: "メロディーを支え、ときには印象的なフレーズやソロも奏でます。", detail: "曲の雰囲気をつくる名脇役であり、コンボの華でもあります。さまざまな曲で活躍するパートです。", group: "キーボード、ベース、パーカッションとともに、後ろから演奏を支える『コンボ』の一つです。" },
      bass: { name: "ベース", english: "BASS", image: "images/bass.avif", fallback: "images/BASS-SAMPLE.svg", role: "06 / LOW END", intro: "低音で全体をしっかり支える、縁の下の力持ちです。", detail: "曲の土台をつくりながら、ときにはぐっと目立つフレーズも担当します。バンド全体を前に進める存在です。", group: "キーボード、ギター、パーカッションとともに、後ろから演奏を支える『コンボ』の一つです。" },
      percussion: { name: "パーカッション", english: "PERCUSSION", image: "images/par.avif", fallback: "images/PERCUSSION-SAMPLE.svg", role: "07 / RHYTHM", intro: "ドラムを中心に、演奏のリズムと勢いをつくるパートです。", detail: "グロッケンやタンバリンなど、さまざまな小物楽器でも演奏を盛り上げます。曲に合う音を選ぶ楽しさがあります。", group: "キーボード、ギター、ベースとともに、後ろから演奏を支える『コンボ』の一つです。" },
      other: { name: "その他の楽器", english: "OTHER INSTRUMENTS", image: "images/sonota.jpg", fallback: "images/OTHER-SAMPLE.svg", role: "08 / COLORS", intro: "マリンバなど、曲に彩りを加える楽器も活躍します。", detail: "ハモソでは編成や曲に応じてさまざまな楽器を取り入れています。音色の違いが、演奏に豊かな表情を加えます。", group: "曲に合わせて必要な音色を加え、バンド全体の表現の幅を広げます。" }
    };
const partProfileFields = {
  name: ["表示名", 80], intro: ["紹介の一文", 300], detail: ["どんなパート？", 1800],
  group: ["ハモソの中での役割", 900], instrumentAlt: ["楽器写真の代替テキスト", 180],
  memberAlt: ["メンバー写真の代替テキスト", 180]
};

function resolvePartProfile(id, fields = {}) {
  const part = { ...partData[id], ...fields };
  part.instrumentAlt ||= part.name + "の楽器写真";
  part.memberAlt ||= part.name + "のメンバー写真";
  return part;
}

async function loadPublicPartContent() {
  const response = await fetch("https://hamoso-admin-auth.hamososaitoguanli.workers.dev/api/public/site-content", {cache: "no-store"});
  if (!response.ok) throw Error("公開情報を取得できませんでした");
  return (await response.json()).content || {};
}
