// 元素实物图片数据
// 使用公开的元素图片资源，没有实物图片的元素（人造元素、稀有气体等）不包含
const elementImages = {
    // 1号元素 - 氢
    1: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Hydrogen_discharge_tube.jpg/220px-Hydrogen_discharge_tube.jpg',
    // 2号元素 - 氦（气体，无常见实物）
    // 3号元素 - 锂
    3: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Lithium_chunk.jpg/220px-Lithium_chunk.jpg',
    // 4号元素 - 铍
    4: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Beryllium_crystals.jpg/220px-Beryllium_crystals.jpg',
    // 5号元素 - 硼
    5: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Boron_pieces.jpg/220px-Boron_pieces.jpg',
    // 6号元素 - 碳
    6: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Diamond_and_graphite.jpg/220px-Diamond_and_graphite.jpg',
    // 7号元素 - 氮（气体，无常见实物）
    // 8号元素 - 氧（气体，无常见实物）
    // 9号元素 - 氟（气体，无常见实物）
    // 10号元素 - 氖（气体，无常见实物）
    // 11号元素 - 钠
    11: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Sodium_chunk.jpg/220px-Sodium_chunk.jpg',
    // 12号元素 - 镁
    12: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Magnesium_lump.jpg/220px-Magnesium_lump.jpg',
    // 13号元素 - 铝
    13: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Aluminium-4.jpg/220px-Aluminium-4.jpg',
    // 14号元素 - 硅
    14: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Silicon_polished_wafers.jpg/220px-Silicon_polished_wafers.jpg',
    // 15号元素 - 磷
    15: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/White_phosphorus_2.jpg/220px-White_phosphorus_2.jpg',
    // 16号元素 - 硫
    16: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Sulfur-sample.jpg/220px-Sulfur-sample.jpg',
    // 17号元素 - 氯（气体，无常见实物）
    // 18号元素 - 氩（气体，无常见实物）
    // 19号元素 - 钾
    19: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Potassium_chunk.jpg/220px-Potassium_chunk.jpg',
    // 20号元素 - 钙
    20: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Calcium_chunk.jpg/220px-Calcium_chunk.jpg',
    // 21号元素 - 钪
    21: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Scandium_sublimed_dendritic_and_1cm3_cube.jpg/220px-Scandium_sublimed_dendritic_and_1cm3_cube.jpg',
    // 22号元素 - 钛
    22: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Titanium_crystals.jpg/220px-Titanium_crystals.jpg',
    // 23号元素 - 钒
    23: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Vanadium-crystal_bar.jpg/220px-Vanadium-crystal_bar.jpg',
    // 24号元素 - 铬
    24: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Chromium_crystals.jpg/220px-Chromium_crystals.jpg',
    // 25号元素 - 锰
    25: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Manganese_dendritic_and_1cm3_cube.jpg/220px-Manganese_dendritic_and_1cm3_cube.jpg',
    // 26号元素 - 铁
    26: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Iron-4.jpg/220px-Iron-4.jpg',
    // 27号元素 - 钴
    27: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Cobalt.jpg/220px-Cobalt.jpg',
    // 28号元素 - 镍
    28: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Nickel_chunk.jpg/220px-Nickel_chunk.jpg',
    // 29号元素 - 铜
    29: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Copper_crystals.jpg/220px-Copper_crystals.jpg',
    // 30号元素 - 锌
    30: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Zinc_chunk.jpg/220px-Zinc_chunk.jpg',
    // 31号元素 - 镓
    31: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Gallium_crystals.jpg/220px-Gallium_crystals.jpg',
    // 32号元素 - 锗
    32: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Germanium_1.jpg/220px-Germanium_1.jpg',
    // 33号元素 - 砷
    33: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Arsenic_crystals.jpg/220px-Arsenic_crystals.jpg',
    // 34号元素 - 硒
    34: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Selenium_dendritic.jpg/220px-Selenium_dendritic.jpg',
    // 35号元素 - 溴
    35: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Bromine_in_ampoule.jpg/220px-Bromine_in_ampoule.jpg',
    // 36号元素 - 氪（气体，无常见实物）
    // 37号元素 - 铷
    37: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Rb2.jpg/220px-Rb2.jpg',
    // 38号元素 - 锶
    38: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Strontium_chunk.jpg/220px-Strontium_chunk.jpg',
    // 39号元素 - 钇
    39: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Yttrium_dendritic.jpg/220px-Yttrium_dendritic.jpg',
    // 40号元素 - 锆
    40: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Zirconium_crystals.jpg/220px-Zirconium_crystals.jpg',
    // 41号元素 - 铌
    41: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Niobium_crystals.jpg/220px-Niobium_crystals.jpg',
    // 42号元素 - 钼
    42: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Molybdenum_crystals.jpg/220px-Molybdenum_crystals.jpg',
    // 43号元素 - 锝（人造元素，无常见实物）
    // 44号元素 - 钌
    44: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Ruthenium_crystals.jpg/220px-Ruthenium_crystals.jpg',
    // 45号元素 - 铑
    45: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Rhodium_crystals.jpg/220px-Rhodium_crystals.jpg',
    // 46号元素 - 钯
    46: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Palladium_crystals.jpg/220px-Palladium_crystals.jpg',
    // 47号元素 - 银
    47: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Silver_crystals.jpg/220px-Silver_crystals.jpg',
    // 48号元素 - 镉
    48: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Cadmium_chunk.jpg/220px-Cadmium_chunk.jpg',
    // 49号元素 - 铟
    49: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Indium_crystals.jpg/220px-Indium_crystals.jpg',
    // 50号元素 - 锡
    50: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Tin_crystals.jpg/220px-Tin_crystals.jpg',
    // 51号元素 - 锑
    51: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Antimony_crystals.jpg/220px-Antimony_crystals.jpg',
    // 52号元素 - 碲
    52: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Tellurium_crystals.jpg/220px-Tellurium_crystals.jpg',
    // 53号元素 - 碘
    53: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Iodine_crystals.jpg/220px-Iodine_crystals.jpg',
    // 54号元素 - 氙（气体，无常见实物）
    // 55号元素 - 铯
    55: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Cesium.jpg/220px-Cesium.jpg',
    // 56号元素 - 钡
    56: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Barium_chunk.jpg/220px-Barium_chunk.jpg',
    // 57-71号元素 - 镧系元素（部分有实物）
    57: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Lanthanum_crystals.jpg/220px-Lanthanum_crystals.jpg',
    58: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Cerium_chunk.jpg/220px-Cerium_chunk.jpg',
    59: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Praseodymium_crystals.jpg/220px-Praseodymium_crystals.jpg',
    60: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Neodymium_crystals.jpg/220px-Neodymium_crystals.jpg',
    62: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Samarium_crystals.jpg/220px-Samarium_crystals.jpg',
    63: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Europium_crystals.jpg/220px-Europium_crystals.jpg',
    64: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Gadolinium_crystals.jpg/220px-Gadolinium_crystals.jpg',
    65: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Terbium_crystals.jpg/220px-Terbium_crystals.jpg',
    66: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Dysprosium_crystals.jpg/220px-Dysprosium_crystals.jpg',
    67: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Holmium_crystals.jpg/220px-Holmium_crystals.jpg',
    68: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Erbium_crystals.jpg/220px-Erbium_crystals.jpg',
    69: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Thulium_crystals.jpg/220px-Thulium_crystals.jpg',
    70: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Ytterbium_crystals.jpg/220px-Ytterbium_crystals.jpg',
    71: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Lutetium_crystals.jpg/220px-Lutetium_crystals.jpg',
    // 72号元素 - 铪
    72: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Hafnium_crystals.jpg/220px-Hafnium_crystals.jpg',
    // 73号元素 - 钽
    73: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Tantalum_crystals.jpg/220px-Tantalum_crystals.jpg',
    // 74号元素 - 钨
    74: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Tungsten_crystals.jpg/220px-Tungsten_crystals.jpg',
    // 75号元素 - 铼
    75: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Rhenium_crystals.jpg/220px-Rhenium_crystals.jpg',
    // 76号元素 - 锇
    76: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Osmium_crystals.jpg/220px-Osmium_crystals.jpg',
    // 77号元素 - 铱
    77: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Iridium_crystals.jpg/220px-Iridium_crystals.jpg',
    // 78号元素 - 铂
    78: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Platinum_crystals.jpg/220px-Platinum_crystals.jpg',
    // 79号元素 - 金
    79: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Gold_crystals.jpg/220px-Gold_crystals.jpg',
    // 80号元素 - 汞
    80: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Mercury_%28element%29.jpg/220px-Mercury_%28element%29.jpg',
    // 81号元素 - 铊
    81: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Thallium_chunk.jpg/220px-Thallium_chunk.jpg',
    // 82号元素 - 铅
    82: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Lead_chunk.jpg/220px-Lead_chunk.jpg',
    // 83号元素 - 铋
    83: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Bismuth_crystals.jpg/220px-Bismuth_crystals.jpg',
    // 84号及以后 - 放射性元素/人造元素，无常见实物
};

// 检查元素是否有实物图片
function hasElementImage(atomicNumber) {
    return elementImages.hasOwnProperty(atomicNumber);
}

// 获取元素实物图片URL
function getElementImageUrl(atomicNumber) {
    return elementImages[atomicNumber] || null;
}
