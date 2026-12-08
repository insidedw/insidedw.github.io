export const languages = ['ko', 'en', 'zh-cn', 'zh-tw', 'ja'] as const
export type Language = (typeof languages)[number]

export const languageNames: Record<Language, string> = {
  ko: '한국어',
  en: 'English',
  'zh-cn': '简体中文',
  'zh-tw': '繁體中文',
  ja: '日本語',
}

export const messages = {
  ko: {
    siteName: '아는 것이 힘 모르는 것이 약', navPosts: '글', navAbout: '소개', subscribe: '구독하기',
    archive: '글 모음', mobileHint: '읽고 싶은 글을 선택하세요', category: 'IT / 웹',
    title: 'JSON.parse(JSON.stringify(obj))의 의미', summary: 'JSON 변환을 이용한 깊은 복사의 동작과 주의점',
    dek: '객체를 복사하는 간단한 방법처럼 보이지만, 데이터의 형태와 변환 과정에서 생기는 제약을 알고 써야 합니다.',
    readMeta: '개발 노트 · 5분 읽기', date: '2025년 8월 15일',
    intro: '객체나 배열을 복사할 때 spread 문법을 쓰면 바깥쪽 컨테이너만 새로 만들어집니다. 내부에 중첩된 객체가 있다면 그 객체는 원본과 복사본이 함께 참조할 수 있습니다.',
    heading: '얕은 복사와 깊은 복사', shallow: '얕은 복사는 최상위 레벨만 복제하고, 더 안쪽의 참조는 공유합니다. 중첩된 값까지 독립적으로 다루려면 깊은 복사가 필요합니다.',
    jsonHeading: 'JSON 변환을 이용한 복제', jsonIntro: 'JSON으로 표현할 수 있는 단순한 데이터라면 직렬화한 뒤 다시 파싱해 새 객체를 만들 수 있습니다. 이 과정에서 원본 객체와의 참조가 분리됩니다.',
    warning: '이 방법은 간단하지만, 모든 JavaScript 값을 온전히 보존하는 범용 복사 기능은 아닙니다.',
    limits: '함수나 undefined 같은 값은 JSON 변환 과정에서 빠질 수 있고, Date는 문자열로 바뀝니다. 순환 참조가 있는 객체는 직렬화할 수 없습니다. 지원되는 값을 복제하려면 환경에서',
    limitsEnd: '을 사용할 수 있는지도 확인하세요.',
    conclusion: '따라서 이 패턴은 데이터가 JSON 형태로 제한되어 있고, 복사할 값이 작다는 점을 알고 있을 때 선택하는 편이 좋습니다. 큰 데이터나 복잡한 객체에서는 반복적인 직렬화 비용과 타입 변환을 함께 고려해야 합니다.',
    copy: '복사', copied: '복사됨', comments: '이야기를 나눠요', commentsDescription: '이 글에 대한 생각이나 질문을 남겨주세요.',
    footer: '천천히 모으는 생각들',
  },
  en: {
    siteName: 'Knowledge is power, and ignorance is bliss', navPosts: 'Posts', navAbout: 'About', subscribe: 'Subscribe',
    archive: 'ARCHIVE', mobileHint: 'Choose a post to read', category: 'IT / Web',
    title: 'What JSON.parse(JSON.stringify(obj)) means', summary: 'How JSON-based deep cloning works, and where it falls short',
    dek: 'It looks like a simple way to copy an object, but it comes with constraints based on the data and the conversion process.',
    readMeta: 'Developer notes · 5 min read', date: 'August 15, 2025',
    intro: 'When you copy an object or array with spread syntax, only the outer container is new. Nested objects can still be shared by the original and the copy.',
    heading: 'Shallow copies and deep copies', shallow: 'A shallow copy duplicates only the top level and shares deeper references. You need a deep copy when nested values must be independent.',
    jsonHeading: 'Cloning through JSON conversion', jsonIntro: 'For simple data that can be represented as JSON, serialize it and parse it again to create a new object. This separates its references from the original.',
    warning: 'This approach is simple, but it is not a general-purpose clone that preserves every JavaScript value.',
    limits: 'Values such as functions and undefined may be omitted, and Date objects become strings. Objects with circular references cannot be serialized. To clone supported values, check whether your environment provides',
    limitsEnd: '.',
    conclusion: 'Use this pattern when the data is limited to JSON-compatible values and the object is small. For large data or complex objects, consider the repeated serialization cost and type conversions too.',
    copy: 'Copy', copied: 'Copied', comments: 'Join the conversation', commentsDescription: 'Share a thought or question about this post.',
    footer: 'Thoughts collected slowly',
  },
  'zh-cn': {
    siteName: '知识就是力量，无知也是一种福气', navPosts: '文章', navAbout: '关于', subscribe: '订阅',
    archive: '文章归档', mobileHint: '选择一篇文章阅读', category: 'IT / Web',
    title: 'JSON.parse(JSON.stringify(obj)) 的含义', summary: 'JSON 深拷贝的工作方式与注意事项',
    dek: '它看起来是复制对象的简单方法，但使用前需要了解数据类型和转换过程带来的限制。',
    readMeta: '开发笔记 · 5 分钟阅读', date: '2025年8月15日',
    intro: '使用展开语法复制对象或数组时，只有外层容器会被重新创建。如果内部包含嵌套对象，原对象和副本仍可能引用同一个对象。',
    heading: '浅拷贝与深拷贝', shallow: '浅拷贝只复制最外层，内部引用仍然共享。若要让嵌套值彼此独立，就需要深拷贝。',
    jsonHeading: '通过 JSON 转换进行复制', jsonIntro: '对于可以表示为 JSON 的简单数据，可以先序列化再解析，从而创建新对象，并与原对象分离引用。',
    warning: '这种方法很简单，但不能完整保留所有 JavaScript 值，也不是通用的复制功能。',
    limits: '函数和 undefined 等值可能在转换过程中丢失，Date 会变成字符串。包含循环引用的对象无法序列化。若要复制受支持的值，请确认运行环境是否提供',
    limitsEnd: '。',
    conclusion: '当数据仅包含 JSON 兼容值且对象较小时，可以考虑这种写法。对于大型数据或复杂对象，还应考虑重复序列化的开销和类型转换。',
    copy: '复制', copied: '已复制', comments: '参与讨论', commentsDescription: '欢迎分享你对这篇文章的想法或问题。',
    footer: '慢慢积累的思考',
  },
  'zh-tw': {
    siteName: '知識就是力量，無知也是一種福氣', navPosts: '文章', navAbout: '關於', subscribe: '訂閱',
    archive: '文章歸檔', mobileHint: '選擇一篇文章閱讀', category: 'IT / Web',
    title: 'JSON.parse(JSON.stringify(obj)) 的含義', summary: 'JSON 深層複製的運作方式與注意事項',
    dek: '它看起來是複製物件的簡單方法，但使用前需要了解資料型別和轉換過程帶來的限制。',
    readMeta: '開發筆記 · 5 分鐘閱讀', date: '2025年8月15日',
    intro: '使用展開語法複製物件或陣列時，只有外層容器會被重新建立。如果內部包含巢狀物件，原物件和副本仍可能參照同一個物件。',
    heading: '淺層複製與深層複製', shallow: '淺層複製只複製最外層，內部參照仍會共用。若要讓巢狀值彼此獨立，就需要深層複製。',
    jsonHeading: '透過 JSON 轉換進行複製', jsonIntro: '對於可以表示為 JSON 的簡單資料，可以先序列化再解析，藉此建立新物件，並與原物件分離參照。',
    warning: '這種方法很簡單，但無法完整保留所有 JavaScript 值，也不是通用的複製功能。',
    limits: '函式和 undefined 等值可能在轉換過程中遺失，Date 會變成字串。包含循環參照的物件無法序列化。若要複製支援的值，請確認執行環境是否提供',
    limitsEnd: '。',
    conclusion: '當資料僅包含 JSON 相容值且物件較小時，可以考慮這種寫法。對於大型資料或複雜物件，也應考慮重複序列化的成本和型別轉換。',
    copy: '複製', copied: '已複製', comments: '一起交流', commentsDescription: '歡迎分享你對這篇文章的想法或問題。',
    footer: '慢慢累積的思考',
  },
  ja: {
    siteName: '知は力なり、知らぬが仏', navPosts: '記事', navAbout: '紹介', subscribe: '購読する',
    archive: '記事一覧', mobileHint: '読みたい記事を選んでください', category: 'IT / Web',
    title: 'JSON.parse(JSON.stringify(obj)) の意味', summary: 'JSON を使ったディープコピーの仕組みと注意点',
    dek: 'オブジェクトを簡単にコピーできるように見えますが、データの種類や変換処理による制約を理解して使う必要があります。',
    readMeta: '開発ノート · 5分で読めます', date: '2025年8月15日',
    intro: 'スプレッド構文でオブジェクトや配列をコピーすると、新しくなるのは外側のコンテナだけです。ネストしたオブジェクトは元の値とコピーで共有されることがあります。',
    heading: 'シャローコピーとディープコピー', shallow: 'シャローコピーは最上位だけを複製し、それより内側の参照を共有します。ネストした値も独立させるにはディープコピーが必要です。',
    jsonHeading: 'JSON 変換による複製', jsonIntro: 'JSON で表現できる単純なデータなら、シリアライズしてから再度パースすることで新しいオブジェクトを作り、元のオブジェクトと参照を分離できます。',
    warning: '手軽な方法ですが、すべての JavaScript の値を保持できる汎用的なコピー機能ではありません。',
    limits: '関数や undefined などは変換時に失われることがあり、Date は文字列になります。循環参照を含むオブジェクトはシリアライズできません。対応する値を複製する場合は、環境で',
    limitsEnd: 'が使えるか確認してください。',
    conclusion: 'データが JSON 互換の値に限られ、対象が小さいと分かっている場合に使うのがよいでしょう。大きなデータや複雑なオブジェクトでは、繰り返しのシリアライズによるコストと型変換も考慮してください。',
    copy: 'コピー', copied: 'コピーしました', comments: 'コメントする', commentsDescription: 'この記事への感想や質問をお寄せください。',
    footer: 'ゆっくり集めた思考',
  },
} as const

export function normalizeLanguage(value?: string): Language {
  const normalized = value?.toLowerCase()
  if (normalized === 'jp') return 'ja'
  return languages.includes(normalized as Language) ? normalized as Language : 'ko'
}
