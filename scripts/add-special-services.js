const fs = require('fs');
const path = require('path');

const catalogPath = path.resolve(__dirname, '..', 'public_html/wp-content/themes/prezum/data/legal-services.php');
const contentPath = path.resolve(__dirname, '..', 'public_html/wp-content/themes/prezum/data/service-page-content.php');

const additions = [
  {
    id: 117,
    area: 'Специальные направления',
    group: 'Социально значимая помощь',
    title: 'Специальные направления помощи',
    url: '/specialnye-napravleniya/',
    basis: 'Специальное предложение',
    primaryKeyword: 'юридическая помощь в специальных ситуациях',
    secondaryKeywords: ['помощь НКО отчетность Минюст', 'юридическая помощь пострадавшим от БПЛА'],
    commercialScore: '5',
    urgency: '5',
    practiceFit: '4',
    priority: '110',
    queue: 'Специальное направление',
    status: 'published',
    needsLegalReview: false,
    seoTitle: 'Специальные направления юридической помощи — коллегия адвокатов «Презумпция»',
    metaDescription: 'Помощь НКО с электронной отчетностью в Минюст РФ и юридическая поддержка пострадавших от атак БПЛА. Консультации адвокатов в Москве.',
    canonical: '/specialnye-napravleniya/',
    reviewedAt: '2026-10-08',
  },
  {
    id: 118,
    area: 'Специальные направления',
    group: 'Некоммерческие организации',
    title: 'Помощь НКО с электронной отчетностью в Минюст РФ',
    url: '/specialnye-napravleniya/nko-otchetnost-minyust/',
    basis: 'Специальное предложение',
    primaryKeyword: 'помощь НКО отчетность Минюст',
    secondaryKeywords: ['электронная отчетность НКО Минюст', 'сдать отчетность НКО в Минюст', 'юрист для НКО отчетность'],
    commercialScore: '5',
    urgency: '4',
    practiceFit: '4',
    priority: '109',
    queue: 'Специальное направление',
    status: 'published',
    needsLegalReview: false,
    seoTitle: 'Помощь НКО с электронной отчетностью в Минюст РФ — коллегия адвокатов «Презумпция»',
    metaDescription: 'Юридическая помощь НКО в подготовке, проверке и сдаче электронной отчетности в Минюст РФ. Анализ документов, сроков и рисков.',
    canonical: '/specialnye-napravleniya/nko-otchetnost-minyust/',
    reviewedAt: '2026-10-08',
  },
  {
    id: 119,
    area: 'Специальные направления',
    group: 'Возмещение ущерба',
    title: 'Юридическая помощь пострадавшим от атак БПЛА',
    url: '/specialnye-napravleniya/pomoshch-postradavshim-ot-bpla/',
    basis: 'Специальное предложение',
    primaryKeyword: 'юридическая помощь пострадавшим от БПЛА',
    secondaryKeywords: ['возмещение ущерба после атаки БПЛА', 'помощь пострадавшим от беспилотников', 'документы после атаки БПЛА'],
    commercialScore: '5',
    urgency: '5',
    practiceFit: '4',
    priority: '109',
    queue: 'Специальное направление',
    status: 'published',
    needsLegalReview: false,
    seoTitle: 'Юридическая помощь пострадавшим от атак БПЛА — коллегия адвокатов «Презумпция»',
    metaDescription: 'Помогаем пострадавшим от атак БПЛА зафиксировать ущерб, подготовить документы и определить порядок обращений за компенсацией.',
    canonical: '/specialnye-napravleniya/pomoshch-postradavshim-ot-bpla/',
    reviewedAt: '2026-10-08',
  },
];

