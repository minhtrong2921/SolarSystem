// Câu trích hiện trên màn chờ. at: tiếng gốc, câu ở tiếng gốc là nguyên văn, các tiếng còn lại là bản dịch.
// by: tác giả, chú thích nằm sau dấu phẩy đầu tiên; cần đổi theo ngôn ngữ thì ghi { vi, en, ... }, thiếu tiếng nào thì dùng vi
// \n là chỗ ngắt dòng theo nhịp câu; màn hẹp thì tự ngắt thêm
const Q = {
  armstrong: { at: 'en', by: 'Neil Armstrong, Apollo 11, 1969', en: 'That’s one small step for man,\none giant leap for mankind.', vi: 'Một bước nhỏ của một con người,\nmột bước nhảy vọt của nhân loại.' },
  aldrin: { at: 'en', by: { vi: 'Buzz Aldrin, khi bước ra Mặt Trăng, 1969', en: 'Buzz Aldrin, stepping onto the Moon, 1969' }, en: 'Magnificent desolation.', vi: 'Hoang vắng mà tráng lệ.' },
  cernan: { at: 'en', by: { vi: 'Gene Cernan, người cuối cùng rời Mặt Trăng, 1972', en: 'Gene Cernan, last person to leave the Moon, 1972' }, en: 'We leave as we came and, God willing, as we shall return,\nwith peace and hope for all mankind.', vi: 'Chúng tôi ra đi như khi đã đến, và nếu Chúa muốn, sẽ trở lại,\nvới hòa bình và hy vọng cho toàn nhân loại.' },
  anders: { at: 'en', by: 'Bill Anders, Apollo 8', en: 'We came all this way to explore the Moon,\nand the most important thing is that we discovered the Earth.', vi: 'Chúng tôi đi cả chặng đường để khám phá Mặt Trăng,\nvà điều quan trọng nhất là đã khám phá ra Trái Đất.' },
  dot: { at: 'en', by: 'Carl Sagan, Pale Blue Dot, 1994', en: 'Look again at that dot.\nThat’s\u00a0here. That’s\u00a0home. That’s\u00a0us.', vi: 'Hãy nhìn lại chấm nhỏ ấy.\nĐó\u00a0là\u00a0nơi\u00a0này. Đó\u00a0là\u00a0nhà. Đó\u00a0là\u00a0chúng\u00a0ta.' },
  shore: { at: 'en', by: 'Carl Sagan, Cosmos, 1980', en: 'The surface of the Earth\nis the shore of the cosmic ocean.', vi: 'Bề mặt Trái Đất\nlà bờ của đại dương vũ trụ.' },
  dust: { at: 'en', by: 'Carl Sagan, Cosmos, 1980', en: 'We’re made of star-stuff.\nWe are a way for the cosmos to know itself.', vi: 'Chúng ta được làm từ bụi sao.\nChúng ta là cách để vũ trụ tự hiểu mình.' },
  cradle: { at: 'ru', by: { vi: 'Konstantin Tsiolkovsky, 1911', ru: 'Константин Циолковский, 1911' }, ru: 'Планета есть колыбель разума,\nно нельзя вечно жить в колыбели.', en: 'A planet is the cradle of mind,\nbut one cannot live in a cradle forever.', vi: 'Hành tinh là cái nôi của trí tuệ,\nnhưng không ai sống mãi trong nôi.' },
  desert: { at: 'fr', by: { vi: 'Antoine de Saint-Exupéry, Hoàng tử bé, 1943', en: 'Antoine de Saint-Exupéry, The Little Prince, 1943', fr: 'Antoine de Saint-Exupéry, Le Petit Prince, 1943' }, fr: 'Ce qui embellit le désert, dit le petit prince,\nc’est qu’il cache un puits quelque part…', en: 'What makes the desert beautiful, said the little prince,\nis that somewhere it hides a well…', vi: 'Sa mạc đẹp, hoàng tử bé nói,\nvì nó giấu một cái giếng ở đâu đó…' },
  pascal: { at: 'fr', by: 'Blaise Pascal, Pensées', fr: 'Le silence éternel de ces espaces infinis m’effraie.', en: 'The eternal silence of these infinite spaces frightens me.', vi: 'Sự im lặng vĩnh cửu của những khoảng không vô tận ấy\nlàm tôi sợ hãi.' },
  haldane: { at: 'en', by: 'J. B. S. Haldane, Possible Worlds, 1927', en: 'The universe is not only queerer than we suppose,\nbut queerer than we can suppose.', vi: 'Vũ trụ không chỉ lạ hơn ta tưởng,\nmà còn lạ hơn ta có thể tưởng.' },
  wilde: { at: 'en', by: 'Oscar Wilde, Lady Windermere’s Fan, 1892', en: 'We are all in the gutter,\nbut some of us are looking at the stars.', vi: 'Tất cả chúng ta đều ở dưới rãnh nước,\nnhưng vài người đang ngước nhìn những vì sao.' },
  hawking: { at: 'en', by: 'Stephen Hawking, 2012', en: 'Remember to look up at the stars\nand not down at your feet.', vi: 'Hãy nhớ ngước nhìn những vì sao,\nđừng cúi nhìn bàn chân mình.' },
  gogh: { at: 'fr', by: { vi: 'Vincent van Gogh, thư gửi Theo, 1888', en: 'Vincent van Gogh, letter to Theo, 1888', fr: 'Vincent van Gogh, lettre à Théo, 1888' }, fr: 'Toujours la vue des étoiles me fait rêver.', en: 'The sight of the stars always makes me dream.', vi: 'Nhìn những vì sao luôn khiến tôi mơ mộng.' },
  newton: { at: 'en', by: 'Isaac Newton, 1675', en: 'If I have seen further it is by standing\non the shoulders of Giants.', vi: 'Nếu tôi nhìn được xa hơn,\nđó là nhờ đứng trên vai những người khổng lồ.' },
  eliot: { at: 'en', by: 'T. S. Eliot, Little Gidding, 1942', en: 'And the end of all our exploring\nWill be to arrive where we started\nAnd know the place for the first time.', vi: 'Và cuối mọi cuộc khám phá\nSẽ là về lại nơi ta bắt đầu\nVà biết nơi ấy như lần đầu tiên.' },
  cadao: { at: 'vi', by: { vi: 'Ca dao', en: 'Vietnamese folk verse' }, vi: 'Đêm qua ra đứng bờ ao,\nTrông cá cá lặn, trông sao sao mờ.', en: 'Last night I stood beside the pond.\nI looked for fish, they dived; for stars, they dimmed.' }
};
// Câu hợp với từng nơi được chọn trước, hết thì tới câu chung. home: lúc quay về trang đầu
const FIT = { moon: ['cernan', 'armstrong', 'aldrin'], earth: ['dot', 'anders', 'shore'], mars: ['cradle', 'desert'], titan: ['desert', 'shore'], mercury: ['newton'], venus: ['haldane'], io: ['haldane'], jupiter: ['haldane', 'wilde'], neptune: ['pascal'], triton: ['pascal'], pluto: ['pascal', 'gogh'], home: ['eliot', 'cadao', 'hawking'] };
const ANY = ['hawking', 'gogh', 'dust', 'wilde', 'newton', 'pascal'], seen = [];

export function quote(place) {
  const pool = [...FIT[place] || [], ...place === 'home' ? [] : ANY], old = k => seen.lastIndexOf(k), k = pool.reduce((a, b) => old(b) < old(a) ? b : a);      // câu lâu chưa hiện nhất
  seen.push(k); return Q[k];
}
