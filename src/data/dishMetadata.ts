export interface DishMetadata {
  benefitsVi: string;
  healthTags: string[];
  flavorProfileVi: string;
  originVi: string;
  sourceName: string;
  sourceUrl?: string;
  colorTheme: string;
  iconSymbol: string;
}

export interface IngredientMetadata {
  nameVi?: string;
  canonicalUnit?: string;
  category?: string;
  scientificName?: string;
  benefitsVi: string;
  nutritionTags: string[];
  selectionTip: string;
  medicinalValueVi: string;
  tinhChatDongY?: {
    tinhVi: string;
    quyKinh: string;
    tacDung: string;
  };
  chonMuaTip?: string;
  baoQuanTip?: string;
}

export function normalizeRecipeKey(id: string): string {
  return id.replace(/^(dish|recipe|drink|fixture)-/, '');
}

export const DEFAULT_DISH_META: DishMetadata = {
  benefitsVi: 'Món ăn gia đình chuẩn vị, cung cấp dinh dưỡng cân đối và năng lượng thiết yếu.',
  healthTags: ['Bổ dưỡng', 'Lành tính', 'Tiêu hóa tốt'],
  flavorProfileVi: 'Hương vị món Việt đậm đà, thơm ngon, vừa miệng.',
  originVi: 'Ẩm thực gia đình Việt Nam.',
  sourceName: 'Solar Master Chef',
  colorTheme: 'from-amber-500 to-orange-600',
  iconSymbol: 'utensils',
};

export const DEFAULT_ING_META: IngredientMetadata = {
  benefitsVi: 'Cung cấp vi chất dinh dưỡng và năng lượng tự nhiên cho cơ thể.',
  nutritionTags: ['Tự nhiên', 'Lành tính'],
  selectionTip: 'Chọn nguyên liệu tươi mới, nguồn gốc rõ ràng, không héo úa hay có mùi lạ.',
  medicinalValueVi: 'Tính bình, kiện tỳ, hỗ trợ tiêu hóa và nâng cao sức đề kháng.',
  chonMuaTip: 'Chọn nguồn tươi sạch, mùi thơm tự nhiên.',
  baoQuanTip: 'Bảo quản nơi khô ráo, thoáng mát hoặc trong ngăn mát tủ lạnh.',
};

/**
 * Thông tin công dụng, giá trị sức khỏe và mô tả chi tiết cho từng món ăn
 */
