/**
 * Demo data adapter. Crop prices use INR/quintal. Demand, supply and profit
 * are illustrative indices out of 100, not percentages or yield forecasts.
 * Replace these lookup methods with an API-backed cache when integrating a backend.
 */
const FarmData = (() => {
  const crops = [
    {
      id: 'wheat',
      aliases: ['गेहूं', 'गेहु', 'gehu'],
      price: 2450,
      min: 2280,
      max: 2610,
      change: 2.1,
      demand: 88,
      supply: 63,
      profit: 85,
      risk: 'low',
      duration: 135,
      tip: ['अच्छी माँग है, भाव पर नज़र रखें।', 'Strong demand. Monitor prices.'],
    },
    {
      id: 'tomato',
      aliases: ['tamatar'],
      price: 1850,
      min: 1520,
      max: 2150,
      change: -3.2,
      demand: 82,
      supply: 76,
      profit: 67,
      risk: 'medium',
      duration: 95,
      tip: ['भाव बदल रहे हैं, सही समय पर बेचें।', 'Check prices daily before selling.'],
    },
    {
      id: 'mustard',
      aliases: ['sarson', 'सरसो'],
      price: 5650,
      min: 5350,
      max: 5980,
      change: 1.8,
      demand: 84,
      supply: 53,
      profit: 83,
      risk: 'low',
      duration: 125,
      tip: ['कम आपूर्ति से अच्छे भाव की उम्मीद है।', 'Lower supply may support prices.'],
    },
    {
      id: 'maize',
      aliases: ['corn', 'makka'],
      price: 2190,
      min: 1980,
      max: 2320,
      change: 1.4,
      demand: 66,
      supply: 59,
      profit: 63,
      risk: 'medium',
      duration: 105,
      tip: ['बेचने से पहले दानों की नमी जाँचें।', 'Check grain moisture before selling.'],
    },
    {
      id: 'onion',
      aliases: ['pyaz', 'प्याज'],
      price: 1260,
      min: 960,
      max: 1590,
      change: -4.6,
      demand: 48,
      supply: 91,
      profit: 34,
      risk: 'high',
      duration: 115,
      tip: ['आवक ज़्यादा है, भाव गिर सकते हैं।', 'Heavy arrivals may lower prices.'],
    },
    {
      id: 'rice',
      aliases: ['rice', 'चावल', 'dhan'],
      price: 2380,
      min: 2170,
      max: 2560,
      change: 1.2,
      demand: 78,
      supply: 71,
      profit: 68,
      risk: 'low',
      duration: 130,
      tip: ['धान सुखाकर अलग-अलग मंडियों के भाव देखें।', 'Dry the paddy and compare prices.'],
    },
    {
      id: 'potato',
      aliases: ['aloo'],
      price: 1430,
      min: 1170,
      max: 1690,
      change: -2.5,
      demand: 55,
      supply: 77,
      profit: 41,
      risk: 'medium',
      duration: 90,
      tip: ['आवक बढ़ी है, भंडारण का खर्च जाँचें।', 'High supply. Check storage costs.'],
    },
    {
      id: 'cotton',
      aliases: ['kapas'],
      price: 7320,
      min: 6890,
      max: 7640,
      change: 2.8,
      demand: 73,
      supply: 56,
      profit: 79,
      risk: 'high',
      duration: 165,
      tip: ['भाव में उतार-चढ़ाव है, रोज़ जाँचें।', 'Volatile prices. Check daily.'],
    },
  ];
  const mp = ['मध्य प्रदेश', 'Madhya Pradesh'],
    up = ['उत्तर प्रदेश', 'Uttar Pradesh'],
    mh = ['महाराष्ट्र', 'Maharashtra'],
    rj = ['राजस्थान', 'Rajasthan'];
  const indore = ['इंदौर', 'Indore'],
    bhopal = ['भोपाल', 'Bhopal'],
    agra = ['आगरा', 'Agra'],
    lucknow = ['लखनऊ', 'Lucknow'],
    nashik = ['नाशिक', 'Nashik'],
    pune = ['पुणे', 'Pune'],
    jaipur = ['जयपुर', 'Jaipur'],
    kota = ['कोटा', 'Kota'];
  // Price multiplier and temperature offset distinguish the demo locations.
  const mandis = [
    ['indore', mp, indore, ['इंदौर मंडी', 'Indore Mandi'], 1, 0],
    ['mhow', mp, indore, ['महू मंडी', 'Mhow Mandi'], 0.984, -1],
    ['bhopal', mp, bhopal, ['करोंद मंडी, भोपाल', 'Karond, Bhopal'], 1.027, 1],
    ['berasia', mp, bhopal, ['बैरसिया मंडी', 'Berasia Mandi'], 0.965, 0],
    ['agra', up, agra, ['सिकंदरा मंडी, आगरा', 'Sikandra, Agra'], 1.043, -3],
    ['fatehabad', up, agra, ['फतेहाबाद मंडी', 'Fatehabad Mandi'], 1.01, -2],
    ['lucknow', up, lucknow, ['दुबग्गा मंडी, लखनऊ', 'Dubagga, Lucknow'], 1.055, -3],
    ['kakori', up, lucknow, ['काकोरी मंडी', 'Kakori Mandi'], 0.991, -2],
    ['nashik', mh, nashik, ['नाशिक मंडी', 'Nashik Mandi'], 0.94, 2],
    ['lasalgaon', mh, nashik, ['लासलगाँव मंडी', 'Lasalgaon Mandi'], 0.91, 1],
    ['pune', mh, pune, ['पुणे मंडी', 'Pune Mandi'], 1.065, 2],
    ['baramati', mh, pune, ['बारामती मंडी', 'Baramati Mandi'], 1.018, 3],
    ['jaipur', rj, jaipur, ['मुहाना मंडी, जयपुर', 'Muhana, Jaipur'], 1.032, -2],
    ['chomu', rj, jaipur, ['चौमूं मंडी', 'Chomu Mandi'], 0.98, -1],
    ['kota', rj, kota, ['कोटा मंडी', 'Kota Mandi'], 1.007, 1],
    ['ramganj', rj, kota, ['रामगंज मंडी', 'Ramganj Mandi'], 1.02, 0],
  ].map(([id, state, district, name, factor, offset]) => ({ id, state, district, name, factor, offset }));

  function market(mandi) {
    const { factor } = mandis.find((m) => m.id === mandi);
    const variations = [
      -8, -7, -7.2, -6.4, -5, -6.1, -6, -5, -3.8, -4, -4.5, -3.4, -4.1, -4.3, -3.5, -5, -4.6, -5.3, -4, -3.6,
      -4.3, -3.1, -4, -5.1, -3, -3.6, -1.5, -0.8,
    ];
    return crops.map((c, i) => {
      const adjust = (value) => Math.round((value * (factor + (factor - 1) * Math.sin(i) * 0.32)) / 5) * 5;
      const price = adjust(c.price),
        previous = Math.round(price / (1 + c.change / 100));
      const history = variations.map((v, j) =>
        Math.round(price * (1 + ((v + Math.sin(j * 2 + i) * 0.95) * Math.sign(c.change)) / 100))
      );
      history.push(previous, price);
      return {
        ...c,
        price,
        min: adjust(c.min),
        max: adjust(c.max),
        history,
        change: (price / previous - 1) * 100,
      };
    });
  }
  const weatherWeek = [
    [28, 17, 'cloudy', 64, 20, 12],
    [30, 18, 'sunny', 53, 10, 9],
    [27, 18, 'cloudy', 65, 40, 17],
    [25, 17, 'rainy', 79, 75, 19],
    [26, 16, 'rainy', 74, 60, 15],
    [28, 17, 'cloudy', 58, 25, 11],
    [29, 17, 'sunny', 55, 5, 8],
  ];
  function weather(mandi) {
    const { offset } = mandis.find((m) => m.id === mandi);
    return weatherWeek.map(([temp, low, kind, humidity, rain, wind]) => ({
      temp: temp + offset,
      low: low + offset,
      kind,
      humidity: humidity - offset * 2,
      rain: Math.max(0, rain - offset * 2),
      wind: wind + offset,
    }));
  }
  // Date inputs are local calendar dates. Avoid UTC conversions near midnight.
  function day(offset, from) {
    const d = from ? new Date(from + 'T12:00:00') : new Date();
    d.setDate(d.getDate() + offset);
    const pad = (n) => String(n).padStart(2, '0');
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  }
  function newPlan(crop, from = day(0)) {
    const { duration } = crops.find((c) => c.id === crop);
    return {
      crop,
      sow: from,
      harvest: day(duration, from),
      irrigation: day(7, from),
      fertilizer: day(21, from),
      priceWatch: day(duration - 14, from),
    };
  }
  function initialPlans() {
    return [
      {
        id: '1',
        crop: 'wheat',
        sow: day(-35),
        harvest: day(100),
        irrigation: day(1),
        fertilizer: day(5),
        priceWatch: day(81),
      },
      {
        id: '2',
        crop: 'tomato',
        sow: day(-68),
        harvest: day(27),
        irrigation: day(0),
        fertilizer: day(4),
        priceWatch: day(6),
      },
    ];
  }
  function cropMatches(id, query, normalize) {
    const c = crops.find((c) => c.id === id);
    return [id, ...I18n.pair(id), ...c.aliases].some((value) => normalize(value).includes(query));
  }
  return {
    market,
    weather,
    day,
    newPlan,
    initialPlans,
    cropMatches,
    locations: () => mandis,
    cropIds: () => crops.map((c) => c.id),
    photoIndex: (id) => crops.findIndex((c) => c.id === id),
  };
})();