let catalogPhp = fs.readFileSync(catalogPath, 'utf8');
const match = catalogPhp.match(/json_decode\(<<<'PREZUM_CATALOG'\r?\n([\s\S]*?)\r?\nPREZUM_CATALOG/);
if (!match) throw new Error('Catalog heredoc not found');
let catalog = JSON.parse(match[1]);
const urls = new Set(additions.map((item) => item.url));
catalog = catalog.filter((item) => !urls.has(item.url));
catalog.push(...additions);
catalog.sort((a, b) => Number(a.id) - Number(b.id));
catalogPhp = catalogPhp.replace(match[1], JSON.stringify(catalog, null, 0));
fs.writeFileSync(catalogPath, catalogPhp, 'utf8');

let contentPhp = fs.readFileSync(contentPath, 'utf8');
const block = `
    '/specialnye-napravleniya/nko-otchetnost-minyust/' => array(
        'categoryTitle' => 'Специальные направления',
        'categoryUrl' => '/specialnye-napravleniya/',
        'lead' => 'Помогаем НКО подготовить и проверить электронную отчетность для Минюста РФ, собрать документы и снизить риск формальных ошибок.',
        'firstActions' => array(
            array('Определите форму отчетности', 'Уточните, какие отчеты и приложения необходимо представить с учетом статуса организации.'),
            array('Подготовьте документы', 'Соберите уставные документы, сведения о деятельности, финансировании и органах управления.'),
            array('Проверьте сроки и формат', 'Перед отправкой важно проверить комплектность, электронный формат и подтверждение сдачи.'),
        ),
        'helpItems' => array(
            'Проверим состав отчетности и приложений.',
            'Поможем подготовить правовую позицию по спорным или неполным сведениям.',
            'Проверим документы перед электронной отправкой.',
            'Подскажем порядок действий при замечаниях или запросах Минюста.',
        ),
        'faq' => array(
            array('С чем можно обратиться НКО?', 'С подготовкой, проверкой и сдачей электронной отчетности, а также с вопросами по замечаниям и запросам.'),
            array('Можно ли проверить документы до отправки?', 'Да, адвокат может оценить комплектность документов и возможные формальные риски.'),
            array('Что подготовить для консультации?', 'Устав, сведения о деятельности, прошлую отчетность, переписку с Минюстом и имеющиеся формы.'),
        ),
        'related' => array('/specialnye-napravleniya/pomoshch-postradavshim-ot-bpla/', '/biznes/soprovozhdenie-sdelok/', '/grazhdanskie-dela/predstavitelstvo-v-sude/'),
    ),
    '/specialnye-napravleniya/pomoshch-postradavshim-ot-bpla/' => array(
        'categoryTitle' => 'Специальные направления',
        'categoryUrl' => '/specialnye-napravleniya/',
        'lead' => 'Помогаем пострадавшим от атак БПЛА зафиксировать обстоятельства, подготовить документы и определить порядок обращений за компенсацией ущерба.',
        'firstActions' => array(
            array('Зафиксируйте ущерб', 'Сохраните фото, видео, акты, справки, обращения и контакты свидетелей.'),
            array('Соберите документы', 'Подготовьте документы на имущество, медицинские сведения, чеки и подтверждение расходов.'),
            array('Определите адресатов обращений', 'Порядок действий зависит от характера ущерба, региона, статуса имущества и имеющихся актов.'),
        ),
        'helpItems' => array(
            'Поможем определить юридически значимые обстоятельства.',
            'Подготовим обращения, заявления и комплект документов.',
            'Оценим возможный порядок компенсации имущественного или иного вреда.',
            'Сопроводим взаимодействие с органами и организациями в пределах поручения. ',
        ),
        'faq' => array(
            array('Когда обращаться за юридической помощью?', 'Лучше до подачи основных заявлений, чтобы не упустить важные документы и формулировки.'),
            array('Какие доказательства важны?', 'Акты, фото и видео повреждений, документы на имущество, справки, чеки, переписка и ответы органов.'),
            array('Можно ли обратиться, если часть документов уже подана?', 'Да, можно проверить уже поданные материалы и определить дальнейший порядок действий.'),
        ),
        'related' => array('/specialnye-napravleniya/nko-otchetnost-minyust/', '/grazhdanskie-dela/predstavitelstvo-v-sude/', '/zhilishchnye-spory/'),
    ),
`;
if (!contentPhp.includes("'/specialnye-napravleniya/nko-otchetnost-minyust/'")) {
  contentPhp = contentPhp.replace(/\);\s*$/, `${block});\n`);
}
fs.writeFileSync(contentPath, contentPhp, 'utf8');

console.log('Added special services to catalog and content map.');
