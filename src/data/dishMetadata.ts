/**
 * Metadata trình bày ẩm thực trung tính cho giao diện Wiki.
 *
 * Quy tắc an toàn dữ liệu (WIKI_SEED_METADATA_SAFETY_R1 & ADR-008):
 * - TUYỆT ĐỐI KHÔNG chứa khẳng định y học, phòng/trị bệnh, dược tính Đông y (TCM) hay số liệu kcal/dinh dưỡng suy diễn.
 * - TUYỆT ĐỐI KHÔNG gán URL nguồn chưa kiểm chứng hay tự sinh bản ghi Ingredient domain.
 * - Món ăn chưa có mô tả ẩm thực trả về `flavorProfileVi: null`, `originVi: null` (không dựng nội dung mặc định).
 */

export interface DishCulinaryMetadata {
  flavorProfileVi: string | null;
  originVi: string | null;
  colorTheme: string;
}

const UNKNOWN_DISH_METADATA: DishCulinaryMetadata = {
  flavorProfileVi: null,
  originVi: null,
  colorTheme: 'from-slate-500 to-slate-700',
};

/**
 * Chuẩn hóa mã công thức về khóa nội bộ (bỏ tiền tố `dish-`, `drink-`, `fixture-`, `recipe-`).
 */
export function normalizeRecipeKey(recipeId: string): string {
  return recipeId
    .trim()
    .toLowerCase()
    .replace(/^(?:dish|drink|fixture|recipe)-/, '');
}