export const DISH_METADATA: Record<string, DishMetadata> = {
  'thit-kho-trung': {
    benefitsVi: 'Cung cấp nguồn protein chất lượng cao, giàu chất sắt, kẽm và vitamin nhóm B giúp tái tạo cơ bắp và bồi bổ năng lượng dồi dào cho cơ thể.',
    healthTags: ['Bổ máu', 'Giàu đạm', 'Phục hồi thể lực', 'Tăng đề kháng'],
    flavorProfileVi: 'Vị béo mềm tan trong miệng của thịt ba chỉ ngấm đều nước mắm nhĩ và nước dừa thanh ngọt, quyện với lòng đỏ trứng thơm bùi ngậy.',
    originVi: 'Món ăn quốc hồn quốc túy của mâm cơm gia đình Việt, đặc biệt gắn liền với ngày Tết cổ truyền Nam Bộ.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-lam-thit-kho-trung-ngon-dam-da-10107',
    colorTheme: 'from-amber-500 to-orange-600',
    iconSymbol: 'meat',
  },
  'ga-rang-gung': {
    benefitsVi: 'Gừng có tính ấm, kháng viêm tự nhiên, giải cảm lạnh và kích thích hệ tiêu hóa. Thịt gà nạc giàu tryptophan giúp giảm căng thẳng và bồi bổ khí huyết.',
    healthTags: ['Ấm tỳ vị', 'Giải cảm hàn', 'Tăng tuần hoàn', 'Hỗ trợ tiêu hóa'],
    flavorProfileVi: 'Thịt gà săn chắc giòn da, dậy mùi thơm nồng ấm cay dịu của gừng già và hạt tiêu rang thơm.',
    originVi: 'Món ăn gia đình quen thuộc của người miền Bắc và miền Trung trong những ngày mưa hay tiết trời se lạnh.',
    sourceName: 'VnExpress Cooking',
    sourceUrl: 'https://vnexpress.net/doi-song-cooking-ga-rang-gung-mon-don-gian-nhung-hao-com-4298434.html',
    colorTheme: 'from-yellow-500 to-amber-600',
    iconSymbol: 'poultry',
  },
  'bo-xao-hanh-tay': {
    benefitsVi: 'Thịt bò rất giàu sắt heme và kẽm hỗ trợ sinh hồng cầu, chống thiếu máu. Hành tây chứa quercetin chống oxy hóa mạnh, hạ mỡ máu và tốt cho tim mạch.',
    healthTags: ['Bổ máu', 'Tốt cho tim mạch', 'Giàu sắt & kẽm', 'Chống oxy hóa'],
    flavorProfileVi: 'Thịt bò mềm mọng nước, xào chín tái ngọt thịt hòa quyện cùng hành tây giòn sần sật và cần tỏi tây thơm phức.',
    originVi: 'Món xào kinh điển trong thực đơn bữa cơm hàng ngày và các bữa tiệc gia đình Việt.',
    sourceName: 'Bách hóa XANH Ẩm Thực',
    sourceUrl: 'https://www.bachhoaxanh.com/kinh-nghiem-hay/cach-lam-bo-xao-hanh-tay-thit-mem-khong-dai-12345',
    colorTheme: 'from-red-500 to-rose-700',
    iconSymbol: 'meat',
  },
  'canh-chua-tom': {
    benefitsVi: 'Tôm tươi giàu canxi, selen và astaxanthin bảo vệ tế bào. Vị chua thanh của cà chua kích thích bài tiết dịch vị, thanh nhiệt, giải độc và giải nhiệt mùa hè cực tốt.',
    healthTags: ['Thanh nhiệt', 'Giải độc', 'Bổ sung canxi', 'Giàu vitamin C'],
    flavorProfileVi: 'Nước canh chua ngọt hài hòa, thanh mát vị cà chua, tôm chắc thịt ngọt lịm cùng mùi thơm của ngò gai, ngò ôm.',
    originVi: 'Món canh giải nhiệt trứ danh bắt nguồn từ miền Tây sông nước Nam Bộ.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-nau-canh-chua-tom-thanh-mat-12345',
    colorTheme: 'from-orange-400 to-red-500',
    iconSymbol: 'seafood',
  },
  'dau-phu-sot-ca': {
    benefitsVi: 'Đậu phụ từ đậu nành giàu isoflavone, protein thực vật lành tính không cholesterol, tốt cho tim mạch và điều hòa huyết áp. Cà chua giàu lycopene ngừa ung thư.',
    healthTags: ['Không cholesterol', 'Tốt cho tim mạch', 'Đẹp da', 'Hỗ trợ giảm cân'],
    flavorProfileVi: 'Vỏ ngoài đậu rán vàng dai dai, bên trong mềm mịn như lụa, thấm đẫm nước sốt cà chua chua ngọt sánh mịn.',
    originVi: 'Món ăn chay - mặn đều dùng được, vô cùng bình dị và phổ biến trong mọi gia đình Việt.',
    sourceName: 'Bách hóa XANH',
    sourceUrl: 'https://www.bachhoaxanh.com/kinh-nghiem-hay/cach-lam-dau-hu-sot-ca-chua-ngon-10227',
    colorTheme: 'from-red-400 to-orange-500',
    iconSymbol: 'tofu',
  },
  'canh-bi-do-thit-bam': {
    benefitsVi: 'Bí đỏ giàu beta-carotene (tiền vitamin A) sáng mắt, tăng cường miễn dịch và bảo vệ niêm mạc ruột. Giàu chất xơ hòa tan giúp nhuận tràng, bổ não cho trẻ em và người cao tuổi.',
    healthTags: ['Bổ não', 'Sáng mắt', 'Nhuận tràng', 'Tốt cho giấc ngủ'],
    flavorProfileVi: 'Vị bùi béo tự nhiên của bí đỏ ninh mềm hòa tan cùng nước súp ngọt từ thịt bằm nạc tươi.',
    originVi: 'Món canh bổ dưỡng gia đình thường nấu để bồi bổ sức khỏe và bồi dưỡng trí não.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-nau-canh-bi-do-thit-bam-ngon-ngot-hap-dan-cho-bua-com-10185',
    colorTheme: 'from-amber-400 to-orange-500',
    iconSymbol: 'vegetable',
  },
  'rau-muong-xao-toi': {
    benefitsVi: 'Rau muống giàu chất xơ, vitamin C, diệp lục và khoáng chất chống táo bón. Tỏi phi chứa allicin kháng khuẩn mạnh, giảm cholesterol máu và tăng sức đề kháng.',
    healthTags: ['Giải độc', 'Kháng sinh tự nhiên', 'Nhuận tràng', 'Hạ mỡ máu'],
    flavorProfileVi: 'Cọng rau xanh mướt giòn sần sật, thơm lừng tỏi phi vàng rộm, vị mặn ngọt vừa vặn bắt cơm.',
    originVi: 'Món rau xào dân dã thân thuộc số một trên bàn ăn người Việt từ nông thôn đến thành thị.',
    sourceName: 'VnExpress Cooking',
    sourceUrl: 'https://vnexpress.net/doi-song-cooking-rau-muong-xao-toi-xanh-gion-12345',
    colorTheme: 'from-emerald-500 to-green-600',
    iconSymbol: 'vegetable',
  },
  'canh-rau-ngot-thit-bam': {
    benefitsVi: 'Rau ngót theo đông y có vị ngọt mát, tính bình, có tác dụng thanh nhiệt giải độc, lợi tiểu, bổ huyết, tiêu viêm. Rất tốt cho phụ nữ sau sinh và người bị nóng trong.',
    healthTags: ['Mát gan', 'Thanh nhiệt', 'Lợi sữa', 'Bổ máu'],
    flavorProfileVi: 'Nước canh trong veo ngọt mát tự nhiên của lá rau ngót vò nhẹ, thanh tao dịu nhẹ dễ ăn.',
    originVi: 'Món canh truyền thống thanh nhiệt mùa hè của gia đình miền Bắc và cả ba miền.',
    sourceName: 'Kamereo Blog Ẩm Thực',
    sourceUrl: 'https://kamereo.vn/blog/vi/canh-rau-ngot-thit-bam/',
    colorTheme: 'from-emerald-600 to-teal-700',
    iconSymbol: 'vegetable',
  },
  'bo-kho': {
    benefitsVi: 'Nạm bò và gân bò hầm kỹ giàu collagen giúp bôi trơn xương khớp và săn chắc làn da. Sả, hồi, quế làm ấm kinh mạch, trục hàn, giảm đau nhức xương khớp.',
    healthTags: ['Bổ khớp collagen', 'Ấm kinh lạc', 'Giàu đạm', 'Phục hồi sinh lực'],
    flavorProfileVi: 'Nước sốt nâu sóng sánh thơm ngào ngạt thảo mộc, thịt bò mềm nhừ tan trong miệng, cà rốt ngọt mềm.',
    originVi: 'Món ăn đặc sản đậm đà hương vị miền Nam, thường ăn kèm bánh mì giòn hoặc hủ tiếu.',
    sourceName: 'Bách hóa XANH',
    sourceUrl: 'https://www.bachhoaxanh.com/kinh-nghiem-hay/cach-nau-bo-kho-thom-ngon-chuan-vi-12345',
    colorTheme: 'from-red-600 to-amber-700',
    iconSymbol: 'meat',
  },
  'bo-luc-lac': {
    benefitsVi: 'Thịt thăn bò áp chảo giữ trọn vẹn creatine và protein giúp tăng cường cơ bắp nhanh chóng. Khoai tây giàu kali giúp kiểm soát huyết áp và cân bằng điện giải.',
    healthTags: ['Tăng cơ bắp', 'Giàu năng lượng', 'Cân bằng điện giải', 'Bổ sung kali'],
    flavorProfileVi: 'Từng viên thịt bò vuông vức xém cạnh thơm phức mùi bơ tỏi, mềm ngọt bên trong, ăn kèm khoai chiên giòn tan.',
    originVi: 'Món ăn giao thoa giữa ẩm thực Pháp và Việt Nam, cực kỳ được yêu thích tại các quán ăn Sài Gòn.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-lam-bo-luc-lac-khoai-tay-chien-ngon-12345',
    colorTheme: 'from-orange-500 to-red-600',
    iconSymbol: 'meat',
  },
  'tra-chanh-sa': {
    benefitsVi: 'Trà xanh giàu chất chống oxy hóa EGCG ngăn ngừa lão hóa. Chanh tươi bổ sung vitamin C tăng miễn dịch. Tinh dầu sả giúp giải độc gan, giảm stress và thanh lọc cơ thể.',
    healthTags: ['Thanh lọc cơ thể', 'Giàu vitamin C', 'Giảm stress', 'Chống lão hóa'],
    flavorProfileVi: 'Chua thanh dịu mát của chanh, thơm dịu sảng khoái của tinh dầu sả trên nền trà xanh thanh mát.',
    originVi: 'Thức uống đường phố được giới trẻ và mọi gia đình Việt Nam yêu chuộng hàng đầu.',
    sourceName: 'Cẩm nang HLStar',
    sourceUrl: 'https://giadunghlstar.vn/blogs/kien-thuc/10-cong-thuc-lam-nuoc-ep-chanh-don-gian-tai-nha',
    colorTheme: 'from-lime-400 to-emerald-500',
    iconSymbol: 'beverage',
  },
  'pho-bo': {
    benefitsVi: 'Nước dùng ninh từ xương bò giàu glucosamine và axit amin thiết yếu. Gừng nướng, hoa hồi, quế kích thích tiêu hóa, thông xoang mũi và làm ấm toàn bộ cơ thể.',
    healthTags: ['Bổ xương khớp', 'Ấm cơ thể', 'Thông xoang', 'Cung cấp năng lượng'],
    flavorProfileVi: 'Nước dùng trong veo thanh ngọt tự nhiên của tủy xương, bánh phở mềm dẻo, thịt bò tái lăn đậm vị.',
    originVi: 'Di sản ẩm thực nổi tiếng toàn cầu của Việt Nam, biểu tượng của văn hóa ẩm thực Hà Nội.',
    sourceName: 'VnExpress Cooking',
    sourceUrl: 'https://vnexpress.net/doi-song-cooking-pho-bo-ha-noi-xua-12345',
    colorTheme: 'from-amber-600 to-stone-700',
    iconSymbol: 'noodle',
  },
  'ca-kho-to': {
    benefitsVi: 'Cá rất giàu axit béo Omega-3 (DHA, EPA) giảm mỡ máu, bảo vệ tim mạch và phát triển trí não. Đạm cá mềm, dễ tiêu hóa hơn đạm thịt đỏ, thích hợp cho mọi lứa tuổi.',
    healthTags: ['Giàu Omega-3', 'Tốt cho tim mạch', 'Bổ não', 'Dễ tiêu hóa'],
    flavorProfileVi: 'Miếng cá đượm màu cánh gián bóng bẩy, thịt cá chắc thơm ngấm vị mặn ngọt cay nồng của ớt tiêu và sả.',
    originVi: 'Món ăn truyền thống lưu giữ trọn vẹn hương vị mặn mà của miền Tây Nam Bộ.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-nau-ca-kho-to-mien-tay-man-ngot-dam-da-ngon-chuan-bai-22786',
    colorTheme: 'from-amber-600 to-orange-700',
    iconSymbol: 'fish',
  },
  'trung-chien-ca-chua': {
    benefitsVi: 'Sự kết hợp hoàn hảo giữa protein, choline, lutein trong trứng gà với lycopene chống ung thư trong cà chua chín. Tăng cường thị lực và bảo vệ tế bào gan.',
    healthTags: ['Tốt cho thị lực', 'Bổ gan', 'Dễ tiêu hóa', 'Chống oxy hóa'],
    flavorProfileVi: 'Trứng mềm xốp ngậy béo quyện với sốt cà chua đỏ mọng chua ngọt dịu mát, rắc thêm chút hành hoa thơm nức.',
    originVi: 'Món ăn nhanh gọn, tiện lợi và ngon miệng quen thuộc của học sinh, sinh viên và bữa cơm gia đình.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-04218',
    colorTheme: 'from-red-500 to-amber-500',
    iconSymbol: 'egg',
  },
  'chao-ga': {
    benefitsVi: 'Cháo gà hạt sen đậu xanh có tác dụng an thần, ngủ ngon giấc, bổ tỳ dưỡng tâm. Món ăn bài thuốc giải cảm cúm, bồi dưỡng cho người vừa ốm dậy hoặc người mệt mỏi.',
    healthTags: ['An thần ngủ ngon', 'Giải cảm', 'Bồi dưỡng cơ thể', 'Tốt cho dạ dày'],
    flavorProfileVi: 'Cháo sánh mịn thơm mùi gạo mới, hạt sen bở bùi, đậu xanh thơm lừng quyện cùng thịt gà ngọt tự nhiên.',
    originVi: 'Món ăn bồi bổ truyền thống không thể thiếu trong chăm sóc sức khỏe gia đình người Việt.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489',
    colorTheme: 'from-yellow-400 to-amber-500',
    iconSymbol: 'grain',
  },
  'xoi-dau-xanh': {
    benefitsVi: 'Gạo nếp bổ trung ích khí, ấm tỳ vị. Đậu xanh giải độc, thanh nhiệt, hạ hỏa và giàu vitamin nhóm B giúp giải tỏa mệt mỏi, làm sáng da.',
    healthTags: ['Bổ tỳ vị', 'Thanh nhiệt', 'Giàu vitamin B', 'Năng lượng bền vững'],
    flavorProfileVi: 'Hạt nếp dẻo thơm óng ả, phủ lớp đậu xanh bùi bùi béo ngậy tan ngay đầu lưỡi.',
    originVi: 'Món ăn sáng quen thuộc và món lễ truyền thống trang trọng trong văn hóa người Việt.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704',
    colorTheme: 'from-lime-400 to-yellow-500',
    iconSymbol: 'grain',
  },
  'cai-ngot-xao-toi': {
    benefitsVi: 'Cải ngọt giàu canxi, vitamin K và axit folic giúp xương chắc khỏe và hỗ trợ đông máu bình thường. Hàm lượng chất xơ cao thúc đẩy tiêu hóa và giải nhiệt ruột.',
    healthTags: ['Bổ xương khớp', 'Giàu canxi', 'Thanh lọc ruột', 'Ít calo'],
    flavorProfileVi: 'Rau cải ngọt xào vừa chín tới giữ độ giòn sần sật, vị ngọt mát tự nhiên hòa cùng tỏi thơm bùi.',
    originVi: 'Món xào thanh đạm phổ biến trong thực đơn gia đình hàng ngày.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889',
    colorTheme: 'from-green-500 to-emerald-600',
    iconSymbol: 'vegetable',
  },
  'trung-luoc': {
    benefitsVi: 'Trứng luộc giữ trọn vẹn 100% choline cho não bộ, lutein cho mắt và albumin chất lượng cao mà không thêm chất béo dư thừa từ dầu chiên. Tuyệt vời cho giảm cân.',
    healthTags: ['Bổ não Choline', 'Tốt cho mắt', 'Hỗ trợ giảm cân', 'Protein tinh khiết'],
    flavorProfileVi: 'Lòng trắng mềm mướt giòn nhẹ, lòng đỏ dẻo quánh bùi bùi dầm nước mắm ớt ăn cùng cơm nóng.',
    originVi: 'Món ăn giản dị nhất nhưng luôn hiện diện trong bữa cơm gia đình từ xưa đến nay.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630',
    colorTheme: 'from-amber-300 to-yellow-500',
    iconSymbol: 'egg',
  },
  'muc-xao-chua-ngot': {
    benefitsVi: 'Mực giàu taurine, selen và đạm sinh học giúp điều hòa huyết áp, chống mệt mỏi; dứa chứa enzyme bromelain kích thích tiêu hóa đạm và chống viêm.',
    healthTags: ['Giàu Taurine', 'Enzyme tiêu hóa', 'Ít calo', 'Tăng miễn dịch'],
    flavorProfileVi: 'Từng miếng mực giòn sần sật ngọt lịm quyện nước sốt dứa cà chua chua ngọt thanh tao, thơm nồng mùi cần tây.',
    originVi: 'Món xào hải sản quen thuộc trên mâm cơm gia đình và các bữa tiệc Việt.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-lam-muc-xao-chua-ngot-gion-ngon-khong-tanh-01020',
    colorTheme: 'from-orange-500 to-rose-600',
    iconSymbol: 'seafood',
  },
  'suon-xao-chua-ngot': {
    benefitsVi: 'Sườn heo cung cấp canxi, collagen từ sụn non và sắt hữu cơ; nước sốt chua ngọt tự nhiên kích thích dịch vị dạ dày giúp ăn ngon miệng.',
    healthTags: ['Bổ canxi & collagen', 'Kích thích vị giác', 'Giàu năng lượng', 'Bổ huyết'],
    flavorProfileVi: 'Miếng sườn vàng giòn se cạnh, phủ lớp sốt chua ngọt bóng bẩy sánh đỏ đậm đà, cắn ngập thịt mềm thơm.',
    originVi: 'Món ăn gia đình được trẻ em và người lớn trên khắp ba miền yêu thích nhất.',
    sourceName: 'Bách hóa XANH',
    sourceUrl: 'https://www.bachhoaxanh.com/kinh-nghiem-hay/cach-lam-suon-xao-chua-ngot-ngon-chuan-vi-11234',
    colorTheme: 'from-amber-600 to-red-600',
    iconSymbol: 'meat',
  },
  'canh-kho-qua-nhoi-thit': {
    benefitsVi: 'Khổ qua chứa charantin và polypeptide-p hỗ trợ hạ đường huyết tự nhiên, giải nhiệt gan cực mạnh; kết hợp thịt nạc băm giàu đạm và mộc nhĩ làm sạch huyết quản.',
    healthTags: ['Hạ đường huyết', 'Thanh lọc gan', 'Mát huyết tiêu độc', 'Chống oxy hóa'],
    flavorProfileVi: 'Vị đắng đầu lưỡi chuyển thành hậu ngọt thanh sâu lắng, nước canh trong veo quyện nhân thịt mộc nhĩ giòn ngọt.',
    originVi: 'Món canh truyền thống mang ý nghĩa xua đi muộn phiền gian khó (khổ đi qua) trong mâm cơm Tết Nam Bộ.',
    sourceName: 'VnExpress Cooking',
    sourceUrl: 'https://vnexpress.net/canh-kho-qua-nhoi-thit-thanh-mat-giai-nhiet-4221102.html',
    colorTheme: 'from-emerald-600 to-teal-700',
    iconSymbol: 'soup',
  },
  'bo-cuon-la-lot': {
    benefitsVi: 'Lá lốt có tinh dầu ấm tỳ vị, giảm đau nhức xương khớp, trị phong hàn; thịt bò thăn bổ huyết, giàu carnitine tăng cường sinh lực.',
    healthTags: ['Trừ phong thấp', 'Ấm tỳ vị', 'Bổ máu', 'Tăng sinh lực'],
    flavorProfileVi: 'Mùi thơm nồng quyến rũ không thể nhầm lẫn của lá lốt nướng/áp chảo quyện cùng nhân thịt bò mềm mọng nước chấm nước mắm chua ngọt.',
    originVi: 'Món ngon nức tiếng của ẩm thực đường phố và bữa ăn sum họp gia đình Nam Bộ.',
    sourceName: 'Vào Bếp DMX',
    sourceUrl: 'https://www.dienmayxanh.com/vao-bep/cach-lam-bo-cuon-la-lot-ap-chao-thom-nuc-mui-10293',
    colorTheme: 'from-green-700 to-amber-700',
    iconSymbol: 'meat',
  },
  'ga-nau-nam': {
    benefitsVi: 'Nấm đông cô chứa lentinan tăng cường hệ miễn dịch; hạt sen an thần dưỡng tâm giúp ngủ sâu; thịt gà ta bồi bổ nguyên khí cơ thể.',
    healthTags: ['An thần dưỡng tâm', 'Tăng miễn dịch', 'Bồi bổ nguyên khí', 'Chống suy nhược'],
    flavorProfileVi: 'Nước hầm ngọt thanh từ xương gà và hạt sen bở tơi bùi béo, nấm đông cô thơm sâu lắng đậm vị.',
    originVi: 'Món canh dưỡng sinh bồi bổ sức khỏe của người Việt mỗi khi giao mùa hoặc sau ốm dậy.',
    sourceName: 'Mon Ngon Moi Ngay',
    sourceUrl: 'https://monngonmoingay.com/ga-nau-nam-dong-co/',
    colorTheme: 'from-yellow-600 to-amber-800',
    iconSymbol: 'soup',
  },
  'canh-cua-mong-toi': {
    benefitsVi: 'Cua đồng cực giàu canxi hữu cơ sinh học giúp phát triển xương và răng; rau mồng tơi chứa chất nhầy polysaccharide thanh nhiệt, nhuận tràng, giải độc cơ thể.',
    healthTags: ['Giàu canxi sinh học', 'Nhuận tràng tiêu độc', 'Giải nhiệt mùa hè', 'Bổ tỳ vị'],
    flavorProfileVi: 'Mảng riêu cua đồng thơm ngọt tự nhiên béo ngậy, hòa quyện cùng nước canh rau mồng tơi thanh mát ngọt lịm.',
    originVi: 'Món canh giải nhiệt số một của mâm cơm mùa hè đồng bằng Bắc Bộ và Trung Bộ.',
    sourceName: 'VnExpress Cooking',
    sourceUrl: 'https://vnexpress.net/canh-cua-dong-mong-toi-mat-ruot-ngay-he-4123456.html',
    colorTheme: 'from-emerald-500 to-teal-600',
    iconSymbol: 'soup',
  },
};


/**
 * Thông tin công dụng, dược tính và mẹo chọn mua cho từng nguyên liệu
 */
export const INGREDIENT_METADATA: Record<string, IngredientMetadata> = {
  'pork-belly-raw': {
    benefitsVi: 'Cung cấp năng lượng cao, vitamin B1, B6, kẽm và sắt giúp phục hồi thể lực nhanh chóng.',
    nutritionTags: ['Giàu đạm', 'Bổ sung sắt & kẽm', 'Vitamin B1'],
    selectionTip: 'Thịt có màu hồng tươi sáng, da mỏng, lớp mỡ trắng trong, ấn tay vào có độ đàn hồi tốt, không dính nhớt.',
    medicinalValueVi: 'Vị ngọt, tính bình, có tác dụng tư âm, nhuận táo, bổ huyết hư.',
  },
  'pork-mince-raw': {
    benefitsVi: 'Dễ nhai, dễ hấp thu, thích hợp cho trẻ nhỏ, người già và chế biến các món canh ngọt mát.',
    nutritionTags: ['Protein dễ tiêu', 'Phù hợp người ốm', 'Vitamin B12'],
    selectionTip: 'Nên chọn miếng nạc vai tươi có chút mỡ rồi nhờ xay trực tiếp tại quầy; thịt xay sẵn phải đỏ tươi, không chảy nước.',
    medicinalValueVi: 'Bổ tỳ vị, cung cấp dưỡng chất bồi bổ sinh lực cơ thể.',
  },
  'beef-sirloin-raw': {
    benefitsVi: 'Thịt bò nạc đỏ giàu sắt heme sinh hồng cầu, chống mệt mỏi, giàu kẽm tăng sức đề kháng.',
    nutritionTags: ['Sắt sinh học cao', 'Kẽm tăng đề kháng', 'Creatine cơ bắp'],
    selectionTip: 'Thịt màu đỏ tươi, thớ thịt nhỏ mịn, khô ráo, ấn tay có độ đàn hồi ngay lập tức, mỡ màu vàng nhạt.',
    medicinalValueVi: 'Vị ngọt, tính ấm, bổ tỳ ích vị, cường tráng gân cốt, bổ huyết.',
  },
  'chicken-thigh-raw': {
    benefitsVi: 'Thịt gà ta giàu đạm nạc, ít chất béo bão hòa, bổ sung niacin và phốt pho cho xương chắc khỏe.',
    nutritionTags: ['Đạm nạc chất lượng', 'Phốt pho bổ xương', 'Ít cholesterol xấu'],
    selectionTip: 'Da gà vàng nhạt tự nhiên, thịt săn chắc không có mùi lạ, không có vết bầm máu dưới da.',
    medicinalValueVi: 'Vị ngọt, tính ấm, ôn trung ích khí, bổ tinh tủy, rất tốt cho người gầy yếu.',
  },
  'shrimp-fresh-raw': {
    benefitsVi: 'Giàu canxi, magie, photpho tốt cho xương khớp; giàu kẽm và selen tăng khả năng miễn dịch.',
    nutritionTags: ['Canxi dồi dào', 'Chống oxy hóa Astaxanthin', 'Selen miễn dịch'],
    selectionTip: 'Thân tôm trong suốt, dính chặt vào đầu, đuôi tôm xếp gọn, không bị nhớt hay có mùi lạ.',
    medicinalValueVi: 'Vị ngọt, tính ấm, bổ thận tráng dương, thông sữa, giải độc.',
  },
  'tofu-fresh-raw': {
    benefitsVi: 'Protein thực vật hoàn hảo không chứa cholesterol, giàu canxi phòng loãng xương, isoflavone đẹp da.',
    nutritionTags: ['Không cholesterol', 'Isoflavone chống lão hóa', 'Canxi hữu cơ'],
    selectionTip: 'Màu trắng ngà tự nhiên, sờ mềm mịn nhẹ tay, thơm thoang thoảng mùi đậu nành, không nhớt hay chua.',
    medicinalValueVi: 'Vị ngọt, tính mát, thanh nhiệt giải độc, sinh tân nhuận táo.',
  },
  'water-spinach-fresh': {
    benefitsVi: 'Giàu chất xơ, vitamin A, C, sắt và canxi; hỗ trợ tiêu hóa, giải độc mùa hè và giảm hấp thu mỡ.',
    nutritionTags: ['Chất xơ tự nhiên', 'Vitamin A sáng mắt', 'Giải nhiệt'],
    selectionTip: 'Ngọn nhỏ cứng cáp, lá xanh tươi tự nhiên, không chọn mớ rau ngọn quá to mập bất thường.',
    medicinalValueVi: 'Vị ngọt, tính mát, thanh nhiệt giải độc, lợi tiểu, nhuận trường.',
  },
  'katuk-fresh': {
    benefitsVi: 'Hàm lượng vitamin C và đạm thực vật cực cao so với các loại rau khác; giải nhiệt, bổ máu, mát gan.',
    nutritionTags: ['Cực giàu Vitamin C', 'Đạm thực vật cao', 'Thanh lọc gan'],
    selectionTip: 'Lá xanh đậm vừa phải, phiến lá dày nguyên vẹn, cọng non giòn, không chọn lá xoăn tít già.',
    medicinalValueVi: 'Vị ngọt nhạt, tính mát, giải nhiệt, bổ huyết, sinh tân dịch, lợi sữa.',
  },
  'pumpkin-fresh': {
    benefitsVi: 'Dồi dào beta-carotene chuyển hóa thành vitamin A sáng mắt, giàu chất xơ hòa tan bảo vệ dạ dày.',
    nutritionTags: ['Beta-Carotene', 'Vitamin A', 'Tăng cường miễn dịch', 'Chất xơ hòa tan'],
    selectionTip: 'Quả tròn trịa nặng tay, vỏ cứng dày, cuống còn tươi, ruột bí vàng cam đậm thơm.',
    medicinalValueVi: 'Vị ngọt, tính ấm, bổ trung ích khí, sát trùng, giải độc.',
  },
  'garlic-fresh': {
    benefitsVi: 'Chứa allicin là kháng sinh tự nhiên mạnh mẽ, kháng khuẩn, kháng virus, hạ mỡ máu và huyết áp.',
    nutritionTags: ['Kháng sinh tự nhiên', 'Allicin bảo vệ tim', 'Tăng miễn dịch'],
    selectionTip: 'Củ tròn căng mẩy, tép tỏi khít chặt vào nhau, vỏ ngoài khô ráo không mọc mầm xanh.',
    medicinalValueVi: 'Vị cay, tính ấm, hành khí chỉ thống, sát trùng giải độc, tiêu thực tiêu trướng.',
  },
  'onion-fresh': {
    benefitsVi: 'Chứa chất chống oxy hóa quercetin, hạ đường huyết, tan mỡ máu và ngăn ngừa xơ vữa động mạch.',
    nutritionTags: ['Quercetin chống ung thư', 'Hạ đường huyết', 'Bảo vệ tim mạch'],
    selectionTip: 'Củ tròn đều, vỏ mỏng bóng sáng ôm sát thân củ, rễ còn nguyên và cứng chắc.',
    medicinalValueVi: 'Vị cay hơi ngọt, tính ấm, giải biểu phát hãn, chỉ khái, tiêu đàm.',
  },
  'scallion-fresh': {
    benefitsVi: 'Giàu tinh dầu allicin và vitamin C giúp thông mũi, giải cảm cúm, kích thích vị giác ngon miệng.',
    nutritionTags: ['Tinh dầu thông mũi', 'Vitamin C & K', 'Kích thích tiêu hóa'],
    selectionTip: 'Phần gốc trắng mập tròn, cọng lá xanh mướt không dập nát hay vàng úa.',
    medicinalValueVi: 'Vị cay, tính ấm, thông dương khí, giải cảm hàn, tiêu viêm.',
  },
  'egg-chicken-raw': {
    benefitsVi: 'Nguồn đạm chuẩn sinh học, giàu choline phát triển trí não, lutein bảo vệ hoàng điểm mắt.',
    nutritionTags: ['Choline bổ não', 'Lutein sáng mắt', 'Đạm hoàn hảo 100%'],
    selectionTip: 'Vỏ ngoài ráp nhẹ có phấn mỏng, lắc không kêu ọc ạch, cầm chắc tay.',
    medicinalValueVi: 'Vị ngọt, tính bình, bổ khí huyết, dưỡng tâm an thần.',
  },
  'tomato-fresh-raw': {
    benefitsVi: 'Giàu chất chống oxy hóa lycopene, vitamin C và kali giúp làm chậm lão hóa, bảo vệ da và tim.',
    nutritionTags: ['Lycopene chống ung thư', 'Vitamin C dồi dào', 'Hạ huyết áp'],
    selectionTip: 'Quả đỏ hồng tự nhiên, cuống lá xanh tươi dính chặt vào quả, cầm chắc tay mềm vừa phải.',
    medicinalValueVi: 'Vị ngọt chua, tính mát, thanh nhiệt tiêu khát, kiện tỳ tiêu thực.',
  },
  'ginger-fresh': {
    benefitsVi: 'Tinh dầu gingerol có tác dụng giữ ấm dạ dày, chống buồn nôn, giảm đau nhức khớp và tăng miễn dịch.',
    nutritionTags: ['Gingerol kháng viêm', 'Giảm buồn nôn', 'Ấm kinh lạc'],
    selectionTip: 'Củ gừng ta nhỏ củ nhưng thơm nồng, vỏ mỏng nhiều nhánh, không chọn củ to xốp mọng nước.',
    medicinalValueVi: 'Vị cay, tính ấm, phát biểu tán hàn, ôn trung chỉ ẩu, hóa đàm chỉ khái.',
  },
  'lemongrass-fresh': {
    benefitsVi: 'Tinh dầu citral giải độc gan thận, lợi tiểu, hạ huyết áp, xua tan căng thẳng mệt mỏi.',
    nutritionTags: ['Tinh dầu Citral', 'Thanh lọc thận', 'Kháng khuẩn đường ruột'],
    selectionTip: 'Thân củ trắng mập, bẹ sả ôm chặt, lá tươi xanh không khô héo.',
    medicinalValueVi: 'Vị cay the, tính ấm, thông kinh lạc, tiêu phù thũng, giải cảm sốt.',
  },
  'mung-bean-whole-dry': {
    benefitsVi: 'Thanh nhiệt giải độc hàng đầu, giàu folate và chất xơ, giảm cholesterol xấu và bảo vệ tim.',
    nutritionTags: ['Giải nhiệt độc', 'Giàu Folate', 'Chất xơ ngừa táo bón'],
    selectionTip: 'Hạt đều đặn, vỏ xanh bóng, không bị mọt cắn hay có mùi mốc ẩm.',
    medicinalValueVi: 'Vị ngọt, tính mát, thanh nhiệt giải độc, tiêu thử lợi thủy.',
  },
  'choy-sum-fresh': {
    benefitsVi: 'Cải ngọt giàu canxi thực vật, vitamin K và beta-carotene tốt cho xương và mắt, hỗ trợ tiêu hóa.',
    nutritionTags: ['Canxi cho xương', 'Vitamin K', 'Chất xơ giòn ngọt'],
    selectionTip: 'Lá xanh mướt không sâu rầy, cọng non giòn, không bị nở hoa vàng quá già.',
    medicinalValueVi: 'Vị ngọt, tính mát, lợi tiểu tràng, thanh nhiệt tiêu độc.',
  },
  'mustard-greens-fresh': {
    benefitsVi: 'Cải bẹ xanh có vị cay nồng chứa glucosinolate kháng khuẩn, thông đờm, hỗ trợ người ho có đờm.',
    nutritionTags: ['Glucosinolate', 'Thông họng trừ đờm', 'Giàu Vitamin A'],
    selectionTip: 'Cọng bẹ dày giòn, lá xanh thẫm tươi cứng cáp, không dập nát.',
    medicinalValueVi: 'Vị cay, tính ấm, ôn trung tán hàn, lợi khí hóa đàm.',
  },
  'rice-regular-dry': {
    benefitsVi: 'Nguồn tinh bột phức hợp cung cấp năng lượng thiết yếu mỗi ngày cho não bộ và mọi hoạt động cơ bắp.',
    nutritionTags: ['Năng lượng bền vững', 'Dễ tiêu hóa', 'Không gây dị ứng'],
    selectionTip: 'Hạt gạo đều đặn mẩy căng, màu trắng trong hoặc đục tự nhiên, thơm mùi cám mới.',
    medicinalValueVi: 'Vị ngọt, tính bình, bổ trung ích khí, kiện tỳ dưỡng vị.',
  },
  'rice-glutinous-dry': {
    benefitsVi: 'Gạo nếp dồi dào năng lượng, hàm lượng amylopectin cao tạo độ dẻo mềm bùi, ấm bụng dài lâu.',
    nutritionTags: ['Dẻo thơm ngọt', 'No lâu', 'Bổ tỳ vị'],
    selectionTip: 'Hạt nếp tròn mẩy, màu trắng đục tự nhiên, không gãy vụn hay bạc bụng.',
    medicinalValueVi: 'Vị ngọt, tính ấm, bổ phế kiện tỳ, sáp trường chỉ hãn.',
  },
  'fish-basa-raw': {
    benefitsVi: 'Cá basa giàu Omega-3 tốt cho não bộ và mắt, đạm trắng dễ hấp thu bồi bổ tim mạch.',
    nutritionTags: ['Omega-3 DHA & EPA', 'Đạm trắng dễ tiêu', 'Tốt cho tim'],
    selectionTip: 'Khúc cá thớ trắng hồng, lớp mỡ trắng trong, ấn tay đàn hồi không dính nhớt.',
    medicinalValueVi: 'Vị ngọt, tính bình, kiện tỳ ích khí, bổ hư lao.',
  },
  'squid-fresh-raw': {
    nameVi: 'Mực ống tươi',
    canonicalUnit: 'g',
    category: 'seafood',
    scientificName: 'Loligo edulis',
    benefitsVi: 'Dồi dào protein tinh khiết, taurine điều hòa huyết áp, đồng và vitamin B12 hỗ trợ tạo hồng cầu.',
    nutritionTags: ['Giàu Taurine', 'Đồng & B12', 'Protein không mỡ'],
    selectionTip: 'Mắt trong, râu dính chặt vào đầu, da óng ánh đốm nâu tím, ấn tay thịt dày đàn hồi.',
    medicinalValueVi: 'Vị mặn, tính bình, tư âm nhuận táo, bổ huyết dưỡng tâm.',
    tinhChatDongY: { tinhVi: 'Vị mặn ngọt, tính bình', quyKinh: 'Can, Thận', tacDung: 'Bổ huyết, ích khí, dưỡng âm sinh tân dịch.' },
    chonMuaTip: 'Chọn con mực mắt trong veo, thân chắc nịch, không bị mềm nhũn hay chuyển màu trắng bợt.',
    baoQuanTip: 'Rửa sạch túi mực, để ráo bọc kín cấp đông -18°C hoặc dùng trong 24h ngăn mát.',
  },
  'pineapple-fresh': {
    nameVi: 'Dứa / Thơm tươi',
    canonicalUnit: 'g',
    category: 'fruit',
    scientificName: 'Ananas comosus',
    benefitsVi: 'Chứa enzym bromelain phân giải protein giúp tiêu hóa nhanh, chống viêm khớp, giàu vitamin C và mangan.',
    nutritionTags: ['Enzym Bromelain', 'Vitamin C', 'Mangan chống oxy hóa'],
    selectionTip: 'Quả tròn bầu, mắt to đều nở rộng, màu vàng rực từ cuống, ngửi có mùi thơm ngọt tự nhiên.',
    medicinalValueVi: 'Vị chua ngọt, tính bình, sinh tân chỉ khát, tiêu thực chỉ tả.',
    tinhChatDongY: { tinhVi: 'Vị ngọt chua, tính bình', quyKinh: 'Tỳ, Vị', tacDung: 'Thanh nhiệt giải thử, sinh tân chỉ khát, lợi tiểu tiêu thũng.' },
    chonMuaTip: 'Không mua quả còn xanh ngắt hoặc quá chín mềm ủng có mùi lên men rượu.',
    baoQuanTip: 'Bảo quản nguyên quả nơi thoáng gió; đã gọt vỏ để hộp kín ngăn mát 2-3 ngày.',
  },
  'celery-fresh': {
    nameVi: 'Cần tây tươi',
    canonicalUnit: 'g',
    category: 'vegetable',
    scientificName: 'Apium graveolens',
    benefitsVi: 'Chứa apigenin và phthalide giúp giãn mạch máu hạ huyết áp, lợi tiểu tự nhiên, thải độc axit uric.',
    nutritionTags: ['Hạ huyết áp', 'Giàu Apigenin', 'Lợi tiểu thải độc'],
    selectionTip: 'Cọng dày tròn mẩy, bẹ lá màu xanh sáng giòn, không bị giập nát hay úa vàng ở gốc.',
    medicinalValueVi: 'Vị ngọt đắng, tính mát, bình can thanh nhiệt, lợi thủy giáng áp.',
    tinhChatDongY: { tinhVi: 'Vị cay ngọt, tính mát', quyKinh: 'Can, Vị, Bàng quang', tacDung: 'Bình can tiềm dương, thanh nhiệt trừ đàm, lợi niệu hạ áp.' },
    chonMuaTip: 'Bẻ thử cọng cần tây giòn tanh tách, không có xơ dai dẳng là cần non ngọt.',
    baoQuanTip: 'Cắt gốc, cắm vào cốc nước hoặc bọc giấy báo để ngăn mát rau củ 1 tuần.',
  },
  'pork-ribs-raw': {
    nameVi: 'Sườn heo non',
    canonicalUnit: 'g',
    category: 'meat',
    scientificName: 'Sus domesticus',
    benefitsVi: 'Dồi dào canxi, collagen, photpho và đạm sinh học giúp nuôi dưỡng sụn khớp và tạo máu.',
    nutritionTags: ['Canxi & Collagen', 'Sắt heme', 'Protein cơ bắp'],
    selectionTip: 'Sườn non dẹp nhỏ, màu hồng tươi sáng, có dính kèm sụn giòn, ấn tay đàn hồi không dính nhớt.',
    medicinalValueVi: 'Vị ngọt mặn, tính bình, bổ trung ích khí, dưỡng huyết nhuận táo.',
    tinhChatDongY: { tinhVi: 'Vị ngọt, tính bình', quyKinh: 'Tỳ, Vị, Thận', tacDung: 'Tư âm nhuận táo, bổ ích tinh huyết, mạnh gân cốt.' },
    chonMuaTip: 'Chọn dải sườn xương nhỏ dẹt nhiều thịt nạc, sụn trắng mềm không bị khô quắt.',
    baoQuanTip: 'Rửa sạch thấm khô bọc màng thực phẩm, ngăn mát 0-4°C 1-2 ngày hoặc cấp đông.',
  },
  'bitter-melon-fresh': {
    nameVi: 'Mướp đắng / Khổ qua',
    canonicalUnit: 'g',
    category: 'vegetable',
    scientificName: 'Momordica charantia',
    benefitsVi: 'Giàu hợp chất charantin, vicine và lectin hỗ trợ kiểm soát đường huyết, thanh nhiệt cơ thể, bổ gan.',
    nutritionTags: ['Kiểm soát đường huyết', 'Vitamin C gấp 2 chanh', 'Thanh nhiệt giải độc'],
    selectionTip: 'Quả có gai to nở đều, màu xanh tươi sáng, thân quả mập chắc tay, không quá non hay quá chín đỏ.',
    medicinalValueVi: 'Vị đắng, tính hàn, thanh tâm minh mục, giải nhiệt khử độc.',
    tinhChatDongY: { tinhVi: 'Vị đắng, tính hàn', quyKinh: 'Tâm, Tỳ, Vị, Can', tacDung: 'Thanh nhiệt giải thử, tả hỏa minh mục, tiêu đờm giải khát.' },
    chonMuaTip: 'Quả gai nhọn li ti thường đắng hơn quả gai tròn to nở rộng.',
    baoQuanTip: 'Bọc màng bọc thực phẩm bảo quản ngăn mát tủ lạnh từ 4-6 ngày.',
  },
  'wood-ear-mushroom-dry': {
    nameVi: 'Mộc nhĩ / Nấm mèo khô',
    canonicalUnit: 'g',
    category: 'mushroom',
    scientificName: 'Auricularia auricula-judae',
    benefitsVi: 'Hàm lượng chất sắt thực vật và chất xơ hòa tan cực cao, làm sạch thành mạch máu, chống đông máu bất thường.',
    nutritionTags: ['Cực giàu Sắt', 'Chất xơ làm sạch ruột', 'Chống huyết khối'],
    selectionTip: 'Cánh nấm to dày, mặt trên màu nâu đen mịn bóng, mặt dưới phủ lớp nhung cà phê khô ráo, thơm dịu.',
    medicinalValueVi: 'Vị ngọt, tính bình, lương huyết chỉ huyết, hoạt huyết nhuận tràng.',
    tinhChatDongY: { tinhVi: 'Vị ngọt, tính bình', quyKinh: 'Vị, Đại tràng', tacDung: 'Bổ khí dưỡng huyết, nhuận phế chỉ huyết, thông tiện.' },
    chonMuaTip: 'Không mua nấm có đốm trắng mốc hoặc tai nấm mỏng nát gãy vụn.',
    baoQuanTip: 'Bảo quản hũ thủy tinh kín nơi khô ráo, thoáng mát có thể để cả năm.',
  },
  'piper-lolot-leaves-fresh': {
    nameVi: 'Lá lốt tươi',
    canonicalUnit: 'g',
    category: 'herb',
    scientificName: 'Piper sarmentosum',
    benefitsVi: 'Chứa tinh dầu piperine và flavonoid kháng khuẩn mạnh, giảm đau xương khớp, ấm tỳ vị trừ phong hàn.',
    nutritionTags: ['Flavonoid kháng viêm', 'Giảm nhức xương khớp', 'Tinh dầu ấm bụng'],
    selectionTip: 'Lá to bản dày màu xanh đậm, phiến lá nguyên vẹn bóng mượt, ngửi thơm nồng tự nhiên.',
    medicinalValueVi: 'Vị cay nồng, tính ấm, ôn trung tán hàn, hạ khí chỉ thống.',
    tinhChatDongY: { tinhVi: 'Vị cay, mùi thơm, tính ấm', quyKinh: 'Tỳ, Vị, Can, Phế', tacDung: 'Ôn trung tán hàn, khu phong trừ thấp, kích thích tiêu hóa.' },
    chonMuaTip: 'Chọn lá lốt bánh tẻ màu xanh thẫm, cuống còn tươi, không mua lá sâu rách hay ngả vàng.',
    baoQuanTip: 'Bọc khăn giấy khô để trong hộp nhựa ngăn mát bảo quản được 5-7 ngày.',
  },
  'shiitake-mushroom-dry': {
    nameVi: 'Nấm đông cô khô',
    canonicalUnit: 'g',
    category: 'mushroom',
    scientificName: 'Lentinula edodes',
    benefitsVi: 'Dồi dào polysaccharide lentinan kích hoạt tế bào miễn dịch, beta-glucan hạ cholesterol và bảo vệ tim mạch.',
    nutritionTags: ['Lentinan miễn dịch', 'Beta-Glucan hạ mỡ', 'Ergosterol tạo Vitamin D'],
    selectionTip: 'Mũ nấm tròn dày hình chén, mặt trên nứt hoa trắng đều, mùi thơm nấm khô đặc trưng thanh tao.',
    medicinalValueVi: 'Vị ngọt, tính bình, bổ tỳ vị, ích khí hòa huyết, tăng cường sức khỏe.',
    tinhChatDongY: { tinhVi: 'Vị ngọt, tính bình', quyKinh: 'Tỳ, Vị, Can', tacDung: 'Kiện tỳ ích khí, bổ gan dưỡng huyết, chống suy nhược.' },
    chonMuaTip: 'Chọn nấm chân ngắn, tán nấm cúp vào trong, mặt dưới lá tia nấm màu vàng rơm sáng.',
    baoQuanTip: 'Để trong hộp kín có gói hút ẩm, nơi khô ráo thoáng khí.',
  },
  'lotus-seeds-dry': {
    nameVi: 'Hạt sen khô',
    canonicalUnit: 'g',
    category: 'grain',
    scientificName: 'Nelumbo nucifera',
    benefitsVi: 'Chứa glucozit và enzyme chống lão hóa L-isoaspartyl methyltransferase, an thần dễ ngủ, dưỡng tâm ích thận.',
    nutritionTags: ['An thần dưỡng tâm', 'Dễ ngủ sâu giấc', 'Chống lão hóa tế bào'],
    selectionTip: 'Hạt sen tròn đều mẩy, màu trắng ngà hoặc vàng nhạt tự nhiên, không bị mọt cắn hay vỡ vụn.',
    medicinalValueVi: 'Vị ngọt, tính bình, bổ tỳ chỉ tả, ích thận sáp tinh, dưỡng tâm an thần.',
    tinhChatDongY: { tinhVi: 'Vị ngọt chát, tính bình', quyKinh: 'Tâm, Tỳ, Thận', tacDung: 'Dưỡng tâm an thần, kiện tỳ chỉ tả, bổ thận ích khí.' },
    chonMuaTip: 'Hạt sen khô Huế nấu rất nhanh bở tơi và thơm đậm đà đặc trưng.',
    baoQuanTip: 'Bảo quản hũ kín tránh ánh sáng trực tiếp và độ ẩm cao.',
  },
  'field-crab-puree': {
    nameVi: 'Cua đồng xay nhuyễn',
    canonicalUnit: 'g',
    category: 'seafood',
    scientificName: 'Somanniathelphusa sinensis',
    benefitsVi: 'Nguồn canxi sinh học dồi dào bậc nhất (hơn 5000mg/100g), sắt hữu cơ và kẽm ngừa loãng xương, còi xương.',
    nutritionTags: ['Canxi sinh học siêu cao', 'Kẽm & Sắt dồi dào', 'Đạm đồng quê'],
    selectionTip: 'Cua tươi sống khỏe mạnh sau đó xay nhuyễn; thịt cua xay có màu xám hồng tự nhiên thơm mùi đồng nội.',
    medicinalValueVi: 'Vị mặn, tính hàn, tán ứ huyết, nối liền gân xương, giải độc nhiệt.',
    tinhChatDongY: { tinhVi: 'Vị mặn, tính hàn', quyKinh: 'Can, Thận', tacDung: 'Tán ứ tiêu ung, thông kinh lạc, mạnh gân xương, hạ hỏa giải độc.' },
    chonMuaTip: 'Nên mua tại quầy uy tín xay từ cua còn sống nguyên con bò khỏe, không mua cua đã chết bốc mùi ươn.',
    baoQuanTip: 'Ướp đá lạnh hoặc cấp đông -18°C ngay sau khi xay, nấu trong vòng 24 giờ.',
  },
  'malabar-spinach-fresh': {
    nameVi: 'Rau mồng tơi tươi',
    canonicalUnit: 'g',
    category: 'vegetable',
    scientificName: 'Basella alba',
    benefitsVi: 'Chất nhầy pectin và polysaccharide bảo vệ niêm mạc dạ dày, nhuận tràng chống táo bón, dồi dào vitamin A và canxi.',
    nutritionTags: ['Chất nhầy nhuận tràng', 'Vitamin A & Sắt', 'Thanh nhiệt giải độc'],
    selectionTip: 'Đọt mồng tơi nhỏ cứng cáp, lá xanh đậm dày, không mua loại ngọn quá mập mạp bón đạm thừa.',
    medicinalValueVi: 'Vị ngọt, tính hàn, thanh nhiệt tán nhiệt, nhuận tràng thông tiện.',
    tinhChatDongY: { tinhVi: 'Vị ngọt nhạt, tính hàn', quyKinh: 'Tâm, Can, Tỳ, Đại tràng', tacDung: 'Thanh nhiệt lương huyết, giải độc tiêu viêm, hoạt trường nhuận táo.' },
    chonMuaTip: 'Rau mồng tơi trồng tự nhiên ngọn ngắn chắc, bẻ giòn, nấu nước canh trong không nhớt đục.',
    baoQuanTip: 'Không rửa trước khi bảo quản, bọc giấy báo để ngăn mát tủ lạnh 3-4 ngày.',
  },
};

export function getDishMetadata(recipeId: string): DishMetadata {
  const key = normalizeRecipeKey(recipeId);
  return DISH_METADATA[key] ?? DEFAULT_DISH_META;
}

export function getIngredientMetadata(ingredientId: string): IngredientMetadata {
  const item = INGREDIENT_METADATA[ingredientId];
  if (!item) return DEFAULT_ING_META;
  return {
    ...DEFAULT_ING_META,
    ...item,
    chonMuaTip: item.chonMuaTip ?? item.selectionTip,
    baoQuanTip: item.baoQuanTip ?? 'Bảo quản ngăn mát hoặc nơi khô thoáng theo tiêu chuẩn thực phẩm.',
  };
}