export const DISH_CULINARY_METADATA: Readonly<Record<string, DishCulinaryMetadata>> = {
  'thit-kho-trung': {
    flavorProfileVi: 'Thịt ba chỉ kho mềm với nước màu đường thắng sánh nâu, vị mặn ngọt hài hòa ăn kèm cơm trắng.',
    originVi: 'Món mặn truyền thống quen thuộc trong bữa cơm gia đình Việt Nam.',
    colorTheme: 'from-amber-500 to-orange-600',
  },
  'ga-rang-gung': {
    flavorProfileVi: 'Thịt gà rang săn sém cạnh, dậy mùi thơm nồng đặc trưng của gừng thái sợi.',
    originVi: 'Món mặn phổ biến trong bữa cơm gia đình miền Bắc và miền Trung.',
    colorTheme: 'from-yellow-500 to-amber-600',
  },
  'bo-xao-hanh-tay': {
    flavorProfileVi: 'Thịt bò thái mỏng xào lửa lớn giữ độ mềm ngọt, kết hợp hành tây giòn nhẹ và thơm mùi tỏi.',
    originVi: 'Món xào nhanh quen thuộc trong thực đơn gia đình Việt.',
    colorTheme: 'from-red-500 to-rose-700',
  },
  'canh-chua-tom': {
    flavorProfileVi: 'Nước canh vị chua thanh từ cà chua kết hợp vị ngọt tự nhiên của tôm tươi và hành lá.',
    originVi: 'Biến thể canh chua nấu nhanh phổ biến trong bữa cơm gia đình.',
    colorTheme: 'from-orange-400 to-red-500',
  },
  'dau-phu-sot-ca': {
    flavorProfileVi: 'Đậu phụ rán vàng lớp vỏ ngoài, bên trong mềm mịn thấm sốt cà chua đậm đà.',
    originVi: 'Món ăn dân dã phổ biến khắp ba miền Bắc - Trung - Nam.',
    colorTheme: 'from-red-400 to-orange-500',
  },
  'canh-bi-do-thit-bam': {
    flavorProfileVi: 'Bí đỏ ninh chín mềm bùi hòa quyện cùng vị ngọt từ thịt heo bằm xào thơm.',
    originVi: 'Món canh gia đình dễ nấu cho bữa trưa và bữa tối.',
    colorTheme: 'from-amber-400 to-orange-500',
  },
  'rau-muong-xao-toi': {
    flavorProfileVi: 'Rau muống xào lửa lớn giữ độ giòn xanh, dậy mùi tỏi đập dập phi thơm.',
    originVi: 'Món rau xào truyền thống gắn liền với bữa cơm thường nhật.',
    colorTheme: 'from-emerald-500 to-green-700',
  },
  'canh-rau-ngot-thit-bam': {
    flavorProfileVi: 'Lá rau ngót vò nhẹ nấu chín tới giữ màu xanh và vị ngọt thanh cùng thịt bằm.',
    originVi: 'Món canh truyền thống giản dị trong bữa cơm gia đình miền Bắc.',
    colorTheme: 'from-green-600 to-emerald-800',
  },
  'bo-kho': {
    flavorProfileVi: 'Nạm bò hầm mềm cùng cà rốt và sả đập dập, nước sốt sánh đậm mùi thơm gia vị.',
    originVi: 'Món hầm quen thuộc của ẩm thực miền Nam, thường dùng kèm bánh mì hoặc hủ tiếu.',
    colorTheme: 'from-orange-600 to-red-800',
  },
  'bo-luc-lac': {
    flavorProfileVi: 'Thịt bò cắt khối vuông áp chảo lửa lớn xém cạnh, dùng kèm khoai tây chiên giòn và hành tây.',
    originVi: 'Món áp chảo phổ biến trong thực đơn gia đình và tiệc nhỏ.',
    colorTheme: 'from-rose-600 to-amber-700',
  },
  'tra-chanh-sa': {
    flavorProfileVi: 'Trà xanh ủ hương sả đập dập kết hợp vị chua dịu của chanh tươi dùng lạnh.',
    originVi: 'Thức uống giải khát pha chế thủ công phổ biến tại Việt Nam.',
    colorTheme: 'from-lime-500 to-emerald-600',
  },
  'pho-bo': {
    flavorProfileVi: 'Nước dùng ninh từ thịt bò cùng gừng và hành tây nướng thơm, chan trên bánh phở mềm.',
    originVi: 'Món nước truyền thống tiêu biểu của ẩm thực Việt Nam.',
    colorTheme: 'from-amber-600 to-stone-800',
  },
  'ca-kho-to': {
    flavorProfileVi: 'Khúc cá basa kho nhỏ lửa trong nước hàng sánh sệt, đậm vị mặn ngọt và tiêu cay nhẹ.',
    originVi: 'Món kho tộ đặc trưng của vùng sông nước miền Tây Nam Bộ.',
    colorTheme: 'from-amber-700 to-orange-900',
  },
  'trung-chien-ca-chua': {
    flavorProfileVi: 'Trứng gà đánh bông chiên mềm quyện cùng cà chua xào chín mọng và hành hoa.',
    originVi: 'Món ăn gia đình chế biến nhanh gọn từ nguyên liệu sẵn có.',
    colorTheme: 'from-yellow-400 to-red-500',
  },
  'chao-ga': {
    flavorProfileVi: 'Cháo gạo tẻ ninh nhừ cùng đậu xanh bùi và nước luộc gà, thơm nhẹ mùi gừng tươi.',
    originVi: 'Món cháo truyền thống dùng cho bữa sáng hoặc bữa tối nhẹ.',
    colorTheme: 'from-amber-300 to-yellow-600',
  },
  'xoi-dau-xanh': {
    flavorProfileVi: 'Hạt nếp đồ chín dẻo tơi hòa quyện cùng đậu xanh bùi thơm.',
    originVi: 'Món xôi truyền thống phổ biến trong bữa sáng người Việt.',
    colorTheme: 'from-yellow-400 to-amber-500',
  },
  'cai-ngot-xao-toi': {
    flavorProfileVi: 'Cải ngọt xào nhanh trên lửa lớn giữ độ giòn ngọt tự nhiên và hương tỏi phi.',
    originVi: 'Món rau xào nhanh gọn trong thực đơn cơm nhà.',
    colorTheme: 'from-green-500 to-emerald-700',
  },
  'trung-luoc': {
    flavorProfileVi: 'Trứng gà luộc chín vừa theo thời gian canh chuẩn, bóc vỏ dễ dàng.',
    originVi: 'Món ăn cơ bản dùng kèm nước mắm hoặc ăn cùng cơm nóng.',
    colorTheme: 'from-amber-200 to-orange-400',
  },
  'muc-xao-chua-ngot': {
    flavorProfileVi: 'Mực ống khía vảy rồng chần sơ giòn sần sật xào lửa lớn cùng dứa, cà chua và cần tây.',
    originVi: 'Món hải sản xào quen thuộc trong bữa cơm gia đình.',
    colorTheme: 'from-orange-500 to-rose-600',
  },
  'suon-xao-chua-ngot': {
    flavorProfileVi: 'Sườn non chiên vàng cạnh rim trong sốt cà chua sánh bóng vị chua ngọt hài hòa.',
    originVi: 'Món mặn đưa cơm được ưa chuộng ở cả ba miền.',
    colorTheme: 'from-red-600 to-orange-700',
  },
  'canh-kho-qua-nhoi-thit': {
    flavorProfileVi: 'Khổ qua hầm vừa mềm với nhân thịt băm mộc nhĩ đậm vị, nước canh trong.',
    originVi: 'Món canh truyền thống quen thuộc trong mâm cơm miền Nam.',
    colorTheme: 'from-emerald-600 to-teal-800',
  },
  'bo-cuon-la-lot': {
    flavorProfileVi: 'Nhân thịt bò băm ướp gia vị cuốn trong lá lốt tươi, áp chảo dậy mùi thơm đặc trưng.',
    originVi: 'Món cuốn áp chảo/nướng dân dã phổ biến tại Việt Nam.',
    colorTheme: 'from-green-700 to-stone-800',
  },
  'ga-nau-nam': {
    flavorProfileVi: 'Thịt gà hầm mềm cùng nấm đông cô, hạt sen và cà rốt tạo vị ngọt tự nhiên.',
    originVi: 'Món hầm thanh nhẹ dùng nóng trong bữa cơm sum họp.',
    colorTheme: 'from-amber-600 to-yellow-800',
  },
  'canh-cua-mong-toi': {
    flavorProfileVi: 'Nước lọc cua đồng nấu đóng tảng gạch vàng thơm ăn cùng rau mồng tơi mềm ngọt.',
    originVi: 'Món canh đồng quê kinh điển của mùa hè miền Bắc.',
    colorTheme: 'from-lime-600 to-green-800',
  },
};

/**
 * Truy xuất thông tin trình bày ẩm thực của món ăn.
 * Món chưa có trong từ điển trả về giá trị rỗng trung thực (`null`), không tự suy diễn.
 */
export function getDishMetadata(recipeId: string): DishCulinaryMetadata {
  const key = normalizeRecipeKey(recipeId);
  return DISH_CULINARY_METADATA[key] ?? UNKNOWN_DISH_METADATA;
}
